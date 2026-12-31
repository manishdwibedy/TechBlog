# TechBlog — Astro + GitHub Pages

A developer-focused personal technology blog built with Astro, Markdown/MDX and GitHub Pages.

## Local development

Requirements: Node.js 24 (recommended) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Astro (usually http://localhost:4321/TechBlog/).

## Build and preview

```bash
npm run check
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Write a post

Create a `.md` or `.mdx` file under `src/content/blog/`:

```md
---
title: "Your article title"
description: "A concise summary for search engines and article cards."
pubDate: 2026-12-31
author: "Manish"
category: "Generative AI"
tags: ["RAG", "Python"]
featured: false
draft: false
---

Your article starts here.
```

Set `draft: true` to keep a post out of the public build. Posts are sorted newest first.

## Deploy to GitHub Pages

1. Push this project to the `main` branch of `https://github.com/manishdwibedy/TechBlog`.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Run `npm install` locally once and commit the generated `package-lock.json` for reproducible installs.
5. The official Astro GitHub Action in `.github/workflows/deploy.yml` builds and deploys on every push to `main`.
6. Once the workflow succeeds, the site should be available at:

   https://manishdwibedy.github.io/TechBlog/

The repository name is `TechBlog`, so the Astro `base` is configured as `/TechBlog`. If you rename the repository or use a custom domain, update `base` and `site` in `astro.config.mjs`, and adjust the URL references in the components/layouts.

## Customize before publishing

- Update the LinkedIn URL in `src/pages/about.astro`.
- Review the About page and adjust the bio to your preferred voice.
- Replace the sample project cards in `src/pages/projects.astro` with real repositories and demos.
- Review the sample posts and add your own experiments, measurements and conclusions.
- Add a social preview image and set OpenGraph metadata if desired.

## Stack

- Astro 7
- TypeScript
- Markdown / MDX content collections
- Shiki code highlighting
- RSS feed
- Sitemap
- GitHub Actions + GitHub Pages
