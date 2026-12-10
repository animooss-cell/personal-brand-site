#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Builds the aiabed.ir training PDFs (cover + syllabus + contact) with WeasyPrint."""
import json, html, os, sys
import segno
from weasyprint import HTML

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
D = json.load(open(os.path.join(HERE, "data.json"), encoding="utf8"))
TRACKS = {t["id"]: t for t in D["TRAINING_TRACKS"]}
COURSES = D["TRAINING_COURSES"]
PATHS = D["TRAINING_PATHS"]

BRAND = "#00C389"
DARK = "#0F4C81"
INK = "#0A2540"

ZW = "‌"
FA = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")


def fa(n):
    return str(n).translate(FA)


def esc(s):
    return html.escape(s, quote=False)


def qr(url):
    return segno.make(url, error="m").svg_data_uri(scale=6, dark=INK, light="#ffffff", border=1)


PHONE = "09161002550"
PHONE_FA = fa("0916 100 2550")
CONTACT = [
    ("تلفن و واتس‌اپ", f'<span dir="ltr">{PHONE_FA}</span>', f"https://wa.me/989161002550"),
    ("تلگرام (پیام مستقیم)", '<span dir="ltr">@abedahm</span>', "https://t.me/abedahm"),
    ("کانال تلگرام", '<span dir="ltr">t.me/aiabed_ir</span>', "https://t.me/aiabed_ir"),
    ("اینستاگرام", '<span dir="ltr">instagram.com/aiabed.ir</span>', "https://www.instagram.com/aiabed.ir"),
    ("وب‌سایت", '<span dir="ltr">aiabed.ir</span>', "https://aiabed.ir"),
]

CSS = f"""
@font-face {{ font-family: 'Vazir'; font-weight: 400; src: url('assets/Vazirmatn-FD-Regular.ttf'); }}
@font-face {{ font-family: 'Vazir'; font-weight: 500; src: url('assets/Vazirmatn-FD-Medium.ttf'); }}
@font-face {{ font-family: 'Vazir'; font-weight: 600; src: url('assets/Vazirmatn-FD-SemiBold.ttf'); }}
@font-face {{ font-family: 'Vazir'; font-weight: 700; src: url('assets/Vazirmatn-FD-Bold.ttf'); }}
@font-face {{ font-family: 'Vazir'; font-weight: 800; src: url('assets/Vazirmatn-FD-ExtraBold.ttf'); }}
@font-face {{ font-family: 'Vazir'; font-weight: 900; src: url('assets/Vazirmatn-FD-Black.ttf'); }}

@page {{
  size: A4;
  margin: 25mm 16mm 19mm 16mm;
  @top-right {{ content: "ارزش آفرینان تجارت ایرانیان"; font-family: 'Vazir'; font-size: 8.5pt; color: {DARK}; font-weight: 600;
                 border-bottom: 0.6pt solid {BRAND}; padding-bottom: 3mm; vertical-align: bottom; width: 60%; }}
  @top-left {{ content: "aiabed.ir"; font-family: 'Vazir'; font-size: 8.5pt; color: {BRAND}; font-weight: 800;
                border-bottom: 0.6pt solid {BRAND}; padding-bottom: 3mm; vertical-align: bottom; width: 40%; }}
  @bottom-center {{ content: counter(page, persian); font-family: 'Vazir'; font-size: 9pt; color: {INK}; font-weight: 600; }}
  @bottom-right {{ content: "حضوری و آنلاین · ظرف ۲۴ ساعت پاسخ می‌دهیم"; font-family: 'Vazir'; font-size: 7.5pt; color: #5B6B7B; width: 40%; }}
  @bottom-left {{ content: "۰۹۱۶ ۱۰۰ ۲۵۵۰"; font-family: 'Vazir'; font-size: 8pt; color: {DARK}; font-weight: 700; width: 40%; direction: ltr; text-align: left; }}
}}
@page cover {{ margin: 0; @top-right {{ content: none; border: 0; }} @top-left {{ content: none; border: 0; }}
               @bottom-center {{ content: none; }} @bottom-right {{ content: none; }} @bottom-left {{ content: none; }} }}

html {{ direction: rtl; font-family: 'Vazir', sans-serif; font-size: 10pt; color: #1B2B3C; line-height: 1.85; }}
body {{ margin: 0; }}
a {{ color: inherit; text-decoration: none; }}
h1, h2, h3, p, ul {{ margin: 0; }}

/* ---------- cover ---------- */
.cover {{ page: cover; position: relative; width: 210mm; height: 297mm; overflow: hidden; color: #fff;
          background: linear-gradient(165deg, {DARK} 0%, #0B3A66 48%, {INK} 100%); page-break-after: always; }}
.cover .art {{ position: absolute; top: 0; left: 0; width: 210mm; height: 150mm; }}
.cover .glow {{ position: absolute; border-radius: 50%; }}
.cover .g1 {{ width: 120mm; height: 120mm; left: -38mm; bottom: 38mm; background: rgba(0,195,137,0.10); }}
.cover .g2 {{ width: 70mm; height: 70mm; right: -22mm; bottom: 92mm; background: rgba(255,255,255,0.05); }}
.cover .bar {{ position: absolute; right: 0; top: 0; width: 7mm; height: 297mm; background: {BRAND}; }}
.cover .inner {{ position: absolute; right: 22mm; left: 20mm; top: 20mm; bottom: 18mm; }}
.cover .brand {{ font-size: 22pt; font-weight: 900; letter-spacing: 0.4pt; direction: ltr; text-align: right; }}
.cover .brand b {{ color: {BRAND}; font-weight: 900; }}
.cover .brandsub {{ font-size: 9.5pt; color: rgba(255,255,255,0.78); margin-top: 1mm; }}
.cover .eyebrow {{ position: absolute; right: 0; left: 0; top: 118mm; }}
.chip {{ display: inline-block; background: {BRAND}; color: {INK}; font-weight: 800; font-size: 9.5pt; padding: 1.2mm 4mm; border-radius: 10mm; }}
.chip.ghost {{ background: rgba(255,255,255,0.12); color: #fff; font-weight: 600; margin-right: 2mm; }}
.cover h1 {{ position: absolute; right: 0; left: 4mm; top: 130mm; font-size: 29pt; line-height: 1.6; font-weight: 900; color: #fff; }}
.cover .meta {{ position: absolute; right: 0; left: 0; top: 186mm; }}
.cover .meta span {{ display: inline-block; border: 0.7pt solid rgba(255,255,255,0.35); border-radius: 3mm; padding: 1.4mm 4mm;
                      font-size: 10pt; font-weight: 600; margin-left: 2.5mm; margin-bottom: 2.5mm; background: rgba(255,255,255,0.06); }}
.cover .by {{ position: absolute; right: 0; left: 0; top: 207mm; font-size: 10.5pt; line-height: 1.9; color: rgba(255,255,255,0.88); }}
.cover .by b {{ color: #fff; font-weight: 800; font-size: 12pt; }}
.cover .foot {{ position: absolute; right: 0; left: 0; bottom: 0; border-top: 0.8pt solid rgba(255,255,255,0.28); padding-top: 5mm; }}
.cover .foot table {{ width: 100%; border-collapse: collapse; }}
.cover .foot td {{ vertical-align: middle; font-size: 9.5pt; color: rgba(255,255,255,0.9); }}
.cover .foot .k {{ color: {BRAND}; font-weight: 800; font-size: 8.5pt; display: block; }}
.cover .foot .v {{ font-weight: 700; }}
.cover .qrbox {{ background: #fff; border-radius: 3mm; padding: 1.2mm; width: 23mm; height: 23mm; }}
.cover .qrbox img {{ width: 23mm; height: 23mm; display: block; }}
.cover .qrcap {{ font-size: 7.5pt; color: rgba(255,255,255,0.8); text-align: center; margin-top: 1mm; }}

/* ---------- content ---------- */
.course {{ break-before: page; }}
.course:first-of-type {{ break-before: auto; }}
.eyebrow-row {{ margin-bottom: 3mm; }}
.eyebrow-row .chip {{ font-size: 9pt; padding: 0.8mm 3.5mm; }}
.eyebrow-row .chip.layer {{ background: {DARK}; color: #fff; margin-right: 2mm; font-weight: 700; }}
.eyebrow-row .chip.done {{ background: #FFF3CD; color: #7A5B00; margin-right: 2mm; }}
h1.title {{ font-size: 18.5pt; line-height: 1.55; font-weight: 900; color: {DARK}; margin-bottom: 3mm; }}
.badges {{ margin-bottom: 4mm; }}
.badges span {{ display: inline-block; background: #EAF7F2; color: #04664A; font-weight: 700; font-size: 9pt; padding: 0.6mm 3.2mm; border-radius: 2mm; margin-left: 2mm; }}
table.two {{ width: 100%; border-collapse: separate; border-spacing: 0; margin-bottom: 4.5mm; table-layout: fixed; }}
table.two td {{ width: 50%; vertical-align: top; }}
.card {{ background: #F4F8FB; border-right: 1.6mm solid {BRAND}; border-radius: 2.5mm; padding: 3mm 4mm; margin-left: 2.5mm; }}
td.l .card {{ margin-left: 0; margin-right: 2.5mm; }}
.card .k {{ font-size: 8.5pt; color: #5B6B7B; font-weight: 600; }}
.card .v {{ font-weight: 700; color: {INK}; font-size: 10pt; line-height: 1.7; }}
h2.sec {{ font-size: 12.5pt; font-weight: 800; color: {INK}; margin: 4mm 0 2mm; padding-right: 3.5mm; border-right: 1.6mm solid {BRAND}; line-height: 1.5; }}
.goal {{ font-size: 10.5pt; line-height: 2; color: #1B2B3C; background: #fff; }}
.outs {{ background: #EAF7F2; border-radius: 3mm; padding: 2.6mm 5mm; }}
.outs ul, .topics ul {{ list-style: none; padding: 0; }}
.outs li {{ position: relative; padding-right: 6mm; margin: 0.7mm 0; font-weight: 600; color: {INK}; }}
.outs li::before {{ content: ""; position: absolute; right: 0; top: 3.1mm; width: 2.6mm; height: 2.6mm; border-radius: 50%; background: {BRAND}; }}
.session {{ margin-bottom: 3.5mm; border: 0.7pt solid #D5E1EA; border-radius: 3mm; overflow: hidden; break-inside: avoid; }}
.session .hd {{ break-after: avoid; }}
.topics li, .activity {{ break-inside: avoid; }}
.session .hd {{ background: {DARK}; color: #fff; padding: 2.4mm 4.5mm; font-weight: 800; font-size: 10.5pt; }}
.session .hd .hrs {{ float: left; background: {BRAND}; color: {INK}; border-radius: 6mm; padding: 0 3mm; font-size: 8.5pt; font-weight: 800; margin-top: 0.6mm; }}
.session .bd {{ padding: 2.2mm 4.5mm 2.6mm; }}
.topics li {{ position: relative; padding-right: 5mm; margin: 0.4mm 0; line-height: 1.75; }}
.topics li::before {{ content: ""; position: absolute; right: 0.6mm; top: 2.9mm; width: 1.7mm; height: 1.7mm; border-radius: 50%; background: {DARK}; }}
.activity {{ margin-top: 2.6mm; background: #EAF7F2; border-radius: 2mm; padding: 2mm 3.5mm; color: {INK}; font-weight: 600; font-size: 9.6pt; }}
.activity b {{ color: #04664A; font-weight: 900; }}
.note {{ margin-top: 3mm; font-size: 9.2pt; color: #5B6B7B; border-top: 0.7pt dashed #B7C6D3; padding-top: 2.5mm; }}
.note b {{ color: {INK}; }}

table.terms {{ border-collapse: separate; border-spacing: 2mm 0; table-layout: fixed; margin: 4mm -2mm 0; width: calc(100% + 4mm); }}
table.terms td {{ background: #F4F8FB; border-radius: 2.5mm; padding: 2.4mm 2.5mm; vertical-align: top; text-align: center; font-size: 8.6pt; line-height: 1.7; color: {INK}; font-weight: 600; }}
table.terms td b {{ display: block; color: {DARK}; font-weight: 800; font-size: 9pt; }}

/* ---------- contact panel ---------- */
.contact {{ break-inside: avoid; margin-top: 5mm; background: linear-gradient(160deg, {DARK}, {INK}); color: #fff; border-radius: 4mm; padding: 6mm 7mm; position: relative; overflow: hidden; }}
.contact::before {{ content: ""; position: absolute; left: -14mm; bottom: -14mm; width: 46mm; height: 46mm; border-radius: 50%; background: rgba(0,195,137,0.16); }}
.contact h3 {{ font-size: 14pt; font-weight: 900; color: #fff; line-height: 1.6; }}
.contact h3 em {{ font-style: normal; color: {BRAND}; }}
.contact p.lead {{ color: rgba(255,255,255,0.88); font-size: 9.8pt; margin: 1mm 0 3.5mm; }}
.contact table {{ width: 100%; border-collapse: collapse; position: relative; }}
.contact td {{ vertical-align: top; }}
.contact .row {{ display: inline-block; width: 48%; margin: 0 0 2.4mm; vertical-align: top; }}
.contact .row .k {{ color: {BRAND}; font-weight: 800; font-size: 8.4pt; }}
.contact .row .v {{ color: #fff; font-weight: 700; font-size: 10pt; }}
.contact .qrcell {{ width: 34mm; text-align: center; }}
.contact .qrbox {{ background: #fff; border-radius: 2.5mm; padding: 1.2mm; display: inline-block; }}
.contact .qrbox img {{ width: 25mm; height: 25mm; display: block; }}
.contact .qrcap {{ font-size: 7.6pt; color: rgba(255,255,255,0.82); margin-top: 1.2mm; line-height: 1.6; }}
.contact .hours {{ margin-top: 3mm; padding-top: 2.6mm; border-top: 0.7pt solid rgba(255,255,255,0.25); font-size: 9.2pt; color: rgba(255,255,255,0.9); position: relative; }}
.contact .hours b {{ color: {BRAND}; }}
.contact .sign {{ margin-top: 1.5mm; font-size: 9pt; color: rgba(255,255,255,0.78); position: relative; }}

/* ---------- package overview ---------- */
table.list {{ width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 2mm; }}
table.list th {{ background: {DARK}; color: #fff; font-weight: 700; padding: 2mm 2.5mm; text-align: right; }}
table.list td {{ padding: 1.9mm 2.5mm; border-bottom: 0.6pt solid #DCE6EE; vertical-align: middle; line-height: 1.65; }}
table.list tr:nth-child(even) td {{ background: #F4F8FB; }}
table.list td.n {{ width: 9mm; font-weight: 800; color: {BRAND}; text-align: center; }}
table.list td.lay {{ width: 30mm; color: {DARK}; font-weight: 600; }}
table.list td.dur {{ width: 26mm; white-space: nowrap; }}
.para {{ margin: 0 0 3mm; font-size: 10.2pt; line-height: 2; }}
.bul {{ list-style: none; padding: 0; margin: 1mm 0 3mm; }}
.bul li {{ position: relative; padding-right: 5mm; margin: 0.9mm 0; }}
.bul li::before {{ content: ""; position: absolute; right: 0.6mm; top: 3.1mm; width: 1.8mm; height: 1.8mm; border-radius: 50%; background: {BRAND}; }}
.pageflow {{ break-before: page; }}
"""


def cover_art():
    # abstract "network" illustration drawn in brand colours (no external images)
    nodes = [(24, 30), (66, 16), (108, 40), (146, 60), (30, 78), (74, 64), (118, 92), (166, 100), (196, 74), (28, 112), (78, 106)]
    edges = [(0, 1), (1, 2), (2, 3), (0, 4), (4, 5), (5, 2), (5, 6), (3, 8), (6, 7), (7, 8), (4, 9), (5, 10), (9, 10), (1, 5), (3, 6), (10, 6)]
    parts = ['<svg class="art" viewBox="0 0 210 150" xmlns="http://www.w3.org/2000/svg">']
    for a, b in edges:
        parts.append(f'<line x1="{nodes[a][0]}" y1="{nodes[a][1]}" x2="{nodes[b][0]}" y2="{nodes[b][1]}" stroke="#00C389" stroke-opacity="0.38" stroke-width="0.5"/>')
    for i, (x, y) in enumerate(nodes):
        r = 2.4 if i % 3 else 3.6
        parts.append(f'<circle cx="{x}" cy="{y}" r="{r+3.2}" fill="#00C389" fill-opacity="0.10"/>')
        parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{"#00C389" if i % 2 == 0 else "#ffffff"}" fill-opacity="{0.95 if i % 2 == 0 else 0.7}"/>')
    parts.append("</svg>")
    return "".join(parts)


def contact_panel(url_label, url, heading=None):
    rows = "".join(
        f'<div class="row"><span class="k">{k}</span><br><a class="v" href="{href}">{v}</a></div>'
        for k, v, href in CONTACT
    )
    return f"""
<div class="contact">
  <h3>{heading or 'با یک <em>جلسه‌ی رایگان</em> شروع کنید'}</h3>
  <p class="lead">در حدود {fa(45)} دقیقه وضعیت سازمان شما را بررسی می‌کنیم و مسیر آموزشی مناسب را پیشنهاد می‌دهیم. قیمت پس از نیازسنجی و بر اساس تعداد نفرات، شهر و قالب برگزاری اعلام می‌شود.</p>
  <table><tr>
    <td>{rows}</td>
    <td class="qrcell"><div class="qrbox"><img src="{qr(url)}"></div><div class="qrcap">{url_label}</div></td>
  </tr></table>
  <div class="hours"><b>پاسخ‌گویی:</b> ظرف {fa(24)} ساعت، شنبه تا پنجشنبه، ساعت {fa(9)} تا {fa(18)}</div>
  <div class="sign">عبدالله احمدیان · ارزش آفرینان تجارت ایرانیان · اهواز، خوزستان</div>
</div>"""


TERMS = f"""
<table class="terms"><tr>
  <td><b>شیوه‌ی برگزاری</b>حضوری در محل سازمان شما (اهواز و سراسر ایران) یا آنلاین</td>
  <td><b>ظرفیت کلاس</b>حداکثر {fa(8)} نفر در هر کلاس</td>
  <td><b>ابزارها</b>ابزارهای رایگان هوش مصنوعی کافی است؛ اشتراک پولی لازم نیست</td>
  <td><b>گواهی و محرمانگی</b>گواهی از ارزش آفرینان تجارت ایرانیان؛ اسناد محرمانه وارد ابزارهای عمومی نمی‌شود</td>
</tr></table>"""


def layer_label(c):
    if c["trackId"] == 0:
        return "ماژول اختیاری"
    return f"لایه‌ی {fa(c['trackId'])} · {TRACKS[c['trackId']]['name']}"


def sessions_text(c):
    n = len(c["sessions"])
    per = c["hours"] // n if n else 0
    return f"{fa(n)} جلسه‌ی {fa(per)} ساعته"


def course_body(c, with_contact=True, heading_prefix=""):
    sess = []
    for i, s in enumerate(c["sessions"], 1):
        per = c["hours"] // len(c["sessions"])
        topics = "".join(f"<li>{esc(t)}</li>" for t in s["topics"])
        sess.append(f"""
<div class="session">
  <div class="hd">جلسه‌ی {fa(i)}: {esc(s['title'])}<span class="hrs">{fa(per)} ساعت</span></div>
  <div class="bd">
    <div class="topics"><ul>{topics}</ul></div>
    <div class="activity"><b>تمرین:</b> {esc(s['activity'].replace('تمرین:', '').strip())}</div>
  </div>
</div>""")
    outs = "".join(f"<li>{esc(o)}</li>" for o in c["outputs"])
    done = '<span class="chip done">برگزار شده</span>' if c.get("delivered") else ""
    num = "ماژول صنعتی" if c["trackId"] == 0 else f"دوره‌ی {fa(c['id'])}"
    note = f'<div class="note"><b>توضیح اجرایی:</b> {esc(c["note"])}</div>' if c.get("note") else ""
    return f"""
<div class="eyebrow-row"><span class="chip">{num}</span><span class="chip layer">{layer_label(c)}</span>{done}</div>
<h1 class="title">{esc(c['title'])}</h1>
<div class="badges"><span>{fa(c['hours'])} ساعت</span><span>{sessions_text(c)}</span><span>حضوری یا آنلاین</span></div>
<table class="two"><tr>
  <td><div class="card"><div class="k">مخاطب</div><div class="v">{esc(c['audience'])}</div></div></td>
  <td class="l"><div class="card"><div class="k">پیش‌نیاز</div><div class="v">{esc(c['prereq'])}</div></div></td>
</tr></table>
<h2 class="sec">هدف دوره</h2>
<p class="goal">{esc(c['goal'])}</p>
<h2 class="sec">در دوره تولید می‌کنید</h2>
<div class="outs"><ul>{outs}</ul></div>
<h2 class="sec">سرفصل جلسه‌به‌جلسه</h2>
{''.join(sess)}
{note}
"""


def cover_html(c):
    url = f"https://aiabed.ir/services/courses/{c['slug']}"
    done = '<span class="chip ghost">برگزار شده</span>' if c.get("delivered") else ""
    num = "ماژول صنعتی اختیاری" if c["trackId"] == 0 else f"دوره‌ی {fa(c['id'])} از {fa(14)}"
    return f"""
<section class="cover">
  <div class="glow g1"></div><div class="glow g2"></div>
  {cover_art()}
  <div class="bar"></div>
  <div class="inner">
    <div class="brand">aiabed<b>.ir</b></div>
    <div class="brandsub">آموزش و مشاوره‌ی هوش مصنوعی برای سازمان‌ها</div>
    <div class="eyebrow"><span class="chip">{num}</span><span class="chip ghost">{layer_label(c)}</span>{done}</div>
    <h1>{esc(c['title'])}</h1>
    <div class="meta"><span>{fa(c['hours'])} ساعت</span><span>{sessions_text(c)}</span><span>حضوری یا آنلاین</span><span>حداکثر {fa(8)} نفر در هر کلاس</span></div>
    <div class="by">مدرس: <b>عبدالله احمدیان</b><br>ارزش آفرینان تجارت ایرانیان · اهواز، خوزستان</div>
    <div class="foot"><table><tr>
      <td><span class="k">تلفن و واتس‌اپ</span><span class="v" dir="ltr">{PHONE_FA}</span></td>
      <td><span class="k">تلگرام</span><span class="v" dir="ltr">@abedahm</span></td>
      <td><span class="k">اینستاگرام</span><span class="v" dir="ltr">aiabed.ir</span></td>
      <td><span class="k">وب‌سایت</span><span class="v" dir="ltr">aiabed.ir</span></td>
      <td style="width:27mm"><div class="qrbox"><img src="{qr(url)}"></div></td>
    </tr></table><div class="qrcap" style="text-align:left">صفحه‌ی این دوره در سایت</div></div>
  </div>
</section>"""


def render(name, body, extra_css=""):
    doc = f'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>{esc(name)}</title><style>{CSS}{extra_css}</style></head><body>{body}</body></html>'
    return doc


def build_course_pdf(c):
    url = f"https://aiabed.ir/services/courses/{c['slug']}" if c["trackId"] != 0 else "https://aiabed.ir/services/digital-transformation-ai-package"
    body = cover_html(c) + f'<div class="course">{course_body(c)}{TERMS}{contact_panel("صفحه‌ی این دوره در سایت", url)}</div>'
    path = os.path.join(OUT, os.path.basename(c["pdf"]))
    HTML(string=render(c["title"], body), base_url=HERE).write_pdf(path)
    return path


def build_package_pdf():
    url = "https://aiabed.ir/services/digital-transformation-ai-package"
    chips = f'<span class="chip">{fa(14)} دوره</span><span class="chip ghost">{fa(4)} لایه‌ی سازمانی</span><span class="chip ghost">{fa(8)} تا {fa(16)} ساعت</span><span class="chip ghost">حضوری و آنلاین</span>'
    cover = f"""
<section class="cover">
  <div class="glow g1"></div><div class="glow g2"></div>
  {cover_art()}
  <div class="bar"></div>
  <div class="inner">
    <div class="brand">aiabed<b>.ir</b></div>
    <div class="brandsub">آموزش و مشاوره‌ی هوش مصنوعی برای سازمان‌ها</div>
    <div class="eyebrow">{chips}</div>
    <h1>بسته‌ی آموزش سازمانی تحول دیجیتال و هوشمندسازی</h1>
    <div class="meta"><span>سرفصل کامل دوره‌ها، از اتاق مدیرعامل تا میز کارشناس</span></div>
    <div class="by">مدرس: <b>عبدالله احمدیان</b><br>ارزش آفرینان تجارت ایرانیان · اهواز، خوزستان</div>
    <div class="foot"><table><tr>
      <td><span class="k">تلفن و واتس‌اپ</span><span class="v" dir="ltr">{PHONE_FA}</span></td>
      <td><span class="k">تلگرام</span><span class="v" dir="ltr">@abedahm</span></td>
      <td><span class="k">اینستاگرام</span><span class="v" dir="ltr">aiabed.ir</span></td>
      <td><span class="k">وب‌سایت</span><span class="v" dir="ltr">aiabed.ir</span></td>
      <td style="width:27mm"><div class="qrbox"><img src="{qr(url)}"></div></td>
    </tr></table><div class="qrcap" style="text-align:left">صفحه‌ی بسته در سایت</div></div>
  </div>
</section>"""
    rows = []
    for c in COURSES:
        if c["trackId"] == 0:
            continue
        rows.append(f"<tr><td class='n'>{fa(c['id'])}</td><td>{esc(c['title'])}</td><td class='lay'>{esc(TRACKS[c['trackId']]['name'])}</td><td class='dur'>{fa(c['hours'])} ساعت · {fa(len(c['sessions']))} جلسه</td></tr>")
    paths = "".join(
        f"<tr><td>{esc(p['name'])}</td><td>{esc(p['courses'])}</td><td class='dur'>{fa(p['hours'])} ساعت</td></tr>" for p in PATHS
    )
    about = f"""
<div class="course">
<h1 class="title">درباره‌ی این بسته</h1>
<p class="para">این بسته برای سازمان‌هایی است که می‌خواهند هوش مصنوعی را در همه‌ی لایه‌های خود با یک زبان مشترک پیش ببرند: مدیر تصمیم می‌گیرد، رئیس مسئله را به مورد کاربردی تبدیل می‌کند، کارشناس اجرا می‌کند و تیم پروژه بین کسب‌وکار و فنی پل می‌زند. دوره‌ها در چهار لایه تنظیم شده‌اند و هر دوره مستقل قابل انتخاب و برگزاری است.</p>
<h2 class="sec">چگونه از این فایل استفاده کنید</h2>
<p class="para">هر دوره در صفحه‌ای جداگانه آمده است: مخاطب، پیش‌نیاز، هدف، چیزی که در دوره تولید می‌کنید و سرفصل جلسه‌به‌جلسه همراه با تمرین هر جلسه. می‌توانید فقط صفحه‌ی دوره‌های مورد نظر را برای مدیر آموزش یا کمیته‌ی تصمیم بفرستید.</p>
<h2 class="sec">شیوه‌ی برگزاری</h2>
<ul class="bul">
  <li>حضوری در محل سازمان شما (اهواز و سراسر ایران) یا آنلاین</li>
  <li>هر جلسه {fa(4)} ساعت است؛ دوره‌ی {fa(8)} ساعته در {fa(2)} جلسه و دوره‌ی {fa(16)} ساعته در {fa(4)} جلسه برگزار می‌شود</li>
  <li>حداکثر {fa(8)} نفر در هر کلاس؛ ابزارهای رایگان هوش مصنوعی کافی است و اشتراک پولی لازم نیست</li>
  <li>تمرین‌ها روی مسئله‌ها و اسناد واقعی (بدون اطلاعات محرمانه) انجام می‌شود</li>
  <li>گواهی پایان دوره از ارزش آفرینان تجارت ایرانیان صادر می‌شود</li>
  <li>در شروع، یک جلسه‌ی نیازسنجی رایگان (حدود {fa(45)} دقیقه) برای انتخاب مسیر برگزار می‌شود</li>
  <li>قیمت پس از نیازسنجی و بر اساس تعداد نفرات، شهر و قالب برگزاری پیشنهاد می‌شود</li>
</ul>
<h2 class="sec">فهرست دوره‌ها</h2>
<table class="list"><tr><th>#</th><th>عنوان دوره</th><th>لایه</th><th>مدت</th></tr>{''.join(rows)}</table>
<h2 class="sec">مسیرهای پیشنهادی</h2>
<table class="list"><tr><th>مسیر</th><th>دوره‌ها</th><th>مجموع</th></tr>{paths}</table>
<p class="para" style="margin-top:3mm;font-size:9.2pt;color:#5B6B7B">ماژول صنعتی اختیاری ({fa(8)} ساعت) به هر دوره قابل افزودن است.</p>
</div>"""
    body = cover + about
    for c in COURSES:
        body += f'<div class="course">{course_body(c)}</div>'
    body += f'<div class="course">{contact_panel("صفحه‌ی بسته در سایت", url, "<em>شروع کنید</em>؛ نیازسنجی رایگان است")}</div>'
    path = os.path.join(OUT, os.path.basename(D["TRAINING_FULL_PDF"]))
    HTML(string=render("بسته‌ی آموزش سازمانی تحول دیجیتال و هوشمندسازی", body), base_url=HERE).write_pdf(path)
    return path


if __name__ == "__main__":
    only = sys.argv[1:]
    for c in COURSES:
        if only and str(c["id"]) not in only and "all" not in only:
            continue
        print(build_course_pdf(c))
    if not only or "pkg" in only or "all" in only:
        print(build_package_pdf())
