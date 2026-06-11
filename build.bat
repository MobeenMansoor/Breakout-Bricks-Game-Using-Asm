@echo off
echo Building Breakout Backend...

if not exist build mkdir build

:: Assemble the game
"C:\Users\User\AppData\Local\bin\NASM\nasm.exe" -f bin src\game.asm -o build\GAME.COM

if %errorlevel% neq 0 (
    echo.
    echo BUILD FAILED. Please check the assembly errors above.
    exit /b %errorlevel%
)

echo.
echo Build Successful! GAME.COM generated in build\ directory.
