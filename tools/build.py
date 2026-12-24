"""Periksa isi folder content/ lalu hasilkan file di data/.

Pakai:  python tools/build.py
        python tools/build.py --check                 (periksa saja, tidak menulis)
        python tools/build.py --private daftar.txt    (tambah daftar kata terlarang dari luar repositori)

Build berhenti dengan pesan yang jelas kalau ada aturan yang dilanggar.
Hanya memakai pustaka bawaan Python 3.9 ke atas.
"""
import argparse, ast, base64, collections, fractions, html, json, operator, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT, DATA = ROOT / "content", ROOT / "data"
errors, warnings = [], []


def err(msg): errors.append(msg)
def warn(msg): warnings.append(msg)


def read(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        sys.exit(f"GAGAL: {path.relative_to(ROOT)} bukan JSON yang sah (baris {e.lineno}): {e.msg}")


# ---------- hitungan aman untuk "check": {"type": "expr", "value": "33 + 32"} ----------
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv, ast.Pow: operator.pow}


def calc(expr):
    def ev(n):
        if isinstance(n, ast.Expression): return ev(n.body)
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)): return fractions.Fraction(str(n.value))
        if isinstance(n, ast.BinOp) and type(n.op) in OPS: return OPS[type(n.op)](ev(n.left), ev(n.right))
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub): return -ev(n.operand)
        raise ValueError("hanya angka dan + - * / **")
    return ev(ast.parse(expr, mode="eval"))


def number(text):
    m = re.search(r"-?\d[\d.]*(?:,\d+)?", re.sub(r"<[^>]+>", "", text).replace("\u2212", "-"))
    return fractions.Fraction(m.group().replace(".", "").replace(",", ".")) if m else None


def plain(html): return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html)).strip().lower()


# ---------- halaman statis di tes/, supaya setiap topik punya alamat sendiri yang bisa ditemukan mesin pencari ----------
MULAI, SELESAI = "<!-- halaman:mulai (dibuat oleh tools/build.py) -->", "<!-- halaman:selesai -->"
TEMA = '<script>try{var s=JSON.parse(localStorage.getItem("latihansoal_v1")||"{}").settings||{};if(s.theme==="dark"||(s.theme==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.dataset.theme="dark"}catch(e){}</script>'


def blocks(items):
    out = []
    for b in items:
        t = b["t"]
        if t == "p": out.append(f"<p>{b['html']}</p>")
        elif t == "list": out.append("<ul>" + "".join(f"<li>{i}</li>" for i in b["items"]) + "</ul>")
        elif t == "table": out.append('<div class="tbl"><table class="t"><thead><tr>' + "".join(f"<th>{h}</th>" for h in b["head"]) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in b["rows"]) + "</tbody></table></div>")
        elif t in ("key", "trap", "tip"): out.append(f'<div class="callout {t}"><b class="lbl">{dict(key="Inti", trap="Hati-hati", tip="Tips")[t]}</b>{b["html"]}</div>')
        elif t == "ex": out.append(f'<div class="ex"><b>Contoh: {b["title"]}</b><p>{b["problem"]}</p><ol>' + "".join(f"<li>{s}</li>" for s in b["steps"]) + f'</ol><div class="ans">{b["answer"]}</div></div>')
        elif t == "cards": out.append('<div class="cards">' + "".join(f"<div><b>{c['t']}</b>{c['b']}</div>" for c in b["items"]) + "</div>")
        elif t == "recall": out.append(f'<details class="recall"><summary>{b["q"]}</summary><p>{b["a"]}</p></details>')
    return "".join(out).replace('href="#/', 'href="../index.html#/')


def sample(q, n):
    ranked = "s" in q["opts"][0]
    best = next(i for i, o in enumerate(q["opts"]) if o["s"] == 5) if ranked else q["key"]
    pics = " pics" if all(o["t"].startswith("<svg") for o in q["opts"]) else ""
    opts = "".join(f'<li><div class="opt"><span class="L">{"ABCDE"[i]}</span><span class="body">{o["t"]}</span></div></li>' for i, o in enumerate(q["opts"]))
    notes = "".join(f'<li><b>{"ABCDE"[i]}{f" (skor {o[chr(115)]})" if ranked else ""}.</b> {o["n"]}</li>' for i, o in enumerate(q["opts"]) if o.get("n"))
    return f'<section class="card"><h3>Contoh {n}: {html.escape(q["cat"])}</h3><div class="q-text">{q["q"]}</div><ul class="opts{pics}">{opts}</ul><details class="recall"><summary>Lihat jawaban dan pembahasan</summary><p><b>Jawaban: {"ABCDE"[best]}</b></p><div>{q["exp"]}</div>{f"<ul>{notes}</ul>" if notes else ""}</details></section>'


def build_link(rows):
    return base64.urlsafe_b64encode(json.dumps(["Latihan umum", rows], ensure_ascii=False, separators=(",", ":")).encode()).decode().rstrip("=")


def page(p, cfg, find_lesson, find_q, icon):
    e, all_ = html.escape, cfg["halaman"]
    company = p["jenis"] == "perusahaan"
    samples = "".join(sample(find_q(i), n) for n, i in enumerate(p["contoh"], 1))
    faq = "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in p["tanya"])
    if company:
        name, link = e(p["nama"][0]), "../index.html#/coba/" + build_link(p["rakit"])
        steps = "".join(f'<li class="item"><span class="num">{i}</span><span class="grow"><b>{t}</b>{f"<span class=small>{d}</span>" if d else ""}</span></li>' for i, (t, d) in enumerate(p["tahap"], 1))
        body = f"""<p class="callout trap"><b>Halaman ini tidak resmi.</b> Latihan Soal tidak berafiliasi dengan {name}. Semua soal di situs ini kami buat sendiri, dan tidak ada yang diambil dari tes {name}. Kami tidak bisa memastikan soal apa yang akan kamu dapat.</p>
{"".join(f"<p>{x}</p>" for x in p["intro"])}<p><a class="btn" href="{link}">Mulai latihan sekarang</a></p><p class="small">Simulasi {sum(m if k != "kolom" else 0 for k, n, m in p["rakit"])} menit dalam {len(p["rakit"])} bagian. Gratis, tanpa akun.</p>
<h2 class="mt">Tahapan seleksi</h2><ul class="list">{steps}</ul><p class="small">{p["tahapNote"]}</p>
<h2 class="mt">Yang perlu kamu tahu</h2><ul>{"".join(f"<li>{x}</li>" for x in p["fakta"])}</ul><div class="callout"><b class="lbl">Yang belum diketahui</b>{p["belum"]}</div>
<h2 class="mt">Yang sebaiknya dilatih</h2><p>Karena bentuk soalnya tidak diumumkan, latih kemampuan yang umum diuji dalam seleksi kerja.</p><ul class="list">{"".join(f'<li><a class="item" href="{s}.html"><span class="grow"><b>{t}</b><span class="small">{d}</span></span></a></li>' for t, s, d in p["latihan"])}</ul>
<h2 class="mt">Contoh soal latihan</h2><p class="muted">Contoh buatan kami untuk melatih kemampuan di atas, bukan soal {name}.</p>{samples}
<p style="margin-top:22px"><a class="btn" href="{link}">Kerjakan simulasi berwaktu</a></p><h2 class="mt">Pertanyaan umum</h2>{faq}
<h2 class="mt">Sumber</h2><ul>{"".join(f'<li><a href="{e(u)}" rel="noopener nofollow">{t}</a></li>' for t, u in p["sumber"])}</ul><p class="small">Diperiksa {cfg["diperiksa"]}. Tahapan bisa berubah, jadi ikuti pengumuman resmi. {name} adalah merek milik pemiliknya dan disebut di sini hanya sebagai keterangan.</p>"""
    else:
        buttons = "".join(f'<a class="btn{" ghost" if i else ""}" href="../index.html{u}">{t}</a>' for i, (t, u) in enumerate(p["latih"]))
        learn = ""
        for i in p["pelajaran"]:
            l = find_lesson(i)
            for s in l["sections"]:
                b = blocks(s["blocks"])
                if any(x["t"] == "widget" for x in s["blocks"]) or not b: continue
                learn += f'<h2 class="mt">{s["h"]}{f": {l[chr(116) + "itle"].lower()}" if len(p["pelajaran"]) > 1 else ""}</h2>{b}'
        body = f"""<div class="row">{buttons}</div>{learn}<h2 class="mt">Contoh soal dan pembahasan</h2>{samples}<div class="card" style="background:var(--wash);border:none"><h2>Lanjut latihan</h2><p>Soalnya baru setiap kali, gratis, dan langsung dibahas.</p><div class="row">{buttons}</div></div><h2 class="mt">Pertanyaan umum</h2>{faq}"""
    others = [x for x in all_ if x["jenis"] == "tes" and x["slug"] != p["slug"]][:6]
    canon = f'<link rel="canonical" href="{e(cfg["situs"])}tes/{p["slug"]}.html">\n<meta property="og:url" content="{e(cfg["situs"])}tes/{p["slug"]}.html">\n' if cfg["situs"] else ""
    return f"""<!DOCTYPE html>
<!-- dibuat oleh tools/build.py dari content/halaman.json, jangan diedit -->
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(p["title"])}</title>
<meta name="description" content="{e(p["desc"])}">
{canon}<meta property="og:title" content="{e(p["title"])}">
<meta property="og:description" content="{e(p["desc"])}">
<meta property="og:type" content="article">
<meta name="theme-color" content="#c9184a">
<link rel="icon" href="../assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../css/app.css">
{TEMA}
</head>
<body class="page">
<header class="top"><div class="top-in"><a class="logo" href="../index.html">{icon}<span>Latihan Soal</span></a><nav class="nav" aria-label="Navigasi utama"><a href="../index.html#/belajar">Belajar</a><a href="../index.html#/latihan">Latihan</a><a href="../index.html#/simulasi">Simulasi</a></nav><div class="top-end"><a class="btn sm" href="../index.html#/latihan">Mulai latihan</a></div></div></header>
<main class="wrap narrow"><h1>{e(p["h1"])}</h1>{"" if company else "".join(f"<p>{x}</p>" for x in p["intro"])}{body}
<h2 class="mt">Latihan lain</h2><div class="row">{"".join(f'<a class="btn sm soft" href="{x["slug"]}.html">{e(x["menu"])}</a>' for x in others)}</div></main>
{footer(all_, "")}
</body>
</html>
"""


def footer(pages, prefix):
    col = lambda kind: "".join(f'<li><a href="{prefix}{x["slug"]}.html">{html.escape(x["menu"])}</a></li>' for x in pages if x["jenis"] == kind)
    home = "" if prefix else "../index.html"
    return f'<footer class="foot"><div class="foot-in"><div><b>Contoh soal per jenis tes</b><ul class="cols">{col("tes")}</ul></div><div><b>Persiapan per perusahaan</b><ul>{col("perusahaan")}</ul><p class="small">Tidak resmi. Semua soal buatan sendiri.</p></div><div><b>Latihan Soal</b><ul><li><a href="{home}#/tes-apa">Cocokkan dengan undangan</a></li><li><a href="{home}#/rakit">Rakit simulasi</a></li><li><a href="{home}#/tentang">Tentang dan privasi</a></li></ul></div></div></footer>'


def main():
    ap = argparse.ArgumentParser(description="Periksa konten dan buat file data.")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--private", type=Path)
    args = ap.parse_args()

    cfg = read(CONTENT / "modules.json")
    modules, gens = cfg["modules"], set(cfg["generators"])
    mods = [m["id"] for m in modules]
    lessons = {m: read(CONTENT / "lessons" / f"{m}.json") for m in mods}
    questions = {}
    for m in mods:
        p = CONTENT / "questions" / f"{m}.json"
        questions[m] = read(p) if p.exists() else []
    cards = read(CONTENT / "cards.json")
    invites, guide = read(CONTENT / "undangan.json"), read(CONTENT / "panduan.json")
    pages = read(CONTENT / "halaman.json")
    if pages["situs"] and not re.fullmatch(r"https://[^\s]+/", pages["situs"]): err("halaman.json: situs harus diawali https:// dan diakhiri garis miring")
    companies = {n for p in pages["halaman"] for n in p.get("nama", [])}
    tracks, lexicon, traits = read(CONTENT / "jalur.json"), read(CONTENT / "kosakata.json"), read(CONTENT / "kepribadian.json")
    sims = [read(p) for p in sorted((CONTENT / "simulations").glob("*.json"))]

    # ---------- pelajaran dan topik ----------
    topics, lesson_ids = {}, set()
    for m in mods:
        for l in lessons[m]:
            for f in ("id", "title", "mins", "goal", "sections", "topics"):
                if not l.get(f): err(f"pelajaran {l.get('id')}: bagian '{f}' kosong")
            if l["id"] in lesson_ids: err(f"pelajaran {l['id']}: id ganda")
            lesson_ids.add(l["id"])
            if l["topics"] == [l["id"]]:
                topics[l["id"]] = dict(module=m, title=l["title"], sub=l.get("sub"), gen=l["id"] in gens)
    for g in gens - set(topics): err(f"generator {g} tidak punya pelajaran")

    # ---------- soal ----------
    seen_ids, seen_q, pool = set(), {}, collections.Counter()
    for m in mods:
        keys = collections.Counter()
        for q in questions[m]:
            i = q.get("id", "(tanpa id)")
            if i in seen_ids: err(f"soal {i}: id ganda")
            seen_ids.add(i)
            for f in ("skill", "q", "opts", "exp", "origin", "author"):
                if not q.get(f): err(f"soal {i}: '{f}' kosong")
            if q.get("origin") != "asli": err(f"soal {i}: origin harus 'asli'")
            if q["skill"] not in topics: err(f"soal {i}: topik {q['skill']} belum punya pelajaran")
            elif topics[q["skill"]]["module"] != m: err(f"soal {i}: berada di file keterampilan yang salah")
            pool[q["skill"]] += 1
            # soal gambar dibandingkan bersama pilihannya, karena teksnya sering sama
            sig = re.sub(r"\s+", "", q["q"] + ("" if "<svg" not in json.dumps(q) else json.dumps(q["opts"])))
            if sig in seen_q: err(f"soal {i}: sama dengan {seen_q[sig]}")
            seen_q[sig] = i
            texts = [o["t"] for o in q["opts"]]
            if len(set(texts)) != len(texts): err(f"soal {i}: ada pilihan ganda yang sama")
            if not 2 <= len(texts) <= 5: err(f"soal {i}: jumlah pilihan harus 2 sampai 5")
            for o in q["opts"]:
                if not o.get("n"): warn(f"soal {i}: ada pilihan tanpa catatan")
            if "s" in q["opts"][0]:
                if sorted(o["s"] for o in q["opts"]) != [1, 2, 3, 4, 5]: err(f"soal {i}: bobot harus 1 sampai 5, masing-masing sekali")
            else:
                k = q.get("key")
                if not isinstance(k, int) or not 0 <= k < len(texts): err(f"soal {i}: kunci tidak sah"); continue
                keys[k] += 1
                if q.get("check"):
                    if q["check"].get("type") != "expr": err(f"soal {i}: jenis check tidak dikenal"); continue
                    try:
                        want, got = calc(q["check"]["value"]), number(texts[k])
                        if want != got: err(f"soal {i}: check menghasilkan {want}, tetapi kuncinya {texts[k]}")
                    except (ValueError, SyntaxError, ZeroDivisionError) as e: err(f"soal {i}: check tidak bisa dihitung ({e})")
        n = sum(keys.values())
        if n >= 20 and max(keys.values()) > 0.35 * n: err(f"kunci {m} tidak merata: {dict(keys)}")

    for m in mods:
        for l in lessons[m]:
            if l["topics"] in (["meta-skd"], ["kep-gaya"]): continue  # tanpa kuis
            if not any(t in gens for t in l["topics"]) and sum(pool[t] for t in l["topics"]) < 4: err(f"pelajaran {l['id']}: soal latihannya kurang dari 4")

    # ---------- simulasi ----------
    sim_ids = {s["id"] for s in sims}
    for s in sims:
        if s["kind"] == "skd":
            for mode in ("full", "mini"):
                for sub, quota in s[mode]["quota"].items():
                    for t, n in quota.items():
                        if t not in topics: err(f"simulasi {s['id']}: topik {t} tidak ada")
                        if pool[t] < n: err(f"simulasi {s['id']}: {t} butuh {n} soal, baru ada {pool[t]}")
            if {k: sum(v.values()) for k, v in s["full"]["quota"].items()} != {"TWK": 30, "TIU": 35, "TKP": 45}: err("jumlah soal SKD harus 30/35/45")
            continue
        for sec in s["sections"]:
            where = f"simulasi {s['id']} bagian {sec['name']}"
            if sec.get("type") == "kolom":
                if not (sec.get("columns") and sec.get("secondsPerColumn")): err(f"{where}: columns atau secondsPerColumn kosong")
                continue
            if sec.get("type") == "memori":
                if not (sec.get("study") and sec.get("seconds") and 1 <= sec.get("perSet", 0) <= 5): err(f"{where}: study, seconds, atau perSet tidak sah")
                for t in sec.get("sets", []):
                    if t not in gens: err(f"{where}: {t} tidak punya pembuat soal")
                continue
            if sec.get("type") == "gaya":
                if not sec.get("seconds"): err(f"{where}: seconds kosong")
                continue
            if sum(sec["mix"].values()) != sec["count"]: err(f"{where}: jumlah mix tidak sama dengan count")
            for t, n in sec["mix"].items():
                if t not in topics: err(f"{where}: topik {t} tidak ada")
                elif t not in gens and pool[t] < n: err(f"{where}: {t} butuh {n} soal, baru ada {pool[t]}")
    for inv in invites:
        for t in inv["topics"]:
            if t not in lesson_ids: err(f"undangan {inv['id']}: pelajaran {t} tidak ada")
        for t in inv["sims"]:
            if t not in sim_ids: err(f"undangan {inv['id']}: simulasi {t} tidak ada")

    for t in tracks:
        for m in t["modules"]:
            if m not in mods: err(f"jalur {t['id']}: keterampilan {m} tidak ada")
        for s in t["sims"]:
            if s not in sim_ids: err(f"jalur {t['id']}: simulasi {s} tidak ada")
    # kosakata: satu kata tidak boleh muncul di dua kelompok makna, supaya tidak ada dua jawaban benar
    owner = {}
    for x in lexicon["lex"]:
        for w in filter(None, (x["w"], x["s"], x["a"])):
            if owner.setdefault(w, x["g"]) != x["g"]: err(f"kosakata: '{w}' ada di kelompok {owner[w]} dan {x['g']}")
    seen_member = {}
    for c, ws in lexicon["cats"].items():
        if len(ws) < 5: err(f"kosakata: kelompok {c} kurang dari 5 kata")
        for w in ws:
            if seen_member.setdefault(w, c) != c: err(f"kosakata: '{w}' ada di {seen_member[w]} dan {c}")
    for a, b in lexicon["near"]:
        if a not in lexicon["cats"] or b not in lexicon["cats"]: err(f"kosakata: pasangan {a} dan {b} tidak dikenal")

    # ---------- halaman statis ----------
    flat, fixed = {l["id"]: l for m in mods for l in lessons[m]}, {q["id"]: q for m in mods for q in questions[m]}
    slugs = [p["slug"] for p in pages["halaman"]]
    if len(set(slugs)) != len(slugs): err("halaman.json: slug ganda")
    for p in pages["halaman"]:
        w = f"halaman {p['slug']}"
        if not re.fullmatch(r"[a-z0-9-]+", p["slug"]): err(f"{w}: slug hanya boleh huruf kecil, angka, dan tanda hubung")
        if len(p["title"]) > 75: warn(f"{w}: judul {len(p['title'])} huruf, bisa terpotong di hasil pencarian")
        if not 70 <= len(p["desc"]) <= 165: warn(f"{w}: deskripsi {len(p['desc'])} huruf, sebaiknya 70 sampai 165")
        for i in p.get("pelajaran", []):
            if i not in flat: err(f"{w}: pelajaran {i} tidak ada")
        for i in p["contoh"]:
            q = pages["soal"].get(i) or fixed.get(i)
            if not q: err(f"{w}: contoh {i} tidak ada"); continue
            if len({o["t"] for o in q["opts"]}) != len(q["opts"]) or not ("s" in q["opts"][0] or 0 <= q["key"] < len(q["opts"])): err(f"{w}: contoh {i} tidak sah")
        if p["jenis"] == "perusahaan":
            if "tidak resmi" not in p["title"].lower() or "bukan" not in (p["desc"] + p["tanya"][0][1]).lower(): err(f"{w}: harus menyatakan tidak resmi dan bukan soal asli")
            if not p["sumber"]: err(f"{w}: sumber kosong")
            for _, s, _ in p["latihan"]:
                if s not in slugs: err(f"{w}: halaman {s} tidak ada")

    # ---------- teks: tanda pisah panjang dan kata terlarang ----------
    banned = []
    for p in [ROOT / "tools" / "kata-terlarang.txt"] + ([args.private] if args.private else []):
        for line in p.read_text(encoding="utf-8-sig").splitlines():
            if line.strip() and not line.startswith("#"): banned.append(line.strip())
    rx = [(w, re.compile(rf"(?<!\w){re.escape(w)}(?!\w)", 0 if w.isupper() else re.I)) for w in banned]
    files = [p for p in ROOT.rglob("*") if p.suffix in {".json", ".html", ".js", ".css", ".md", ".webmanifest"}
             and not {".git", "data"} & set(p.relative_to(ROOT).parts)]
    # nama perusahaan hanya boleh ada di halaman persiapan, tidak pernah di soal, pelajaran, atau kode
    open_for = lambda rel: rel in ("content/halaman.json", "index.html") or rel.startswith("tes/")
    guard = [(n, re.compile(rf"(?<!\w){re.escape(n)}(?!\w)", 0 if n.isupper() else re.I)) for n in companies]
    for p in files:
        text = p.read_text(encoding="utf-8")
        rel = p.relative_to(ROOT).as_posix()
        for n, line in enumerate(text.splitlines(), 1):
            if "\u2014" in line: err(f"{rel}:{n}: ada em dash")
            for w, r in rx + guard:
                if w in companies and open_for(rel): continue
                if r.search(line): err(f"{rel}:{n}: kata terlarang '{w}'")

    for w in warnings[:10]: print("PERINGATAN:", w)
    if errors:
        print(f"\nGAGAL: {len(errors)} masalah")
        for e in errors[:60]: print(" -", e)
        sys.exit(1)
    nq = sum(map(len, questions.values()))
    print(f"Lolos: {len(lesson_ids)} pelajaran, {nq} soal tetap, {len(gens)} generator, {len(sims)} simulasi, {len(files)} file teks, {len(banned)} kata terlarang diperiksa.")
    if args.check: return

    # ---------- tulis data ----------
    DATA.mkdir(exist_ok=True)
    for old in DATA.glob("*.js"): old.unlink()

    def write(name, obj):
        body = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
        (DATA / f"{name}.js").write_text(f"/* dibuat oleh tools/build.py, jangan diedit */\nSLDATA.add({json.dumps(name)},{body});\n", encoding="utf-8", newline="\n")

    invites = invites + [dict(id=p["slug"], title=f"Tes kerja {p['nama'][0]}", words=p["kata"], what="Tahapan seleksi dari sumber publik dan latihan yang sesuai. Halaman ini tidak resmi, dan soalnya bukan soal asli.", topics=[], sims=[], mods=[r[0] for r in p["rakit"]], link=f"tes/{p['slug']}.html", co=True) for p in pages["halaman"] if p["jenis"] == "perusahaan"]
    write("index", dict(
        modules=modules, topics=topics, sims=sims, invites=invites, guide=guide, cards=cards, tracks=tracks, lexicon=lexicon, traits=traits,
        lessons=[dict(module=m, **{k: l.get(k) for k in ("id", "sub", "title", "mins", "goal", "topics")}, steps=len(l["sections"])) for m in mods for l in lessons[m]],
        bank=[dict(id=q["id"], topic=q["skill"], sub=q.get("sub")) for m in mods for q in questions[m]],
        banks=[m for m in mods if questions[m]]))
    for m in mods:
        write(f"lessons-{m}", [dict(id=l["id"], sections=l["sections"]) for l in lessons[m]])
        if questions[m]:
            write(f"bank-{m}", [{k: v for k, v in q.items() if k not in ("skill", "origin", "author", "check")} for q in questions[m]])
    out = ROOT / "tes"; out.mkdir(exist_ok=True)
    for old in out.glob("*.html"): old.unlink()
    index = ROOT / "index.html"; shell = index.read_text(encoding="utf-8"); logo = re.search(r'<a class="logo"[^>]*>(<svg.*?</svg>)', shell, re.S)[1]
    for p in pages["halaman"]: (out / f"{p['slug']}.html").write_text(page(p, pages, flat.get, lambda i: pages["soal"].get(i) or fixed[i], logo), encoding="utf-8", newline="\n")
    shell = re.sub(re.escape(MULAI) + ".*?" + re.escape(SELESAI), lambda _: f"{MULAI}\n{footer(pages['halaman'], 'tes/')}\n{SELESAI}", shell, flags=re.S)
    shell = re.sub(r'<link rel="canonical"[^>]*>\n', "", shell)
    if pages["situs"]: shell = shell.replace('<meta name="theme-color"', f'<link rel="canonical" href="{html.escape(pages["situs"])}">\n<meta name="theme-color"', 1)
    index.write_text(shell, encoding="utf-8", newline="\n")
    sitemap = ROOT / "sitemap.xml"
    if pages["situs"]:
        urls = [pages["situs"]] + [f"{pages['situs']}tes/{s}.html" for s in slugs]
        sitemap.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{html.escape(u)}</loc></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8", newline="\n")
    else:
        sitemap.unlink(missing_ok=True); print("  sitemap.xml belum dibuat: isi 'situs' di content/halaman.json setelah alamat situs diketahui")
    print(f"  tes/: {len(slugs)} halaman")
    for p in sorted(DATA.glob("*.js")): print(f"  data/{p.name}: {p.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
