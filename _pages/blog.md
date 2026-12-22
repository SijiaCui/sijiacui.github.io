---
title: "Blog"
permalink: /blog/
---

## Posts {#posts}

{% if site.posts.size > 0 -%}
<div class="post-list">
{%- for post in site.posts -%}
<div class="post-item"><a class="post-item-title" href="{{ post.url | relative_url }}">{{ post.title }}</a><div class="post-meta">{{ post.date | date: "%Y-%m-%d" }}</div>{% if post.description %}<div class="post-item-desc">{{ post.description }}</div>{% endif %}</div>
{%- endfor -%}
</div>
{%- else -%}
<p class="muted">No posts yet.</p>
{%- endif %}

## Recommended Reading {#reading}

<p class="muted">Posts by others that I like. All content and credit belong to the original authors; please read and cite the originals.</p>

<div class="post-list">
{%- for item in site.data.reading -%}
<div class="post-item">{% if item.series %}<div class="post-item-series">{{ item.series }}</div>{% endif %}{%- for p in item.posts -%}<div><a class="post-item-title" href="{{ p.url }}">{{ p.title }}</a><div class="post-meta">{{ p.author }} · {{ p.published }}</div></div>{%- endfor -%}{% if item.bibtex %}<details class="post-cite"><summary>Cite</summary><pre class="post-bib"><code>{{ item.bibtex | strip | escape }}</code></pre></details>{% endif %}</div>
{%- endfor -%}
</div>
