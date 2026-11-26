# INSIDE — instructions for Claude Code
The full rule book is docs/RULEBOOK.md. Read Part 2 (Golden rules) at the start of every session.
- One viewer, many objects: never write object-specific code in src/explorer.
- Every object = src/content/objects/<slug>.json + one .glb. Mesh names = part ids.
- Follow the budgets in Part 13. Run `pnpm check` before saying a task is done.
- Use only the packages listed in Part 6.1. Ask before adding any other.
- TypeScript strict. No `any` without a comment.
- Work in small steps: show a short plan, wait for OK, then build one feature per branch.
- Never invent facts or numbers for object content. Every fact needs a sourceId (Part 11).
- If something is not covered by the rule book, stop and ask.
- The site lives under /INSIDE/ on GitHub Pages: build every internal URL with withBase() from src/lib/paths.ts.
