@echo off
cd /d "%~dp0"
chcp 65001 >nul
node --env-file=.env scripts/testar-gemini.mjs
pause
