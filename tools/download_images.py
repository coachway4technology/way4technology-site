#!/usr/bin/env python3
"""
Way4Technology - download the ORIGINAL images from the existing WordPress site
into this project's images/ folders (so nothing is hotlinked).

Usage (from the project root, needs internet access):
    python3 tools/download_images.py

For every image it first tries the full-size original (WordPress adds a "-1024x768"
style suffix to resized copies), then falls back to the sized copy.
Files that cannot be fetched are listed at the end; the site shows a clearly
labelled placeholder for those until you add them manually.
"""
import os, re, shutil, sys, urllib.request, urllib.error

BASE = "https://way4technology.in/wp-content/uploads/"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

# (path on WordPress under /wp-content/uploads/, [destination files inside images/ or favicon/])
M = [
 ("2024/11/logo.png", ["images/logo/logo.png"]),
 ("2024/11/Way_4_Technologyo_fav-icon.png", ["images/logo/favicon.png", "favicon/favicon.png"]),
 ("2024/11/Arduino_Logo.png", ["images/logo/tools/arduino.png"]),
 ("2024/11/C_Logo.png", ["images/logo/tools/cpp.png"]),
 ("2024/11/Canva__Logo.png", ["images/logo/tools/canva.png"]),
 ("2024/11/Code_Logo.png", ["images/logo/tools/code.png"]),
 ("2024/11/Google_AI__Logo.png", ["images/logo/tools/google-ai.png"]),
 ("2024/11/Google_Logo.png", ["images/logo/tools/google.png"]),
 ("2024/11/Meta_Logo.png", ["images/logo/tools/meta.png"]),
 ("2024/11/Microsoft_Logo.png", ["images/logo/tools/microsoft.png"]),
 ("2024/11/Mongodb_Logo.png", ["images/logo/tools/mongodb.png"]),
 ("2024/11/Open_AI_Logo.png", ["images/logo/tools/openai.png"]),
 ("2024/12/Robotics.png", ["images/hero/robotics.png"]),
 ("2026/02/WhatsApp-Image-2026-02-19-at-7.30.57-PM-1024x768.jpeg", ["images/hero/school-event.png", "images/gallery/school-event.png"]),
 ("2024/11/Way4-Technology-About.jpg", ["images/about/about.png"]),
 ("2024/11/Arduino-Robotics.jpg", ["images/robotics/arduino-robotics.png"]),
 ("2024/11/Automation.jpg", ["images/robotics/automation.png"]),
 ("2024/12/Home-Automations.png", ["images/robotics/home-automation.png", "images/projects/home-automation.png", "images/gallery/home-automation.png"]),
 ("2024/11/Basic-Electronics.jpg", ["images/robotics/basic-electronics.png"]),
 ("2024/11/Internet-of-Things-IoT-1.jpg", ["images/robotics/iot.png"]),
 ("2024/11/Raspberry-Pi-1.jpg", ["images/robotics/raspberry-pi.png"]),
 ("2024/11/Hardware-Engineering.jpg", ["images/robotics/hardware-engineering.png"]),
 ("2024/12/Scratch-Block-Coding.png", ["images/coding/block-coding.png"]),
 ("2024/12/Coding.png", ["images/coding/python.png"]),
 ("2024/11/Web-Technologies-1.jpg", ["images/coding/web-technologies.png"]),
 ("2024/12/Cloud-Computing.png", ["images/coding/cloud-computing.png"]),
 ("2024/12/Artificial-Intelligence.png", ["images/ai/artificial-intelligence.png"]),
 ("2024/12/Understanding-AI-2-1024x1024.png", ["images/ai/understanding-ai.png", "images/projects/understanding-ai.png", "images/gallery/understanding-ai.png"]),
 ("2024/12/Computer-Vision-Projects-1024x1024.png", ["images/ai/computer-vision-projects.png", "images/projects/computer-vision-projects.png", "images/gallery/computer-vision-projects.png"]),
 ("2024/12/orchard-AI-1024x576.png", ["images/ai/orchard-ai.png", "images/gallery/orchard-ai.png"]),
 ("2024/12/Graphic-Designing.png", ["images/marketing/graphic-designing.png"]),
 ("2024/11/Video-Editing-1.jpg", ["images/marketing/video-editing.png"]),
 ("2024/11/Complete-Social-Media-Marketing.jpg", ["images/marketing/social-media-marketing.png"]),
 ("2024/11/Strategy-Trends-and-More-1.jpg", ["images/marketing/strategy-trends.png"]),
 ("2024/12/Practical-Learning-1-1024x1024.png", ["images/school-programs/practical-learning.png", "images/gallery/practical-learning.png"]),
 ("2024/12/Arduino-Automation-2-1024x1024.png", ["images/school-programs/arduino-automation.png", "images/projects/arduino-automation.png", "images/gallery/arduino-automation.png"]),
 ("2024/12/Learning-Technology-is-Fun-1024x1024.png", ["images/school-programs/learning-technology-fun.png", "images/projects/hoverboard.png", "images/gallery/learning-technology-fun.png"]),
 ("2026/02/WhatsApp-Image-2026-02-19-at-7.30.56-PM-1024x768.jpeg", ["images/school-programs/showcase-your-talent.png", "images/gallery/showcase-your-talent.png"]),
 ("2026/02/WhatsApp-Image-2025-12-04-at-7.35.09-PM-768x1024.jpeg", ["images/school-programs/hundred-percent-practical.png", "images/gallery/hundred-percent-practical.png"]),
 ("2026/02/WhatsApp-Image-2026-02-19-at-7.30.58-PM-1024x576.jpeg", ["images/school-programs/express-explain-explore.png", "images/gallery/express-explain-explore.png"]),
 ("2024/12/competitions-1024x576.png", ["images/school-programs/competitions.png", "images/gallery/competitions.png"]),
 ("2024/12/Way4technology-@-Schools3.png", ["images/school-programs/way4technology-at-schools.png"]),
 ("2024/12/Way4technology-won-Prizes-at-Science-Competition-1024x1024.png", ["images/projects/science-competition.png", "images/gallery/science-competition.png"]),
]

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Way4Technology asset migration)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def save(data, out):
    """Save as PNG. JPEG sources are converted with Pillow (pip install pillow) when available."""
    if out.lower().endswith(".png") and not data.startswith(b"\x89PNG"):
        try:
            import io
            from PIL import Image
            Image.open(io.BytesIO(data)).convert("RGBA").save(out, "PNG", optimize=True)
            return
        except ImportError:
            pass  # without Pillow the original bytes are kept (browsers still display them)
    with open(out, "wb") as f: f.write(data)

def main():
    ok, failed = 0, []
    for wp, dests in M:
        candidates = []
        full = re.sub(r"-\d+x\d+(\.\w+)$", r"\1", wp)
        if full != wp: candidates.append(full)   # try the original first
        candidates.append(wp)
        data = None
        for c in candidates:
            try:
                data = fetch(BASE + c); break
            except (urllib.error.URLError, OSError):
                continue
        if data is None:
            failed.append(wp); print("  FAILED ", wp); continue
        for d in dests:
            out = os.path.join(ROOT, d); os.makedirs(os.path.dirname(out), exist_ok=True)
            save(data, out)
        ok += 1; print("  ok     ", wp, "->", dests[0])
    print("\nDownloaded %d of %d images." % (ok, len(M)))
    if failed:
        print("Could not download (add manually, a placeholder shows meanwhile):")
        for f in failed: print("  -", f)
        sys.exit(1)

if __name__ == "__main__":
    main()
