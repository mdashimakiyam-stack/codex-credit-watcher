# Agent Rules

## Safety

- Never print, log, persist, or expose Cookie values.
- Never print, log, persist, or expose Authorization Bearer tokens.
- Never print, log, persist, or expose oai-device-id values.
- Diagnostics may show only existence, key names, counts, and non-sensitive metadata.
- Do not add code that copies secrets to the clipboard.

## Development

- Keep changes small and focused.
- Do not modify unrelated files.
- Do not commit automatically unless explicitly instructed.
- Run `npm run lint` and `npx tsc --noEmit` after changes.
- Report changed files and test results.

## Git

- Do not work directly on main.
- Do not include node_modules, dist, dist-electron, out, or release outputs.
- Prefer one feature/fix per commit.