import os
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageOps


def render(output, sources):
    size = (1280, 720)
    command = [
        os.environ.get("CIRCLES_FFMPEG", "ffmpeg"),
        "-loglevel", "error", "-nostdin", "-y",
        "-f", "rawvideo", "-pixel_format", "rgb24", "-video_size", "1280x720",
        "-framerate", "1/2", "-i", "pipe:0",
        "-f", "lavfi", "-i", "sine=frequency=220:sample_rate=44100",
        "-af", f"volume=0.12,afade=t=out:st={2 * len(sources) - 1}:d=1",
        "-t", str(2 * len(sources)), "-r", "24", "-c:v", "libx264",
        "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac",
        "-movflags", "+faststart", output,
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
        for source in sources:
            with Image.open(Path(source)) as original:
                photo = ImageOps.exif_transpose(original).convert("RGB")
                photo.thumbnail(size, Image.Resampling.LANCZOS)
                frame = Image.new("RGB", size, (24, 24, 24))
                frame.paste(photo, ((size[0] - photo.width) // 2, (size[1] - photo.height) // 2))
                process.stdin.write(frame.tobytes())
        process.stdin.close()
        if process.wait():
            raise RuntimeError("FFmpeg could not encode the recap")


if __name__ == "__main__":
    render(sys.argv[1], sys.argv[2:])
