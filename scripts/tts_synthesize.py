"""
GitaSaarthi - Edge Neural Voice Synthesis CLI & Engine
Translates scripture and answers into pristine, ultra-natural neural human voices:
- Telugu: te-IN-MohanNeural (Devotional & conversational male) / te-IN-ShrutiNeural
- Hindi / Sanskrit: hi-IN-MadhurNeural (Deep, serene Vedic male) / hi-IN-SwaraNeural
- English: en-IN-PrabhatNeural (Warm Indian English) / en-IN-NeerjaNeural
"""

import sys
import os
import argparse
import asyncio
import hashlib
import edge_tts

VOICE_MAP = {
    "te": "te-IN-MohanNeural",
    "telugu": "te-IN-MohanNeural",
    "te-f": "te-IN-ShrutiNeural",
    "hi": "hi-IN-MadhurNeural",
    "hindi": "hi-IN-MadhurNeural",
    "sa": "hi-IN-MadhurNeural",
    "sanskrit": "hi-IN-MadhurNeural",
    "hi-f": "hi-IN-SwaraNeural",
    "en": "en-IN-PrabhatNeural",
    "english": "en-IN-PrabhatNeural",
    "en-f": "en-IN-NeerjaNeural"
}

CACHE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "audio", "cache")

async def synthesize(text: str, voice_or_lang: str, output_path: str = None, rate: str = "+0%", pitch: str = "+0Hz"):
    voice = VOICE_MAP.get(voice_or_lang.lower(), voice_or_lang)
    
    # If output_path is not specified, check cache
    if not output_path:
        os.makedirs(CACHE_DIR, exist_ok=True)
        text_hash = hashlib.md5(f"{text}_{voice}_{rate}_{pitch}".encode('utf-8')).hexdigest()
        output_path = os.path.join(CACHE_DIR, f"{text_hash}.mp3")
        
        # If cache exists and is valid size, return cached file directly
        if os.path.exists(output_path) and os.path.getsize(output_path) > 1000:
            return output_path

    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await communicate.save(output_path)
    return output_path

def main():
    parser = argparse.ArgumentParser(description="Edge Neural Voice Synthesizer")
    parser.add_argument("--text", required=True, help="Text to speak")
    parser.add_argument("--lang", default="en", help="Language code (te, hi, en, sa)")
    parser.add_argument("--voice", default=None, help="Specific Edge voice identifier")
    parser.add_argument("--rate", default="+0%", help="Rate adjustment (e.g. -6%, +0%)")
    parser.add_argument("--pitch", default="+0Hz", help="Pitch adjustment (e.g. -2Hz, +0Hz)")
    parser.add_argument("--out", default=None, help="Output file path")
    parser.add_argument("--stdout", action="store_true", help="Stream raw mp3 bytes to stdout")

    args = parser.parse_args()

    voice = args.voice if args.voice else args.lang
    
    if args.stdout:
        async def stream_to_stdout():
            selected_voice = VOICE_MAP.get(voice.lower(), voice)
            comm = edge_tts.Communicate(args.text, selected_voice, rate=args.rate, pitch=args.pitch)
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    sys.stdout.buffer.write(chunk["data"])
            sys.stdout.buffer.flush()

        asyncio.run(stream_to_stdout())
    else:
        out_file = asyncio.run(synthesize(args.text, voice, args.out, args.rate, args.pitch))
        print(out_file)

if __name__ == "__main__":
    main()
