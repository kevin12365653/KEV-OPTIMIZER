@echo off
chcp 65001 >nul
cd /d "%~dp0"
set CSC_IDENTITY_AUTO_DISCOVERY=false
title KEV OPTIMIZER - Crear programa .EXE

echo ================================================
echo   KEV OPTIMIZER - Generador de .EXE para Windows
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

if not exist "electron\icon.ico" (
  echo [ERROR] Falta el archivo electron\icon.ico en esta carpeta.
  echo Asegurate de descargar la carpeta electron completa.
  pause
  exit /b 1
)

echo [1/4] Instalando dependencias base...
call npm install --legacy-peer-deps
if errorlevel 1 goto error

echo [2/4] Instalando Electron y Electron Builder (solo la primera vez)...
call npm install --save-dev --legacy-peer-deps electron electron-builder
if errorlevel 1 goto error

echo [3/4] Compilando la aplicacion...
if exist "release" rmdir /s /q "release"
call npm run build
if errorlevel 1 goto error

echo [4/4] Generando KEV OPTIMIZER.exe con tu icono oficial...
call npx electron-builder --win --config electron-builder.json
if errorlevel 1 goto error

echo Refrescando cache de iconos de Windows...
ie4uinit.exe -ClearIconCache >nul 2>nul
ie4uinit.exe -show >nul 2>nul

echo.
echo ================================================
echo   LISTO! Tu archivo KEV OPTIMIZER.exe esta en:
echo   release\
echo.
echo   IMPORTANTE: Si Windows sigue mostrando el icono viejo,
echo   copia KEV OPTIMIZER.exe a otra carpeta o cambiale el
echo   nombre (por ejemplo KEV_OPTIMIZER_v2.exe) para saltar
echo   la cache de iconos del Explorador de Windows.
echo ================================================
explorer release
pause
exit /b 0

:error
echo.
echo [ERROR] No se pudo completar la compilacion.
echo Copia y pega el error que aparece arriba si necesitas ayuda.
pause
exit /b 1
