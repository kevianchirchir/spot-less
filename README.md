<p align="center">
  <img width="692" height="300" alt="spotless banner" src="https://github.com/user-attachments/assets/649d36a4-ae32-4523-ae49-231d3a44af19" />
</p>
<br>
<p align="center">A lightweight Spotify desktop client built with React and Python, designed to provide a cleaner music-listening experience without the overhead of a traditional desktop application.</p>

<h2 align="center">Preview</h2>
<p align="center">
<img width="1920" height="1080" alt="spotless preivew" src="https://github.com/user-attachments/assets/8b1d7e06-97c2-44fa-a939-69df60e9d97f" />
</p>

<h1 align="center">Performance Analysis</h1>
<p align="center">How does Spotless compare to the official Spotify desktop application?</p>
<br>
<img width="1890" height="1417" alt="comparison" src="https://github.com/user-attachments/assets/d508368f-baea-42b9-b501-ccf931fecee5" />

### Key Takeaways

- **60% less RAM usage** — Spotless consumes considerably less memory in the tested configuration.
- **12.6% faster time-to-playback** — Reaches a playable state approximately one second sooner on average.
- **Minimal interface** — A streamlined design that prioritizes music playback over recommendations and promotional content.

<<<<<<< HEAD
## Package a Windows executable

Install the build dependencies and create a standalone `Re-Spotify.exe`:

```powershell
python -m pip install -r requirements.txt
npm install
npm run package
```

The executable is written to `dist\Re-Spotify.exe`. It includes the built React frontend and does not require Node.js or a source checkout to run.

For frontend development, run `npm run dev` and, in a second terminal, start the desktop window against the Vite server:
=======
<sub>Benchmarks are based on local testing and are subject to variation depending on system conditions, application state, and network conditions. Results represent initial benchmark testing rather than independently verified performance claims.</sub>
>>>>>>> 228bec44e8c43dacb29b13ad107183d8692e63aa

## Built With

- **[React](https://react.dev/)** — Frontend interface
- **[Python](https://www.python.org/)** — Desktop application backend
- **[PyWebView](https://pywebview.flowrutter.org/)** — Native desktop window integration
- **[Vite](https://vitejs.dev/)** — Frontend development and build tooling

## Project Goals

Spotless was built around three core principles:

- **Performance:** Reduce unnecessary resource consumption.
- **Simplicity:** Keep the interface focused and distraction-free.
- **Efficiency:** Minimize the time between launching the application and enjoying music.distraction-free.

Efficiency: Minimize the time between launching the application and enjoying music.
