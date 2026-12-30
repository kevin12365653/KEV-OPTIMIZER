@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KEV OPTIMIZER - Iniciar en Windows

echo ================================================
echo   KEV OPTIMIZER - Modo Escritorio Windows
echo ================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] No se encontro Node.js instalado en tu PC.
  echo Descarga e instala la version LTS desde: https://nodejs.org
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Instalando dependencias del proyecto...
  call npm install --legacy-peer-deps
  if errorlevel 1 goto error
)

if not exist "node_modules\electron" (
  echo [2/3] Instalando motor de escritorio Electron...
  call npm install --save-dev --legacy-peer-deps electron
  if errorlevel 1 goto error
)

echo [3/3] Compilando interfaz e iniciando KEV OPTIMIZER...
call npm run build
if errorlevel 1 goto error

call npx electron electron/main.cjs
exit /b 0

:error
echo.
echo [ERROR] Ocurrio un problema durante la preparacion.
pause
exit /b 1
