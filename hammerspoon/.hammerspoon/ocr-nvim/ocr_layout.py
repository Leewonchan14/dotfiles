# /// script
# requires-python = ">=3.12"
# dependencies = ["ocrmac==1.0.1"]
# ///
"""이미지를 OCR하고, 글자 위치로 줄과 들여쓰기를 복원한다.

ocr_layout.py 이미지경로   결과를 표준 출력에 쓴다
ocr_layout.py --serve      표준 입력에서 이미지 경로를 한 줄씩 받아 OCR하고,
                           결과 텍스트 파일 경로를 JSON 한 줄로 답한다.
                           처리한 이미지는 지운다. 입력이 닫히면 끝난다.
"""

import json
import os
import sys
import tempfile
import time
import unicodedata
from statistics import median

from ocrmac import ocrmac
from PIL import Image, ImageDraw

# ocrmac의 LiveText는 호출할 때마다 이미지 크기만큼 메모리가 샌다(gc로 회수 안 됨).
# 그래서 서버는 이만큼 처리하면 자신을 다시 실행해 메모리를 비운다.
REQUESTS_PER_PROCESS = 10


def width(text):
    """고정폭 글꼴 기준 칸 수. 한글 등 전각 문자는 2칸."""
    return sum(
        0 if unicodedata.combining(c) else 2 if unicodedata.east_asian_width(c) in "WF" else 1
        for c in text
    )


def layout(items):
    """items: (text, left, top, width, height) 픽셀 좌표 목록."""
    items = [i for i in items if i[0].strip()]
    if not items:
        return ""
    cell = median(w / width(t) for t, _, _, w, _ in items) or 1
    left = min(i[1] for i in items)

    rows = []
    for item in sorted(items, key=lambda i: i[2] + i[4] / 2):
        center = item[2] + item[4] / 2
        if rows and abs(center - rows[-1]["center"]) < 0.5 * min(item[4], rows[-1]["height"]):
            rows[-1]["items"].append(item)
        else:
            rows.append({"center": center, "height": item[4], "items": [item]})

    gaps = [b["center"] - a["center"] for a, b in zip(rows, rows[1:])]
    # 빈 줄이 많아도 실제 줄 간격을 잡도록 작은 쪽 값을 쓴다
    pitch = sorted(gaps)[len(gaps) // 4] if gaps else 1

    out = []
    for n, row in enumerate(rows):
        if n:
            out.extend([""] * min(3, max(0, round(gaps[n - 1] / pitch) - 1)))
        line = ""
        for text, x, *_ in sorted(row["items"], key=lambda i: i[1]):
            pad = round((x - left) / cell) - width(line)
            line += " " * max(pad, 1 if line else 0) + text.strip()
        out.append(line)
    return "\n".join(out) + "\n"


def recognize(image):
    found = ocrmac.OCR(
        image, framework="livetext", language_preference=["ko-KR", "en-US"], unit="line"
    ).recognize()
    iw, ih = image.size
    return layout([(t, x * iw, (1 - y - h) * ih, w * iw, h * ih) for t, _, (x, y, w, h) in found])


def load(path):
    with Image.open(path) as image:
        return image.convert("RGB")


def handle(path):
    try:
        text = recognize(load(path))
    finally:
        if os.path.exists(path):
            os.remove(path)
    if not text:
        return {"status": "empty"}
    out = os.path.join(
        tempfile.mkdtemp(prefix="ocr-nvim."), time.strftime("ocr-%Y%m%d-%H%M%S.txt")
    )
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    return {"status": "ok", "path": out}


def warm_up():
    """첫 요청이 느리지 않게 글자가 있는 이미지로 OCR 엔진을 준비한다."""
    image = Image.new("RGB", (800, 200), "white")
    ImageDraw.Draw(image).text((40, 60), "warm up", fill="black", font_size=48)
    recognize(image)


def serve():
    warm_up()
    for _ in range(REQUESTS_PER_PROCESS):
        line = sys.stdin.readline()
        if not line:
            return
        try:
            reply = handle(line.rstrip("\n"))
        except Exception as e:
            reply = {"status": "error", "message": f"{type(e).__name__}: {e}"}
        print(json.dumps(reply), flush=True)
    os.execv(sys.executable, [sys.executable, os.path.abspath(__file__), "--serve"])


def main():
    if sys.argv[1] == "--serve":
        serve()
    else:
        sys.stdout.write(recognize(load(sys.argv[1])))


if __name__ == "__main__":
    main()
