#!/usr/bin/env python3
"""Add physics extraction units (problems only) to sources/work/queue.json from sources/pdfs/<bank>/MANIFEST.json.

Keeps the status of units already in the queue. Run after the physics downloads.
"""
import json
import os
import re
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUEUE = os.path.join(ROOT, "sources", "work", "queue.json")
PDFS = os.path.join(ROOT, "sources", "pdfs")

COMMON = (
    "Physics bank (see 'Physics units' in EXTRACT.md). Problems only. Files are in `sources/pdfs/{folder}/` "
    "(`MANIFEST.json` there gives each file's source URL, use it for `source.url`). Keys / marking schemes / "
    "official solutions listed below are for answers only. Slugs `<year>[-<level>]`, ids `{bank}-<slug>-NN` "
    "(`-q1a` style for parts of long problems). Grade \"{grade}\". "
)

# bank: (folder, grade, papers per unit, est questions per paper, contest name, extra task text)
B = {
    "iksc": ("iksc", None, 5, 9, "International Kangaroo Science Contest",
             "Levels: p1-2 -> grade \"1-2\", p3-4 -> \"3-4\", p5-6 -> \"5-6\", prep1-2 -> \"7-8\", prep3-sec1 -> \"9-10\". "
             "Mixed science: extract only the physics questions. The 'all' key covers every level of a year."),
    "asi-jso": ("asi-jso", None, 4, 15, "Australian Junior Science Olympiad Exam",
                "Mixed science: physics questions only. y7-8 -> grade \"7-8\", y9-10 -> \"9-10\", y7-10 -> \"7-10\"."),
    "stemol": ("stemol", None, 2, 25, "STEM Olympiad (Science)",
               "Mixed science: physics questions only. 3-4-5 -> grade \"3-5\", 6-7-8 -> \"6-8\". Undated compilations: year null."),
    "jpo-india": ("jpo-india", None, 3, 20, "Junior Physics Olympiad (India)", "Sample papers: class6/7/8 -> grade \"6\"/\"7\"/\"8\"; year null."),
    "ijso": ("ijso", "9-10", 4, 15, "International Junior Science Olympiad",
             "MCQ and theory papers; extract only the physics questions/tasks."),
    "sljso": ("sljso", "9-10", 4, 15, "Sri Lanka Junior Science Olympiad", "Mixed science: physics questions only."),
    "physbowl": ("physbowl", "9-12", 2, 50, "PhysicsBowl", "40 MC per exam (later years 50 with division-specific sections: extract all)."),
    "fma": ("fma", "9-12", 3, 25, "F=ma", "25 MC per paper; A/B versions in some years (extract both; mark shared problems with duplicateOf)."),
    "bpho": ("bpho", None, 4, 15, "British Physics Olympiad",
             "Subfolders = levels: R0, R1 -> grade \"11-12\"; R2 -> \"12\"; IPC -> \"10\"; SPC -> \"11\"; PC -> \"12\". "
             "Contest e.g. \"BPhO Round 1\", \"BPhO Intermediate Physics Challenge\". Older papers may be scans: read rendered pages."),
    "aso": ("aso", "10-12", 2, 35, "Australian Science Olympiad Physics", ""),
    "pupc": ("pupc", "9-12", 3, 10, "Physics Unlimited", ""),
    "nsep": ("nsep", "11-12", 1, 60, "NSEP", "MC with single and multiple correct options (multiple-correct: `text` answer like \"A, C\")."),
    "sjpo": ("sjpo", "9-10", 4, 25, "Singapore Junior Physics Olympiad",
             "Also include the official samples in `sources/pdfs/sjpho/` (general_round_sample, special_round_sample_Q, ips_sample_questions) in the first unit, year null."),
    "spho": ("spho", "11-12", 4, 10, "Singapore Physics Olympiad", ""),
    "usapho": ("usapho", "11-12", 4, 10, "USAPhO", ""),
    "usatst_ph": ("usatst_ph", "11-12", 2, 8, "USA Physics Team Selection Test", ""),
    "ipho": ("ipho", "11-12", 9, 7, "IPhO", "Theory problems only (one PDF per problem, `_Q<n>`); split each into its numbered parts. Scans: 1969, 1976 Q3, 1977, 1985, 1992, 1993, 1998, 2017 Q2."),
    "apho": ("apho", "11-12", 9, 7, "APhO", "Theory problems only; split into numbered parts."),
    "eupho": ("eupho", "11-12", 9, 7, "EuPhO", "Theory problems only; split into numbered parts."),
    "rmph": ("rmph", "11-12", 9, 6, "Romanian Master of Physics", "Theory problems only."),
    "izho_ph": ("izho_ph", "11-12", 9, 6, "IZhO Physics", "Theory problems only; check the language (English only)."),
    "ispho": ("ispho", "11-12", 6, 6, "ISPhO", "Theory problems only."),
    "gpho": ("gpho", "11-12", 4, 6, "Gulf Physics Olympiad", ""),
    "aupho": ("aupho", "11-12", 4, 12, "Australian Physics Olympiad", ""),
    "inpho": ("inpho", "11-12", 4, 10, "INPhO", ""),
    "nbpho": ("nbpho", "11-12", 18, 4, "Nordic-Baltic Physics Olympiad", "One PDF per problem."),
    "panpho": ("panpho", "11-12", 8, 6, "PanPhO", "Bilingual Chinese/English: transcribe the English only."),
    "cpho": ("cpho", "11-12", 4, 10, "Chinese Physics Olympiad",
             "Only English papers (2003-2012 originals are Chinese-only: skip them and say so; never translate yourself)."),
    "wopho": ("wopho", "11-12", 18, 3, "World Physics Olympiad", ""),
    "opho": ("opho", "10-12", 2, 30, "Online Physics Olympiad", "Open round answers are numeric (from official solutions)."),
    "physicsbrawl": ("physicsbrawl", "10-12", 2, 40, "Physics Brawl", "Numeric answers from the official solutions."),
    "gre-phys": ("gre-phys", "undergrad", 1, 100, "GRE Physics Test", "Practice book with answer key; 100 MC."),
    "iitjam_ph": ("iitjam_ph", "undergrad", 2, 60, "IIT JAM Physics", "MCQ / MSQ / NAT sections; keys only for 2025-2026. NAT keys are ranges: `answerRanges`."),
    "gate_ph": ("gate_ph", "undergrad", 2, 65, "GATE Physics", "Include the General Aptitude section? NO: physics questions only. NAT keys are ranges: `answerRanges`."),
    "tifr_ph": ("tifr_ph", "grad", 3, 30, "TIFR GS Physics", "No keys."),
    "jest": ("jest", "grad", 1, 50, "JEST", ""),
}
QUALS = {"uiuc": (12, 2, "UIUC Physics Qualifying Exam"), "uf": (12, 3, "University of Florida Physics Prelim"), "uci": (8, 8, "UC Irvine Physics Qualifying Exam")}


def load(folder):
    d = json.load(open(os.path.join(PDFS, folder, "MANIFEST.json")))
    return d["files"] if isinstance(d, dict) else d


def ykey(y):
    m = re.search(r"(19|20)\d\d", str(y))
    return (int(m.group()) if m else 0, str(y))


def units():
    out = []
    for bank, (folder, grade, per, est, contest, extra) in B.items():
        files = load(folder)
        groups = defaultdict(lambda: {"paper": [], "other": []})
        for f in files:
            k = (ykey(f.get("year")), str(f.get("level")))
            groups[k]["paper" if f.get("kind") == "paper" else "other"].append(f["file"])
        keys = sorted(k for k in groups if groups[k]["paper"])
        papers = [(k, p) for k in keys for p in sorted(groups[k]["paper"])]
        for i in range(0, len(papers), per):
            chunk = papers[i:i + per]
            yrs = sorted({k[0][0] for k, _ in chunk})
            ks = sorted({k for k, _ in chunk})
            orphan = [k for k in groups if not groups[k]["paper"] and any(k[0] == c[0] for c in ks)]
            others = sorted({o for k in ks + orphan for o in groups[k]["other"]})
            uid = f"phys-{bank}-{i // per + 1}"
            task = (COMMON.format(folder=folder, bank=bank, grade=grade or "see below") + f"Contest \"{contest}\". " + extra +
                    f" Papers: {', '.join('`' + p + '`' for _, p in chunk)}." +
                    (f" Keys/solutions: {', '.join('`' + o + '`' for o in others)}." if others else " No key files."))
            out.append({"id": uid, "phase": "physics", "bank": bank, "est": est * len(chunk), "task": task})
    files = load("quals_ph")
    for school, (per, est, contest) in QUALS.items():
        fl = sorted((f for f in files if f["file"].startswith(school + "/")), key=lambda f: (ykey(f["year"]), f["file"]))
        for i in range(0, len(fl), per):
            chunk = fl[i:i + per]
            task = (COMMON.format(folder="quals_ph", bank="quals_ph", grade="grad").replace("`<year>[-<level>]`", f"`{school}-<year><f|s>[-<part>]`") +
                    f"Contest \"{contest}\", paper \"<Term> <Year>\" (+ subject/part). Graduate qual problems: one `self` question per numbered problem (keep parts together). Older scans: read rendered pages."
                    f" Files: {', '.join('`' + f['file'] + '`' for f in chunk)}.")
            out.append({"id": f"phys-quals_ph-{school}-{i // per + 1}", "phase": "physics", "bank": "quals_ph", "est": est * len(chunk), "task": task})
    return out


def main():
    q = json.load(open(QUEUE))
    by = {u["id"]: u for u in q}
    new = 0
    for u in units():
        if u["id"] in by:
            by[u["id"]].update({k: u[k] for k in ("task", "est", "bank", "phase")})
        else:
            u["status"] = "pending"
            q.append(u)
            new += 1
    json.dump(q, open(QUEUE, "w"), indent=1, ensure_ascii=False)
    ph = [u for u in q if u["phase"] == "physics"]
    print(new, "new;", len(ph), "physics units, est", sum(u["est"] for u in ph))


if __name__ == "__main__":
    main()
