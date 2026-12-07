# sijiacui.github.io

Personal homepage of Sijia Cui, built with plain Jekyll and deployed to GitHub Pages by `.github/workflows/jekyll.yml` on every push to `master`.

## Where things live

| What | File |
| --- | --- |
| Name, photo, sidebar links | `_config.yml` → `author` |
| Home page text (About, News, Honors, Education, Internships) | `_pages/about.md` |
| CV page | `_pages/cv.md` |
| One file per paper | `_publications/*.md` |
| Page layout | `_layouts/acad.html` |
| Publication list | `_includes/acad-publications.html` |
| Styles | `assets/css/acad.css` |
| Poker theory site (`/poker`) | `poker/` (standalone static HTML, no layout) |

## Adding a paper

Copy any file in `_publications/` and edit the front matter. Papers are listed newest first by `date`.

```yaml
title: "Paper title"
date: 2026-05-01
venue: 'Full venue string'
short: 'METHOD'                 # name shown on the figure placeholder
badge: 'NeurIPS 2026'           # small label, or 'Under review'
status: accepted                # accepted | review | preprint
authors: '<b>Sijia Cui</b>, A. Author, B. Author'
venue_short: 'NeurIPS 2026'     # venue line on the home page
arxiv: 'https://arxiv.org/abs/xxxx.xxxxx'
figure: /images/papers/method.png   # framework figure; a placeholder shows while empty
```

## Running locally

```bash
bundle install
bundle exec jekyll serve
```
