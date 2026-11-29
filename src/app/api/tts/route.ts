import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const execFileAsync = promisify(execFile);

const VOICE_MAP: Record<string, string> = {
  te: 'te-IN-MohanNeural',
  telugu: 'te-IN-MohanNeural',
  'te-in': 'te-IN-MohanNeural',
  hi: 'hi-IN-MadhurNeural',
  hindi: 'hi-IN-MadhurNeural',
  'hi-in': 'hi-IN-MadhurNeural',
  sa: 'hi-IN-MadhurNeural',
  sanskrit: 'hi-IN-MadhurNeural',
  en: 'en-IN-PrabhatNeural',
  english: 'en-IN-PrabhatNeural',
  'en-in': 'en-IN-PrabhatNeural',
  'en-us': 'en-IN-PrabhatNeural'
};

const CACHE_DIR = path.join(process.cwd(), 'public', 'audio', 'cache');

/**
 * Ensures cache directory exists
 */
function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

/**
 * Dynamic Humanized Voice Synthesis API
 * Powered by Microsoft Edge Neural Speech with disk-level caching.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const text = searchParams.get('text');
  const lang = (searchParams.get('lang') || 'en').toLowerCase();

  if (!text || !text.trim()) {
    return new NextResponse('Missing text query parameter', { status: 400 });
  }

  return synthesizeAndRespond(text.trim(), lang);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const text = body.text;
    const lang = (body.lang || body.language || 'en').toLowerCase();

    if (!text || !text.trim()) {
      return NextResponse.json({ error: 'Missing text in request body' }, { status: 400 });
    }

    return synthesizeAndRespond(text.trim(), lang);
  } catch (error) {
    console.error('[API/TTS POST] Invalid JSON payload:', error);
    return NextResponse.json({ error: 'Invalid JSON request' }, { status: 400 });
  }
}

async function synthesizeAndRespond(rawText: string, rawLang: string): Promise<NextResponse> {
  try {
    ensureCacheDir();

    // Map language to Edge Neural voice
    const normalizedLang = rawLang.includes('te')
      ? 'te'
      : rawLang.includes('hi') || rawLang.includes('sa')
      ? 'hi'
      : 'en';

    const voice = VOICE_MAP[normalizedLang] || 'en-IN-PrabhatNeural';
    
    // Clean text and truncate to avoid excessive payloads (up to 600 characters)
    const cleanText = rawText.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600);

    // Compute deterministic cache key
    const hash = crypto.createHash('md5').update(`${cleanText}_${voice}`).digest('hex');
    const cacheFilePath = path.join(CACHE_DIR, `${hash}.mp3`);

    // 1. If cache hit, return immediately
    if (fs.existsSync(cacheFilePath)) {
      const stats = fs.statSync(cacheFilePath);
      if (stats.size > 1000) {
        const audioBuffer = fs.readFileSync(cacheFilePath);
        return new NextResponse(audioBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'audio/mpeg',
            'Content-Length': audioBuffer.length.toString(),
            'Cache-Control': 'public, max-age=604800, immutable',
            'X-TTS-Source': 'EdgeNeural-Cache'
          }
        });
      }
    }

    // 2. Synthesize using Edge Neural Python engine (fast check with fallback)
    const pythonScript = path.join(process.cwd(), 'scripts', 'tts_synthesize.py');

    try {
      await execFileAsync('python', [
        pythonScript,
        '--text', cleanText,
        '--lang', normalizedLang,
        '--out', cacheFilePath
      ], { timeout: 1200 });

      if (fs.existsSync(cacheFilePath) && fs.statSync(cacheFilePath).size > 1000) {
        const audioBuffer = fs.readFileSync(cacheFilePath);
        return new NextResponse(audioBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'audio/mpeg',
            'Content-Length': audioBuffer.length.toString(),
            'Cache-Control': 'public, max-age=604800, immutable',
            'X-TTS-Source': 'EdgeNeural-Synthesized'
          }
        });
      }
    } catch {
      // Python unavailable or timed out; smoothly continue to Google Translate TTS fallback
    }

    // 3. Resilient fallback: Google Translate TTS stream with sentence chunking
    const fallbackLang = normalizedLang === 'te' ? 'te' : normalizedLang === 'hi' ? 'hi' : 'en';
    
    // Split text into chunks <= 180 characters on sentence or word boundaries
    const chunks: string[] = [];
    let remaining = cleanText;
    while (remaining.length > 0) {
      if (remaining.length <= 180) {
        chunks.push(remaining);
        break;
      }
      let splitIdx = remaining.lastIndexOf('।', 180);
      if (splitIdx === -1 || splitIdx < 40) splitIdx = remaining.lastIndexOf('.', 180);
      if (splitIdx === -1 || splitIdx < 40) splitIdx = remaining.lastIndexOf(';', 180);
      if (splitIdx === -1 || splitIdx < 40) splitIdx = remaining.lastIndexOf(',', 180);
      if (splitIdx === -1 || splitIdx < 40) splitIdx = remaining.lastIndexOf(' ', 180);
      if (splitIdx === -1) splitIdx = 180;

      const chunk = remaining.slice(0, splitIdx + 1).trim();
      if (chunk) chunks.push(chunk);
      remaining = remaining.slice(splitIdx + 1).trim();
    }

    const buffers: Buffer[] = [];
    for (const chunk of chunks.slice(0, 4)) {
      const fallbackUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${fallbackLang}&client=tw-ob`;
      try {
        const fallbackRes = await fetch(fallbackUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });
        if (fallbackRes.ok) {
          const arrayBuf = await fallbackRes.arrayBuffer();
          buffers.push(Buffer.from(arrayBuf));
        }
      } catch (chunkErr) {
        console.warn('[API/TTS] Chunk fetch warning:', chunkErr);
      }
    }

    if (buffers.length > 0) {
      const combinedBuf = Buffer.concat(buffers);
      try {
        fs.writeFileSync(cacheFilePath, combinedBuf);
      } catch {}

      return new NextResponse(combinedBuf, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': combinedBuf.length.toString(),
          'Cache-Control': 'public, max-age=86400',
          'X-TTS-Source': 'WebTTS-Fallback'
        }
      });
    }

    return new NextResponse('Audio synthesis unavailable', { status: 502 });
  } catch (err) {
    console.error('[API/TTS] Unhandled synthesis error:', err);
    return new NextResponse('Internal TTS Error', { status: 500 });
  }
}
