# Physics source catalog brief (for research agents)

The project at `/Users/rnagarajan/dev/math-contest-practice` is a practice app built from past competition papers. It already holds about 230k math questions. It is now adding **physics competitions at every level**: grades 1–12, undergraduate (13) and graduate (14). Only the problems are needed; solutions will come later. Answer keys are still valuable, because they let multiple-choice and numeric questions be marked automatically.

Your job is to catalog every physics competition at your assigned band. For each one, record exactly which past papers are **publicly and freely available from legitimate sources**.

Read `sources/catalog/BRIEF.md` first. These parts apply unchanged:
- the "Legitimate sources only" rules
- the JSON entry format
- the "Not publicly available" section

**This brief overrides that file's step 4: do NOT download papers in bulk.** You may fetch the newest and oldest paper of each competition and level to verify it, and delete those files afterwards. Record in `urlPattern` the exact URL or URL pattern of every paper, key and solution file.

## Extra fields in each JSON entry

- `"subject": "physics"`
- `"fileCount"`: how many paper and key files would be downloaded
- `"approxSizeMB"`: rough total download size
- `"language"`: English only, unless the official English translation is the source
- `"figures"`: none, few or many. Physics papers often rely on diagrams.

## What counts

Include written or online exam papers with discrete problems:
- multiple choice
- short or numeric answer
- long theory problems

Skip these:
- lab-only or practical exams, though you should list them as skipped
- team project or tournament formats with open research questions (IYPT-style), though you should list them as skipped
- textbook problem collections that are not competitions
- quiz-bowl buzzer questions

Graduate qualifying exams from university physics departments count as level 14, the same as the math quals already in the app.

## Output

- `sources/catalog/physics/<band>.json`: an array of entries, each with `"subject": "physics"`.
- `sources/catalog/physics/<band>.md`: a summary table, the estimated question total, and the "Not publicly available" list.

Write only these two files.

## Final reply

Keep it short:
- the total estimated questions
- the total file count and size
- the top competitions by size
- notable gaps
- any licence terms that forbid reuse
