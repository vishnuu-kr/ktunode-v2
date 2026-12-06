# Content Shelf (`content/`)

## Purpose
Authored MDX blog articles served at `/blog` and `/blog/[slug]` via `src/lib/blog.ts`.

## Check
- Every `.mdx` file under `content/blog/` has valid YAML frontmatter (`title`, `date`, `description`, `category`).
- `npm run build` prerenders `/blog`, `/sitemap.xml`, and `/feed.xml` without errors.
