ASCII 3D CHARACTER LAB — BUILD 06.26

CONTENIDO
- index.html: interfaz del visor.
- styles.css: tema oscuro y modo claro.
- app.js: render ASCII, movimiento, iluminación y exportación.
- assets/portrait.webp: imagen de referencia.

EJECUCIÓN
1. Descomprime la carpeta completa.
2. Abre la carpeta en Visual Studio Code.
3. Ejecuta index.html con Live Server.

CONTROLES
- Arrastrar: rotar. Rueda: zoom.
- AUTO ROTATE: giro automático.
- GLYPH FLOW: cambio dinámico de caracteres.
- ENERGY FX: acentos de energía de bajo costo (sin shadowBlur por carácter).
- LIGHT MODE: tema claro/oscuro.
- EXPORT PNG: guarda el fotograma actual en PNG (854 x 994).
- RECORD WEBM: inicia/detiene la grabación del canvas.

NOTAS
- WebM requiere un navegador moderno compatible con MediaRecorder y canvas.captureStream (Chrome, Edge o Brave actualizado).
- La exportación PNG guarda el fotograma actual; WebM graba la animación visible.
- El retrato sigue siendo una reconstrucción 2.5D estimada a partir de una fotografía frontal.
