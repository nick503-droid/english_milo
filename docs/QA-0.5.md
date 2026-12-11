# Validación de Milo 0.5.0

20 de noviembre de 2026. Compilación web de producción y APK de depuración Android, versión 0.5.0, código 5.

## Comprobaciones

| Comprobación | Resultado observado |
| --- | --- |
| TypeScript, Vite y service worker | Correctos; 1488 recursos precargados, aproximadamente 155 MiB |
| Pruebas unitarias | 31 aprobadas; incluye contenido, preguntas, seis formas básicas solicitadas, selección/orden, agenda, idempotencia y migración de respaldos |
| Suite completa Playwright | 72 aprobadas en 1440, 390 y 320 píxeles |
| Regresión posterior de gramática y guía | 12 aprobadas después de los últimos ajustes de interfaz y consejos |
| Páginas generales | 63 combinaciones: nueve páginas por siete anchos, de 320 a 1920; sin desbordamientos, títulos recortados, imágenes rotas ni errores detectados |
| Vistas específicas de gramática | 45: nueve etapas/vistas por cinco anchos, de 320 a 1440; sin incidencias detectadas |
| Construcción de preguntas | Toque en web y Android; arrastre real en Chromium de escritorio |
| Audio nuevo sin conexión | Lectura completa de Future Perfect Continuous reproducida con el navegador desconectado, 24 kHz, sin error |
| Micrófono de gramática | Archivo sintético conocido capturado mediante micrófono simulado; reconoce «she waters her plants every morning» y muestra margen de diez segundos |
| Regresión del micrófono general | mother reconocido, grabación reproducible, limpieza de pistas, cancelación con permiso pendiente y recuperación tras denegación |
| Biblioteca de voz | 1446 WAV, 24 kHz, 2679.47 segundos, 128677476 bytes; comprobación de formato, señal y hashes |
| Gradle | assembleDebug y testDebugUnitTest correctos; recompilación final correcta tras ampliar el margen de captura |
| Android API 35 | Instalación inicial, perfil/guía, cuatro espacios, doce formas, plan básico, lectura, seis ejercicios incluyendo audio y orden por toque, borrador, resultado y reanudación comprobados |
| Actualización del APK en el emulador | Se conservan perfil, edad, sesión de gramática y texto; práctica de frase con micrófono muestra diez segundos y devuelve información de captura |
| Recursos del APK | Todos los archivos de dist presentes; sin nombres duplicados. Los dos extras son los archivos Cordova del contenedor Capacitor. HTML, modelo y manifiesto de voz coinciden con dist |
| Perfil web existente | Actualizado visualmente a Base 0.5 y Gramática abierta; conserva los 205 XP, racha de tres días, nivel intermedio, tema y preferencias observados antes de actualizar |

La suite completa incluye los flujos anteriores de vocabulario, verbos, juegos, bienvenida y respaldo. Las pruebas nuevas comprueban que el plan personalizado resista cambios del nivel general, que las preguntas y la escritura se retomen tras recarga, y que el texto llegue a Mi cuaderno. Se conserva la protección contra cerrar al pulsar fuera de un diálogo.

## Evidencias y reproducción

- `docs/grammar-0.5/layout-qa.json`: 45 vistas, cero incidencias.
- `docs/design-qa/report.json`: 63 combinaciones, cero incidencias.
- `docs/grammar-0.5/offline-audio-qa.json`: reproducción desconectada.
- `docs/grammar-0.5/microphone-qa.json`: transcripción sintética de la frase y margen anunciado.
- `docs/android-qa.json`: recorrido Android completo.
- `docs/grammar-0.5/android-update-qa.json`: datos preservados y captura de frase en el APK final.
- `docs/natural-audio-qa.json`: señal y SHA256 de cada WAV.
- `docs/grammar-0.5/`: capturas de plan, estructura, actividad, orden, escucha, escritura, voz y resultado.

```powershell
npm test
npm run test:e2e
node scripts/qa-design.mjs
node scripts/qa-grammar.mjs
node scripts/qa-grammar-offline.mjs
node scripts/qa-microphone.mjs
```

La comprobación opcional `node scripts/qa-grammar.mjs --microphone` requiere el WAV sintético de prueba en `tmp/grammar-microphone.wav`. Android usa exclusivamente el emulador dedicado Lumo_QA_API35; el script de recorrido inicial borra solo los datos de la app en ese dispositivo de pruebas. El script de actualización conserva los datos.

## Entrega y límites

APK final: `releases/Milo-English-Club-0.5.0.apk`, 207790695 bytes, aproximadamente 198 MiB. El SHA256 verificado acompaña el archivo en `.apk.sha256`. Se conserva la identidad e icono propios y las entregas anteriores.

Las pruebas Android usan emulador, no un teléfono físico. La prueba positiva de voz usa audio sintético, no una muestra de personas de distintas edades o acentos. Vosk reconoce referencias y puede equivocarse; no evalúa fonemas. La ampliación de captura depende de la longitud de la referencia, con límites de ocho a veinte segundos y parada manual.

Las 72 actividades y doce preguntas de comprensión evalúan sus respuestas previstas. Los textos personales se guardan como borradores y no reciben corrección gramatical automática. Las recomendaciones por nivel y los intervalos son adaptaciones editoriales/heurísticas; no son un currículo certificado ni una validación experimental de la app completa.
