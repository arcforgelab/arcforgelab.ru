"""Refresh the checked-in PDFs locally with python3 scripts/render-resume.py.

Requires Node.js, ReportLab and Noto Sans Regular/Bold in /usr/share/fonts/noto.
The static site build only copies the finished assets.
"""

import json
import subprocess
from datetime import date
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

from reportlab.lib.pagesizes import A4
from reportlab.pdfbase.pdfmetrics import registerFont, stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

SITE = Path(__file__).resolve().parents[1]
FONTS = Path("/usr/share/fonts/noto")
REGULAR, BOLD = "NotoSans-Regular", "NotoSans-Bold"
NAVY, DEEP, BLUE, LINE = "#04152f", "#011c51", "#0865b8", "#ceddeb"
WIDTH, HEIGHT = A4
LEFT, RIGHT = 45, WIDTH - 45
BODY = 10.35


def paragraph_lines(text):
    """Balance short descriptions across at most two lines, favouring sentence breaks."""
    width = RIGHT - LEFT
    total = stringWidth(text, REGULAR, BODY)
    if total <= width:
        return [text]
    breaks = []
    for index, char in enumerate(text):
        if char != " ":
            continue
        first, second = text[:index], text[index + 1:]
        length = stringWidth(first, REGULAR, BODY)
        if length <= width and stringWidth(second, REGULAR, BODY) <= width:
            score = abs(length - total * 0.56)
            if first.endswith("."):
                score -= 90
            elif first.endswith((",", ":")):
                score -= 25
            elif len(first.split()[-1]) <= 2:
                score += 80
            breaks.append((score, [first, second]))
    if not breaks:
        raise ValueError(f"Description exceeds two lines: {text}")
    return min(breaks)[1]


def render(data, lang):
    en = lang == "en"
    out = BytesIO()
    pdf = Canvas(out, pagesize=A4, invariant=True, lang=lang, initialFontName=REGULAR)
    pdf.setDateFormatter(lambda *_: date.today().strftime("D:%Y%m%d"))
    pdf.setAuthor(data["name"])
    pdf.setTitle(f'{data["name"]} | {data["position"]}')
    pdf.setSubject(data["specialty"])
    pdf.setCreator(urlsplit(data["home"]).hostname)

    def line(label, y, size=BODY, font=REGULAR, color=NAVY, *, x=LEFT, url=None):
        end = x + stringWidth(label, font, size)
        if x < LEFT or end > RIGHT + 0.01 or y > HEIGHT - 30:
            raise ValueError(f"Text outside the page margins: {label}")
        pdf.setFont(font, size)
        pdf.setFillColor(color)
        pdf.drawString(x, HEIGHT - y, label)
        if url:
            pdf.linkURL(url, (x, HEIGHT - y - 3, end, HEIGHT - y + size), thickness=0)
        return end

    def right(label, y, size, after):
        x = RIGHT - stringWidth(label, REGULAR, size)
        if x < after + 12:
            raise ValueError(f"Insufficient space for {label}")
        line(label, y, size, color=DEEP, x=x)

    def paragraph(text, y):
        for row in paragraph_lines(text):
            line(row, y)
            y += 14.5
        return y

    def section(title, y):
        end = line(title, y, 13.5, BOLD, DEEP)
        pdf.setStrokeColor(LINE)
        pdf.setLineWidth(0.85)
        pdf.line(end + 12, HEIGHT - y + 4, RIGHT, HEIGHT - y + 4)
        return y + 23

    end = line(data["name"], 56, 27, BOLD)
    right(data["location"], 56, 10.5, end)
    end = line(data["position"], 81, 13, BOLD, DEEP)
    right(data["specialty"], 81, 11, end)

    contacts = [
        (data["contact"], "mailto:" + data["contact"]),
        ("Telegram @" + urlsplit(data["telegram"]).path.strip("/"), data["telegram"]),
        ("GitHub", data["github"]),
        ("GitLab", data["gitlab"]),
        (urlsplit(data["home"]).hostname, data["home"]),
    ]
    occupied = sum(stringWidth(label, REGULAR, BODY) for label, _ in contacts)
    gap = (RIGHT - LEFT - occupied) / (len(contacts) - 1)
    if gap < 12:
        raise ValueError("Contact links are too close together")
    x = LEFT
    for label, url in contacts:
        x = line(label, 105, color=BLUE, x=x, url=url) + gap
    y = paragraph(data["intro"], 131)

    y = section("Technical skills" if en else "Технологии", y + 17)
    for label, skills in data["skills"]:
        end = line(label, y, font=BOLD)
        if end > LEFT + 119:
            raise ValueError(f"Skill label too long: {label}")
        line(skills, y, x=LEFT + 131)
        y += 18

    groups = [
        (f'{data["employer"]} projects' if en else f'Проекты {data["employer"]}', data["work"]),
        ("Other projects" if en else "Другие проекты", data["projects"]),
        ("Talks and community" if en else "Выступления и мероприятия", data["events"]),
    ]
    for heading, items in groups:
        y = section(heading, y + 12)
        for item in items:
            end = line(item["title"], y, 11.5, BOLD, BLUE, url=item["link"])
            right(item.get("period") or item["date"], y, 9.75, end)
            y = paragraph(item["text"], y + 15.5) + 8.5

    pdf.save()
    return out.getvalue()


if __name__ == "__main__":
    for font in (REGULAR, BOLD):
        registerFont(TTFont(font, str(FONTS / f"{font}.ttf")))
    source = """
        import { career } from './src/career.js'
        console.log(JSON.stringify({ ru: career('ru'), en: career('en') }))
    """
    profiles = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", source], cwd=SITE))
    files = {data["file"]: render(data, lang) for lang, data in profiles.items()}
    for name, contents in files.items():
        (SITE / "assets" / name).write_bytes(contents)
