# Physics download brief

The owner has approved downloading the papers listed in `sources/catalog/physics/*.json`. This covers official organiser and university sites, plus olimpicos.net for olympiad papers that have no official copy.

## Rules

- **Allowed hosts:** only the URLs or URL patterns recorded in the catalog entries you are assigned. You may also follow index pages on those same hosts to find the real file links. No other hosts.
- **What to fetch:** question papers, answer keys, marking schemes and official solutions, as PDF, or as HTML for HTML-only sources. Skip these:
  - experimental or practical papers
  - LaTeX, zip and source bundles, including NBPhO's per-problem files
  - videos
  - answer-sheet templates
- **Overlaps:**
  - F=ma: take AAPT first, and the mirror only for missing years.
  - BPhO: take bpho.org.uk only, into one bank `bpho`.
  - Physics Cup: take physicscup.ee first, into one bank `physicscup`.
- **Where files go:** save to `sources/pdfs/<bankId>/` with clear names, for example `2019_paper.pdf`, `2019_key.pdf`, `2019_solutions.pdf` and `2019_q1.pdf`. Add a level subfolder when a bank has several levels. That folder is git-ignored.
- **Checking files:** each PDF must start with `%PDF`. Anything else, such as an HTML error page, gets deleted and recorded as missing. Never open, execute or unpack what you download beyond reading it as a PDF or HTML.
- **Pacing:** keep it polite. Use at most 2 parallel requests per host, a short sleep between files, and `curl -fsSL --retry 2`.
- **Manifest:** write `sources/pdfs/<bankId>/MANIFEST.json`. It is a list of `{file, url, year, level, kind: paper|key|solutions|scheme}` plus a `missing` list.
- **Catalog:** update the catalog entries' `downloadedTo` field. Touch no other repo files.

## Final reply

Keep it short. For each bank, give the files downloaded and the MB, then the main gaps.
