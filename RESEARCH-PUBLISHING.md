# Publishing research

This site uses GitHub Pages and Jekyll. The existing theme and historical sample posts are retained in Git, but sample posts are excluded from the new site.

1. Copy `_drafts/research-template.md` to `_research/<unique-slug>.md`.
2. Set the title, date, description, author, tags and a topic from the home page.
3. Remove the `published: false` line only when the article is ready to become public. Do not store confidential drafts in this public repository.
4. Write the article in Markdown. Put images in `assets/images/research/<unique-slug>/`, and reference them with root-relative URLs.
5. Commit the article to the publishing branch. The archive will list the research automatically.

Use only public, authorized material. Redact client information, credentials and sensitive evidence before committing. Include source references and clearly label uncertainty.

GitHub Pages settings: https://github.com/r00tk11t/r00tk11t.github.io/settings/pages

Documentation: https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/adding-content-to-your-github-pages-site-using-jekyll
