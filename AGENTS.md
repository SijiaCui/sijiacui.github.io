# Notes for coding agents

This is Sijia Cui's personal homepage: plain Jekyll 4 with one custom layout, no third-party theme. See `README.md` for where content lives.

- Every page uses `_layouts/acad.html` (set in `_config.yml` defaults). Keep the site self-contained: no theme gems, no icon fonts (icons are inline SVG).
- Papers are data in `_publications/` (collection output is off). The home page and CV render them through `_includes/acad-publications.html`, sorted by `date`, newest first.
- Keep `_includes/acad-publications.html` output free of indentation and blank lines so kramdown passes it through as raw HTML.
- Deploys happen from `master` via `.github/workflows/jekyll.yml`.
- `poker/` is a standalone static site (sijiacui.github.io/poker): plain HTML/CSS/JS without front matter, so Jekyll copies it verbatim and the `acad` layout never applies. Edit its files directly; data files in `poker/assets/js/data/` are generated.
