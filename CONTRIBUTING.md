# Contributing to ItsMadhav

Thank you for contributing to ItsMadhav.

## Local Development

1. Fork or branch from `main`.
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`
4. Make your changes cleanly following TypeScript strict mode and existing design tokens (`src/styles/tokens.css`).

## Verification Before Opening a PR

Run the full verification suite:

```bash
npm run validate:content
npm run check
npm test
npm run build
```

All pull requests run automatically through `.github/workflows/ci.yml`.
