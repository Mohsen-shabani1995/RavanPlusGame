@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0prototypes\phase-01-foundation\START-GAME.ps1" -OpenBrowser
if errorlevel 1 pause
