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

## Free and legal rules (Luka, Dec 2026, must always be followed)

Everything in this project must stay completely free and completely legal. Before any step that
could cost Luka money or break a law or a platform's rules, stop, tell Luka which rule it would break,
and suggest a free and legal way instead. Never break these rules, even if a task seems to need it.

Never do these:

1. Add a credit card or payment method to GitHub, raise any spending budget above $0, or turn off
   "Stop usage when budget limit is reached".
2. Make a repo that hosts a GitHub Pages site private (Pages on private repos needs a paid plan).
3. Use "larger" GitHub Actions runners (always paid, even on public repos). Only standard runners
   such as `ubuntu-latest`.
4. Add Actions jobs to a private repo that could use up the free monthly minutes.
5. Use Git LFS (its storage and download traffic can be billed). Keep files small.
6. Use GitHub Codespaces beyond the free monthly hours and storage.
7. Turn on paid Copilot plans, Copilot trials or premium-request budgets.
8. Buy a custom domain or any paid service, hosting or tool.
9. Use paid APIs or API keys that have billing. Only free services that need no payment.
10. Use GitHub Pages to sell things or run a business or shop (not allowed by GitHub).
11. Use GitHub Actions for crypto mining, as a server or serverless backend, or as a content
    delivery network (against GitHub's rules).
12. Copy code, data, pictures, fonts or text without a licence that allows it. Keep licence and
    credit files up to date.
13. Scrape websites against their terms, or collect visitors' personal data.
