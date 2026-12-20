#!/bin/bash
# Une las piezas en una sola página: versión para Artifact y versión independiente.
set -e
cd "$(dirname "$0")/src"
OUT=..
js() { printf "<script>\n(()=>{\n'use strict';\n"; cat 03-musica.js 04-audio.js 05-escena.js 06-app.js; [ -n "$1" ] && printf '%s\n' "$1"; printf "})();\n</script>\n"; }
{ cat 01-head.html 02-body.html; js; cat 07-restaurar.html; } > $OUT/serenata.html
RESET='<style>:root{color-scheme:dark;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>'
solo() { printf '<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="description" content="Una serenata bajo tu balcón, con dedicatoria y música hecha en el navegador.">\n%s\n' "$RESET"; cat 01-head.html; printf '</head>\n<body>\n'; cat 02-body.html; js "$1"; cat 07-restaurar.html; printf '</body>\n</html>\n'; }
solo > $OUT/serenata-digital.html
solo 'window.__t={Au,Fx,Esc,Pu,Ci,Cam,Geo,comenzar,terminar,arreglar,CANCIONES,estado,abrirForma,muestra,get t(){return Au.tiempo()},get arr(){return arr},get corriendo(){return corriendo}};' | sed 's/return {\n    empezar,parar,/&/' > $OUT/prueba.html
sed -i 's/    empezar,parar,$/    _cuerda:cuerda,_crear:crear,empezar,parar,/' $OUT/prueba.html
wc -c $OUT/serenata.html $OUT/serenata-digital.html $OUT/prueba.html
