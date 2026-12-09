# Sketlo instructions

- Sketlo is an original, local-first Brave new-tab extension. Do not copy BetterTab code or assets.
- Keep default permissions minimal. Service and weather host access stays optional and is requested only when the user enables that feature.
- No analytics, tracking, accounts, broad all-sites permission or Sketlo-owned server.
- Tokens and user data stay in local extension storage. Never log or export them by default.
- Preserve reduced-motion support, keyboard navigation and clear pressed, loading, success and error feedback.
- There is no build step. After changes, run `node --check` on changed JavaScript files and validate `extension/manifest.json`.
- State honest limits. Manual depth editing is not ML depth estimation, and streaming selectors are best-effort.
