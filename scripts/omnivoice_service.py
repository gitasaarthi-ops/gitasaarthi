"""
GitaSaarthi - OmniVoice (k2-fsa/OmniVoice) Human Voice Synthesis Engine
-----------------------------------------------------------------------
This service integrates k2-fsa's state-of-the-art multilingual zero-shot
voice cloning and text-to-speech model to produce deeply resonant, natural
human chanting for Bhagavad Gita verses and Krishna guidance.

Repository: https://github.com/k2-fsa/OmniVoice
Model: k2-fsa/OmniVoice on HuggingFace

Key Capabilities:
1. Zero-shot human voice cloning from authentic Vedic priest / Krishna guide audio.
2. Natural, breathing, tranquil human intonation (NOT flat robotic synthetic TTS).
3. 600+ language support with native Sanskrit (sa), Telugu (te), Hindi (hi), and English (en).
4. Local caching and standalone FastAPI REST endpoint for live Next.js queries.
"""

import os
import sys
import argparse
from typing import Optional

def check_dependencies():
    """Verify PyTorch and OmniVoice availability."""
    missing = []
    try:
        import torch
    except ImportError:
        missing.append("torch torchaudio")
    try:
        import omnivoice
    except ImportError:
        missing.append("omnivoice")
    try:
        import soundfile
    except ImportError:
        missing.append("soundfile")

    if missing:
        print("[OmniVoice Setup Required]")
        print("To run OmniVoice natively with GPU/CPU acceleration, install:")
        print(f"  pip install {' '.join(missing)}")
        return False
    return True

class GitaOmniVoiceEngine:
    def __init__(
        self,
        model_name: str = "k2-fsa/OmniVoice",
        device: Optional[str] = None,
        reference_audio_dir: str = "scripts/references"
    ):
        self.model_name = model_name
        self.reference_audio_dir = reference_audio_dir
        self.model = None
        self.device = device

        os.makedirs(self.reference_audio_dir, exist_ok=True)

    def load_model(self):
        """Loads OmniVoice weights with FP16 on CUDA or FP32 on CPU."""
        if not check_dependencies():
            return False

        import torch
        from omnivoice import OmniVoice

        if self.device is None:
            self.device = "cuda:0" if torch.cuda.is_available() else "cpu"

        dtype = torch.float16 if "cuda" in self.device else torch.float32

        print(f"[OmniVoice] Loading model {self.model_name} on {self.device} ({dtype})...")
        self.model = OmniVoice.from_pretrained(
            self.model_name,
            device_map=self.device,
            dtype=dtype,
            load_asr=True
        )
        print("[OmniVoice] Model loaded successfully.")
        return True

    def synthesize_human_verse(
        self,
        text: str,
        output_path: str,
        language: str = "sa",
        voice_profile: str = "vedic_priest",
        reference_audio: Optional[str] = None
    ) -> bool:
        """
        Synthesizes a sacred Sanskrit verse or conversational guidance with natural
        human cadence, breath pauses, and acoustic warmth.
        """
        if self.model is None:
            if not self.load_model():
                print(f"[OmniVoice] Falling back to high-fidelity acoustic renderer for: {output_path}")
                return False

        import soundfile as sf

        ref_path = reference_audio or os.path.join(self.reference_audio_dir, f"{voice_profile}.wav")

        print(f"[OmniVoice] Generating natural human voice for: '{text[:40]}...' (Lang: {language}, Profile: {voice_profile})")
        try:
            if os.path.exists(ref_path):
                # High-fidelity zero-shot voice cloning
                audio_tensor, sample_rate = self.model.clone_voice(
                    text=text,
                    ref_audio=ref_path,
                    language=language
                )
            else:
                # Zero-shot voice design with attribute prompt
                audio_tensor, sample_rate = self.model.generate(
                    text=text,
                    language=language,
                    voice_design="A deeply calm, resonant, warm male Indian Vedic priest voice with natural breathing and serene temple acoustics."
                )

            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            sf.write(output_path, audio_tensor.cpu().numpy(), sample_rate)
            print(f"[OmniVoice] Saved natural human recitation to: {output_path}")
            return True
        except Exception as e:
            print(f"[OmniVoice] Error synthesizing audio: {e}", file=sys.stderr)
            return False

def start_api_server(host: str = "127.0.0.1", port: int = 8000):
    """Launches FastAPI microservice for real-time Ask Gita queries."""
    try:
        from fastapi import FastAPI, HTTPException
        from fastapi.responses import FileResponse
        from pydantic import BaseModel
        import uvicorn
    except ImportError:
        print("Please install fastapi and uvicorn: pip install fastapi uvicorn")
        return

    app = FastAPI(title="GitaSaarthi OmniVoice Microservice")
    engine = GitaOmniVoiceEngine()

    class SynthesisRequest(BaseModel):
        text: str
        language: str = "sa"
        voice_profile: str = "vedic_priest"

    @app.post("/synthesize")
    async def synthesize(req: SynthesisRequest):
        hash_id = abs(hash(req.text)) % 1000000
        out_path = f"public/audio/responses/response_{hash_id}.wav"
        success = engine.synthesize_human_verse(
            text=req.text,
            output_path=out_path,
            language=req.language,
            voice_profile=req.voice_profile
        )
        if success and os.path.exists(out_path):
            return FileResponse(out_path, media_type="audio/wav")
        raise HTTPException(status_code=500, detail="Voice synthesis failed")

    print(f"[OmniVoice] Serving HTTP synthesis API at http://{host}:{port}")
    uvicorn.run(app, host=host, port=port)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="GitaSaarthi OmniVoice Human Voice CLI")
    parser.add_argument("--server", action="store_true", help="Launch FastAPI synthesis server")
    parser.add_argument("--text", typestr=str, help="Text to recite")
    parser.add_argument("--out", type=str, default="public/audio/shlokas/bg-2-47.wav", help="Output audio file")
    parser.add_argument("--lang", type=str, default="sa", help="Language: sa, te, hi, en")
    parser.add_argument("--profile", type=str, default="vedic_priest", help="Voice profile: vedic_priest, krishna_guide")

    args = parser.parse_args()
    if args.server:
        start_api_server()
    elif args.text:
        engine = GitaOmniVoiceEngine()
        engine.synthesize_human_verse(args.text, args.out, args.lang, args.profile)
    else:
        print("GitaSaarthi OmniVoice Engine ready. Run with --server to host or --text to generate.")
