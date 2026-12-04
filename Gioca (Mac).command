#!/bin/bash
cd "$(dirname "$0")"
if [ ! -f lib/three.min.js ]; then
  mkdir -p lib
  curl -L -s -o lib/three.min.js https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js || rm -f lib/three.min.js
fi
open "Polvere di Luna.html"
