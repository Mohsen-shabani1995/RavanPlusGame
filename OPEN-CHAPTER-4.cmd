@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0prototypes\phase-01-foundation\START-GAME.ps1" -Chapter 4 -OpenBrowser
if errorlevel 1 pause
