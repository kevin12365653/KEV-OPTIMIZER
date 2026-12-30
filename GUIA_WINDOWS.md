# Guía rápida para usar KEV OPTIMIZER en tu PC con Windows

No necesitas saber programar. Todo el código real para Windows ya está listo dentro de este proyecto (`electron/main.cjs`).

## Paso 1: Instalar Node.js (solo una vez)
1. Entra a **https://nodejs.org**
2. Descarga la versión **LTS** (la recomendada).
3. Abre el instalador y pulsa **Siguiente → Siguiente → Instalar**.

## Paso 2: Exportar o descargar este proyecto
1. Descarga o sincroniza este proyecto a una carpeta en tu PC (por ejemplo en tu Escritorio: `KEV-OPTIMIZER`).

## Paso 3: Elegir cómo abrirlo
- **Para probarlo en tiempo real con tu PC:** haz doble clic en **`iniciar-windows.bat`**.
- **Para crear tu programa instalable `.exe`:** haz doble clic en **`construir-exe.bat`**. Cuando termine, se abrirá la carpeta **`release`** con tu archivo **`KEV OPTIMIZER.exe`**.

## ¿Qué funcionará de verdad en tu PC con Windows?
- **Rendimiento real:** uso real de CPU (%, GHz y núcleos), memoria RAM real (GB usados y totales), espacio real del disco C: y conteo real de procesos activos.
- **Limpiador real y seguro:** escanea y borra únicamente carpetas temporales seguras (`C:\Windows\Temp`, `%TEMP%`, cachés de Edge/Chrome/Brave, volcados de fallos y la Papelera). Nunca toca Documentos, Fotos, Descargas ni Escritorio.
- **Modos de energía reales:** cambia el plan de energía de Windows (`Equilibrado`, `Alto rendimiento`, `Ahorro de energía`) usando `powercfg`.
- **Ventana real:** minimizar, maximizar, arrastrar y cerrar funcionan como una app nativa de Windows.

> Nota: Para cambiar planes de energía del sistema o limpiar `C:\Windows\Temp` por completo, haz clic derecho en el `.exe` y elige **Ejecutar como administrador**.
