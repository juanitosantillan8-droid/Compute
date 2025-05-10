#!/bin/bash

# Primero inicia el servidor backend
echo "Iniciando servidor backend..."
NODE_ENV=development tsx server/index.ts &
SERVER_PID=$!

# Espera a que el servidor esté listo
echo "Esperando a que el servidor esté listo..."
sleep 5

# Inicia Electron en modo desarrollo
echo "Iniciando Electron..."
NODE_ENV=development electron electron/main.js

# Limpieza
kill $SERVER_PID