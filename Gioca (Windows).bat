@echo off
cd /d "%~dp0"
if not exist "lib\three.min.js" (
  if not exist lib mkdir lib
  curl -L -s -o "lib\three.min.js" "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
)
start "" "Polvere di Luna.html"
