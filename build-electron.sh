#!/bin/bash

echo "Construyendo la aplicación Electron..."

# Construir la aplicación web
echo "Construyendo la aplicación web..."
npx vite build

# Construir el servidor
echo "Construyendo el servidor..."
npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist

# Construir la aplicación Electron
echo "Construyendo la aplicación Electron..."
npx electron-builder --config electron-builder.json

echo "Construcción completada. Los archivos se encuentran en la carpeta 'releases'."