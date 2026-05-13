#!/usr/bin/env python3
"""
Voiceover generation for Lingaro Agentic Development promo video.
Daniel voice (ID: onwK4e9ZLuTAKqWW03F9) - authoritative, polished male.

Scene timings (90-second video):
  Hook        0s  → 10s   | speak 1s
  Problem     9.3s→ 22s   | speak 10.5s
  System      20.6s→ 30s  | speak 22s
  SDLC        28.9s→ 39s  | speak 30s
  Phase 1-2   38.2s→ 46s  | speak 39.5s
  Phase 3-4   45.5s→ 54s  | speak 47s
  Phase 5-6   52.8s→ 62s  | speak 54s
  Flywheel    60.1s→ 69s  | speak 61.5s
  Impact      68.4s→ 82s  | speak 70s
  CTA         80.7s→ 90s  | speak 82s
"""

import urllib.request
import urllib.error
import json
import subprocess
import os
import sys
import time

API_KEY = os.environ.get("ELEVEN_LABS_API_KEY")
VOICE_ID = "onwK4e9ZLuTAKqWW03F9"  # Daniel - Authoritative, polished male
VIDEO_DURATION = 90
OUTPUT_FILE = "voiceover.mp3"

VOICE_SETTINGS = {
    "stability": 0.68,
    "similarity_boost": 0.85,
    "style": 0.15,
    "use_speaker_boost": True,
}

# Script aligned to scene content and timings.
# Calibrated to Daniel voice at ~128 wpm (0.47s per word).
# Each section must end before the next section's start time minus 0.5s.
#
# Scene windows:
#   Hook        0s  - 10s   | speak  1.0s  | max  8.5s
#   Problem     9.3s- 22s   | speak 10.5s  | max 11.0s
#   System     20.6s- 30s   | speak 22.0s  | max  7.0s
#   SDLC       28.9s- 39s   | speak 30.0s  | max  8.5s
#   Phase 1-2  38.2s- 46s   | speak 39.5s  | max  6.0s
#   Phase 3-4  45.5s- 54s   | speak 47.0s  | max  6.5s
#   Phase 5-6  52.8s- 62s   | speak 54.0s  | max  7.0s
#   Flywheel   60.1s- 69s   | speak 61.5s  | max  7.0s
#   Impact     68.4s- 82s   | speak 70.0s  | max 11.5s
#   CTA        80.7s- 90s   | speak 82.0s  | max  7.5s
sections = [
    # Hook: 17 words x 0.47s = ~8.0s -> ends 9.0s, next at 10.5s (1.5s gap)
    (1, "Every analytics project starts the same. Every one takes just as long. Lingaro's agentic framework changes that."),

    # Problem: 16 words x 0.57s = ~9.1s -> ends 19.6s, next at 22s (2.4s gap)
    (10.5, "The problem: knowledge that never compounds. Domain expertise locked in engineers' heads. Every project rebuilt from scratch."),

    # System: 11 words x 0.57s = ~6.3s -> ends 28.3s, next at 30s (1.7s gap)
    (22, "The solution: D4I, Lingaro's accumulated domain knowledge, powered by LingAIrian agents."),

    # SDLC: 15 words x 0.47s = ~7.1s -> ends 37.1s, next at 39.5s (2.4s gap)
    (30, "Six phases. Six specialized agents. Every step of the analytics lifecycle driven by accumulated domain intelligence."),

    # Phase 1-2: 13 words x 0.47s = ~6.1s -> ends 45.6s, next at 47s (1.4s gap)
    (39.5, "Requirements: one week compressed to a morning. Architecture: four weeks to under one."),

    # Phase 3-4: 9 words x 0.57s = ~5.1s -> ends 52.1s, next at 54s (1.9s gap)
    (47, "Pipeline months compressed to weeks. Testing becomes a byproduct."),

    # Phase 5-6: 11 words x 0.57s = ~6.3s -> ends 60.3s, next at 61.5s (1.2s gap)
    (54, "Environments ready in days. Every production fix feeds back into D4I."),

    # Flywheel: 14 words x 0.47s = ~6.6s -> ends 68.1s, next at 70s (1.9s gap)
    (61.5, "This is the flywheel. Every engagement enriches D4I, accelerating every project that follows."),

    # Impact: 18 words x 0.57s = ~10.3s -> ends 80.3s, next at 82s (1.7s gap)
    (70, "Ninety percent less consulting. Ninety-five less business analysis. Seventy-five less engineering. Cost down seventy-six percent. Triple the capacity."),

    # CTA: 14 words x 0.47s = ~6.6s -> ends 88.6s, video ends at 90s
    (82, "The era of starting from scratch is ending. Visit lingaro.com to learn more."),
]


def check_requirements():
    if not API_KEY:
        print("Error: ELEVEN_LABS_API_KEY environment variable not set")
        print("Set it with: export ELEVEN_LABS_API_KEY=your_key_here")
        sys.exit(1)
    try:
        subprocess.run(["ffmpeg", "-version"], capture_output=True, check=True)
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("Error: ffmpeg not found")
        sys.exit(1)


def generate_audio(text: str, filename: str) -> float:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}"
    data = {
        "text": text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": VOICE_SETTINGS,
    }
    headers = {
        "xi-api-key": API_KEY,
        "Content-Type": "application/json",
    }
    for attempt in range(3):
        try:
            req = urllib.request.Request(
                url, data=json.dumps(data).encode("utf-8"), headers=headers, method="POST"
            )
            with urllib.request.urlopen(req, timeout=60) as response:
                with open(filename, "wb") as f:
                    f.write(response.read())
            break
        except urllib.error.HTTPError as e:
            if attempt < 2:
                print(f"           HTTP {e.code} on attempt {attempt+1}, retrying in 3s...")
                time.sleep(3)
            else:
                raise

    result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", filename],
        capture_output=True, text=True,
    )
    return float(result.stdout.strip())


def create_silence_base(duration: int, filename: str):
    subprocess.run(
        ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
         "-t", str(duration), "-q:a", "9", "-acodec", "libmp3lame", filename],
        capture_output=True,
    )


def combine_audio_sections(section_files, start_times, output):
    inputs = ["-i", "silence_base.mp3"]
    filter_parts = []
    for i, (filename, start_time) in enumerate(zip(section_files, start_times)):
        inputs.extend(["-i", filename])
        delay_ms = int(start_time * 1000)
        filter_parts.append(f"[{i+1}]adelay={delay_ms}|{delay_ms}[d{i}]")
    mix_inputs = "[0]" + "".join(f"[d{i}]" for i in range(len(section_files)))
    filter_str = (
        ";".join(filter_parts)
        + f";{mix_inputs}amix=inputs={len(section_files)+1}:duration=first"
    )
    cmd = ["ffmpeg", "-y"] + inputs + ["-filter_complex", filter_str, output]
    subprocess.run(cmd, capture_output=True)


def normalize_audio(input_file, output_file):
    subprocess.run(
        ["ffmpeg", "-y", "-i", input_file,
         "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", output_file],
        capture_output=True,
    )


def verify_timing_with_whisper(audio_file):
    try:
        import whisper
        print("Transcribing with Whisper to verify timing...")
        model = whisper.load_model("tiny")
        result = model.transcribe(audio_file)
        return result.get("segments", [])
    except ImportError:
        print("  Whisper not installed. Run: pip install openai-whisper")
        return []
    except Exception as e:
        print(f"  Whisper error: {e}")
        return []


def cleanup(files):
    for f in files:
        try:
            os.remove(f)
        except OSError:
            pass


def main():
    check_requirements()

    print(f"Generating voiceover — Daniel voice — {len(sections)} sections")
    print()

    section_files = []
    start_times = []
    temp_files = ["silence_base.mp3"]

    for i, (start_time, text) in enumerate(sections):
        filename = f"section_{i:02d}.mp3"
        section_files.append(filename)
        start_times.append(start_time)
        temp_files.append(filename)

        print(f"  [{start_time:5.1f}s] {text[:55]}...")
        duration = generate_audio(text, filename)
        print(f"           -> {duration:.1f}s audio")

        if i + 1 < len(sections):
            next_start = sections[i + 1][0]
            end_time = start_time + duration
            if end_time > next_start:
                print(f"           WARNING OVERLAP: ends {end_time:.1f}s, next section at {next_start}s")
            else:
                gap = next_start - end_time
                print(f"           OK gap: {gap:.1f}s before next section")

    print()
    print("Creating silence base...")
    create_silence_base(VIDEO_DURATION, "silence_base.mp3")

    print("Combining sections...")
    combine_audio_sections(section_files, start_times, "voiceover_raw.mp3")
    temp_files.append("voiceover_raw.mp3")

    print("Normalizing audio...")
    normalize_audio("voiceover_raw.mp3", OUTPUT_FILE)

    # Whisper verification
    print()
    segments = verify_timing_with_whisper(OUTPUT_FILE)
    if segments:
        print("\nWhisper timestamps:")
        for seg in segments:
            print(f"  {seg['start']:5.1f}s – {seg['end']:4.1f}s: {seg['text'][:65]}")

        print("\nExpected scene boundaries:")
        scene_starts = [s[0] for s in sections]
        for i, (start, text) in enumerate(sections):
            next_s = scene_starts[i + 1] if i + 1 < len(sections) else VIDEO_DURATION
            print(f"  Section {i}: speak {start}s, must end before {next_s:.1f}s")
    else:
        print("\nWhisper not available — skipping timing verification.")
        print("Install with: pip install openai-whisper")

    print()
    cleanup(temp_files)

    print(f"Voiceover saved to: {OUTPUT_FILE}")
    print()
    print("Next: add background music:")
    print('  python -c "import shutil; shutil.copy(r\'C:\\\\Users\\\\piotr.palka\\\\.claude\\\\plugins\\\\cache\\\\buildatscale-claude-code\\\\promo-video\\\\a5392463110c\\\\skills\\\\promo-video\\\\music\\\\inspired-ambient-141686.mp3\', \'background-music.mp3\')"')
    print()
    print("Mix + render:")
    print("  ffmpeg -y -i voiceover.mp3 -i background-music.mp3 \\")
    print('    -filter_complex "[1:a]volume=0.10,afade=t=in:st=0:d=2,afade=t=out:st=87:d=3[music];[0:a][music]amix=inputs=2:duration=first" \\')
    print("    voiceover-with-music.mp3")


if __name__ == "__main__":
    main()
