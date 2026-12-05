# React + Vite

## Desktop app

Install the Python dependency and build/start the pywebview desktop window:

```powershell
python -m pip install -r requirements.txt
npm run desktop
```

For Spotify sign-in, add `http://127.0.0.1:8888/callback` to the app's Redirect URIs in the Spotify Developer Dashboard. If you registered a different loopback callback, set `SPOTIFY_REDIRECT_URI` to that exact URI before launching; the URI must match exactly. Playback requires Spotify Premium.

## Package a Windows executable

Install the build dependencies and create a standalone `Re-Spotify.exe`:

```powershell
python -m pip install -r requirements.txt
npm install
npm run package
```

The executable is written to `dist\Re-Spotify.exe`. It includes the built React frontend and does not require Node.js or a source checkout to run.

For frontend development, run `npm run dev` and, in a second terminal, start the desktop window against the Vite server:

```powershell
$env:PYWEBVIEW_URL = "http://127.0.0.1:5173"
python backend/main.py
```

Playback uses Spotify's official Web Playback SDK inside the app's existing WebView; it does not start the Spotify desktop app or a separate librespot process. Existing users must sign in again once to grant the `streaming` permission.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
