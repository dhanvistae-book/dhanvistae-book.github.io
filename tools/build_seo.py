"""Runs automatically on GitHub. Creates a real, indexable page for every book + sitemap.xml + robots.txt."""
import csv, html, json, os, re, struct, datetime
BASE = os.environ.get("BASE_URL", "").rstrip("/")
E = html.escape
site = open("assets/books.js", encoding="utf-8").read()
NAME = (re.search(r'name:\s*"([^"]+)"', site) or [0, "Library"])[1]
PAL = [["#14213D","#2A9D8F"],["#6B2D5C","#F2A93B"],["#0F766E","#14213D"],["#8A2D3B","#F2A93B"],["#1F4E79","#6B2D5C"],["#264653","#E9C46A"],["#3A2E6B","#2A9D8F"]]
PAT = ["lines", "dots", "arcs"]
def h(s):
    a = 7
    for u in struct.unpack("<%dH" % (len(s.encode("utf-16-le")) // 2), s.encode("utf-16-le")): a = (a * 31 + u) & 0xFFFFFFFF
    return a
rows = list(csv.DictReader(open("data/books.csv", encoding="utf-8-sig")))
books = []
for i, o in enumerate(rows):
    o = {k.strip().lower(): (v or "").strip() for k, v in o.items() if k}
    if not (o.get("id") or o.get("title")): continue
    bid = o.get("id") or "book-%d" % i
    n = h(bid); p = PAL[n % len(PAL)]
    books.append(dict(id=bid, title=o.get("title") or "Untitled", author=o.get("author", ""), lang=o.get("language") or "English",
        cat=o.get("category") or "Books", sum=o.get("summary", ""), cover=o.get("cover", ""), c1=o.get("color1") or p[0], c2=o.get("color2") or p[1],
        pat=o.get("pattern") or PAT[n % 3], file=o.get("file") or "data/content/%s.txt" % bid, members=o.get("access","").lower().startswith(("member","paid"))))
today = datetime.date.today().isoformat()
def chapters(t):
    t = t.replace("\r", "").lstrip("\ufeff")
    if not re.search(r"^##\s+", t, re.M): return [("", t.strip())]
    out = []
    for part in re.split(r"^##\s+", t, flags=re.M):
        if part.strip():
            title, _, body = part.partition("\n"); out.append((title.strip(), body.strip()))
    return out
for b in books:
    iso = "hi" if re.search(r"hindi|हिं?दी", b["lang"], re.I) else "en"
    try: ch = chapters(open(b["file"], encoding="utf-8").read())
    except OSError: ch = []
    if b["members"]: ch = [("", "This book is available to signed-in members and subscribers. Sign in to read the full text.")]
    url = "%s/book/%s/" % (BASE, b["id"])
    desc = (b["sum"] or "Read %s online free." % b["title"])[:155]
    ttl = "%s by %s | Read Online Free | %s" % (b["title"], b["author"], NAME) if b["author"] else "%s | Read Online Free | %s" % (b["title"], NAME)
    ld = json.dumps({"@context": "https://schema.org", "@type": "Book", "name": b["title"], "author": {"@type": "Person", "name": b["author"] or NAME},
        "inLanguage": iso, "genre": b["cat"], "description": desc, "url": url, "isAccessibleForFree": not b["members"]}, ensure_ascii=False).replace("</", "<\\/")
    cover = ('<div class="cover img"><img src="../../data/covers/%s" alt="%s"></div>' % (E(b["cover"]), E(b["title"])) if b["cover"] else
        '<div class="cover p-%s" style="background:linear-gradient(160deg,%s,%s)"><b>%s</b><small>%s</small></div>' % (b["pat"], E(b["c1"]), E(b["c2"]), E(b["title"]), E(b["author"])))
    related = "".join('<li><a href="../%s/">%s</a></li>' % (E(r["id"]), E(r["title"])) for r in books if r["cat"] == b["cat"] and r["id"] != b["id"])[:6000]
    body = "".join("<h2>%s</h2>%s" % (E(t), "".join("<p>%s</p>" % E(p.strip()) for p in re.split(r"\n\s*\n", x) if p.strip())) if t else
        "".join("<p>%s</p>" % E(p.strip()) for p in re.split(r"\n\s*\n", x) if p.strip()) for t, x in ch)
    page = f'''<!DOCTYPE html><html lang="{iso}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(ttl)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{url}">
<meta property="og:type" content="book"><meta property="og:title" content="{E(ttl)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}">
<link rel="icon" href="../../assets/logo.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=Literata:wght@400;600&family=Noto+Serif+Devanagari:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/style.css"><script type="application/ld+json">{ld}</script></head>
<body><header class="top solid"><a class="brand" href="../../">{E(NAME)}</a><nav><a href="../../#catalogue">All books</a></nav></header>
<main><section class="bp"><div>{cover}</div><div><h1 lang="{iso}">{E(b["title"])}</h1><p class="by">{E(b["author"])} | {E(b["lang"])} | {E(b["cat"])}</p>
<p lang="{iso}">{E(b["sum"])}</p><a class="btn gold" href="../../#/read/{E(b["id"])}/0">{"Sign in to read" if b["members"] else "Read in the full-screen reader"}</a></div></section>
<article class="btext" lang="{iso}">{body}</article>
<section class="related"><h2>More in {E(b["cat"])}</h2><ul>{related or '<li><a href="../../">Browse the library</a></li>'}</ul></section></main>
<footer class="foot"><span>&copy; {datetime.date.today().year} {E(NAME)}</span></footer></body></html>'''
    os.makedirs("book/" + b["id"], exist_ok=True)
    open("book/%s/index.html" % b["id"], "w", encoding="utf-8").write(page)
urls = [BASE + "/"] + ["%s/book/%s/" % (BASE, b["id"]) for b in books]
open("sitemap.xml", "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join("<url><loc>%s</loc><lastmod>%s</lastmod></url>\n" % (u, today) for u in urls) + "</urlset>\n")
open("robots.txt", "w").write("User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: %s/sitemap.xml\n" % BASE)
idx = open("index.html", encoding="utf-8").read().replace("%%BASE%%", BASE)
lst = "<ul>" + "".join('<li><a href="book/%s/">%s</a> <span>%s</span></li>' % (E(b["id"]), E(b["title"]), E(b["author"])) for b in books) + "</ul>"
open("index.html", "w", encoding="utf-8").write(idx.replace("<!--BOOKLIST-->", lst))
print("Built %d book pages" % len(books))
