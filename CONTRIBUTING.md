# Contributing to affiliate-link-decoder (Lite)

We welcome pull requests for bug fixes, CLI ergonomics, and officially documented public tracking parameters.

## Guidelines

1. Only submit publicly documented parameter names (with a link to the network's public documentation).
2. Keep zero external npm dependencies.
3. Use synthetic dummy URLs (`brand.example.com`) in `test/decoder.test.js` — never commit real publisher or customer tokens.
4. Run `npm test` and confirm all tests pass before opening a PR.
