# Current Status

- Electron + React + TypeScript scaffold completed.
- Initial dashboard UI added.
- API probe added.
- Unauthenticated usage endpoint returns 401.
- ChatGPT login BrowserWindow can open and retain session.
- Cookie diagnostics show chatgpt.com cookies exist.
- Chrome DevTools shows real browser request to /backend-api/wham/usage returns 200 with:
  - authorization: Bearer ...
  - oai-device-id
- Electron ChatGPT window diagnostics:
  - authorization candidate: yes
  - Bearer value candidate: no
  - oai-device-id candidate: no
- Do not expose token, cookie, device id values.