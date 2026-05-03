# Current Status

## Project Goal

Windows向けのCodex使用量/残量確認アプリを作る。
最初は、ChatGPT/Codexのusage endpointから5時間枠・週間枠の使用状況を取得し、Electronアプリ上に表示する。

## Current Phase

実装初期のAPI取得調査段階。

## Tech Stack

- Electron
- React
- TypeScript
- Vite

## Current Findings

- 無認証fetchは401
- Electron main process fetchも401
- ChatGPT login BrowserWindowは開ける
- chatgpt.com Cookieは取得できる
- ChatGPT window内fetchでも401
- Chrome通常ブラウザでは /backend-api/wham/usage が200
- Chromeの200リクエストには authorization: Bearer と oai-device-id がある
- Electron診断では authorization candidate はあるが、Bearer value candidate と oai-device-id candidate は見つかっていない

## Safety Rules

Cookie値、Bearer token値、oai-device-id値は表示・保存・ログ出力しない。