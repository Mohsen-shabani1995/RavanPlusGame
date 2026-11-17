# Chapter-four opening recovery — 2026-11-17

Reported symptom: the review URL did not open after the previous turn. The earlier hidden Vite process was absent and port 5174 refused connections. Its log had startup output and no crash report; the precise cause of termination was not established.

A detached development restart listened but did not answer HTTP requests within 6–8 seconds; its log reported locked disposable browser-profile files. The review launcher now serves the existing checked build with Vite preview, without development file watching. Windows WMI creates a hidden worker independent of the invoking shell. No scheduled startup, service installation, production deployment, or game-save migration was added.

`OPEN-CHAPTER-4.cmd` at the repository root starts the preview if needed, waits for the built page, then opens the fresh chapter-four review URL in the default browser. Normal `START-GAME.ps1` still defaults to the game root; `-Chapter 4` selects the review. `npm run dev` remains available for development. Source edits need the existing build command before appearing in this preview.

Verification:

- Cold start through Windows PowerShell completed successfully; the launching process exited.
- A later independent invocation received HTTP 200 and reused the same listener (PID 4584 at test time).
- Isolated headless Chrome rendered the built chapter-four opening with fictional prior history and navigated its first button to Dr Shabani; no runtime exceptions were reported.
- Screenshots were inspected; the title, text, image and first action were visible. See `opening-result.json` and the two screenshots.

This verifies local startup and opening navigation, not every chapter-four branch. Previous R234 gameplay evidence remains applicable because content and game code did not change. Restart the launcher after reboot; there is deliberately no automatic boot task. Existing player saves were not read, exported or reset.
