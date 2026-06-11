@echo off
echo Starting Node.js Server...
start "Node Server" cmd /c "node server/server.js"

echo Starting DOSBox...
echo [autoexec] > build\dosbox.conf
echo @echo off >> build\dosbox.conf
echo mount c "%~dp0build" >> build\dosbox.conf
echo c: >> build\dosbox.conf
echo game.com >> build\dosbox.conf
"C:\Program Files (x86)\DOSBox-0.74-3\DOSBox.exe" -conf build\dosbox.conf

echo.
echo DOSBox closed. Stopping server...
taskkill /fi "windowtitle eq Node Server*" >nul 2>&1
