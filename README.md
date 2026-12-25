# Tharun Karthik Assistant

A voice assistant with a Windows desktop app and a separate browser interface. The desktop app supports English, Hindi and Hinglish. Its default name is **Tharun Karthik**, and you can wake it with **Hey Tharun**.

## Browser version

Open the GitHub Pages site after Pages is enabled, or run locally with Node.js.

```sh
node web/serve.js
```

Open http://localhost:8080 in Chrome or Edge, click **Start mic**, and allow microphone access. Try “Hey Tharun, open YouTube” or “Hey Tharun, send mail to friend@example.com saying hello”. Gmail opens a draft for review. Playing a video by link works without a YouTube API key. Searching for a song to play inside the page requires a YouTube Data API key in Settings.

## Desktop app

Install Node.js 22.13 or newer, then run from the repository root.

```sh
npm ci
npm start
```

To run tests and build a Windows installer, run `npm test` and `npm run dist`. The installer is written to `dist`.

## Project files

- `app/` contains the desktop application.
- `web/` contains the browser interface served by GitHub Pages.
- `assets/` contains desktop artwork.
- `test/` contains desktop tests.

## Attribution

This project is based on [Syam](https://github.com/Syam916/syam_skydive), distributed under the MIT License. The original copyright notices are retained in [LICENSE](LICENSE).
