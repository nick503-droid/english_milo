# Validación de Milo 0.4.0

19 de noviembre de 2026. Web de producción servida en localhost y Android de prueba, código de versión 4.

## Resultados

| Comprobación | Resultado |
| --- | --- |
| TypeScript y compilación Vite/PWA | Correctos; 1345 recursos precargados, aproximadamente 135 MiB |
| Pruebas unitarias | 25 aprobadas |
| Flujos principales Playwright | 57 aprobados en escritorio 1440, móvil 390 y móvil 320 |
| Pruebas adicionales de verbos | 6 aprobadas: biblioteca, pasado de read con audio real, significados y contexto con reanudación |
| Revisión de distribución | 63 combinaciones: nueve páginas y siete anchos, de 320 a 1920; sin desbordamientos, títulos recortados, imágenes rotas ni errores JavaScript detectados |
| Calendario semanal | Celdas dentro de su panel a 320, 390, 600, 820 y 1440 |
| Voz normal, lenta y sin conexión | Reproducción correcta; lenta a 0.78 conservando tono |
| Vosk con archivo sintético | mother aceptado; father rechazado al esperar mother; mother también aceptado sin conexión |
| Captura de micrófono simulado | Transcripción mother y reproducción; cerrar durante permiso pendiente libera las pistas; denegación recuperable |
| WAV incluidos | 1303 a 24 kHz; informe de duración, energía, pico y SHA256 por archivo |
| Gradle Android | assembleDebug y testDebugUnitTest correctos |
| Android API 35, AVD Lumo_QA_API35 | Instalación, bienvenida, tres espacios, formas de verbos por toque, reanudación, cuatro opciones de significado, 18 temas, audio normal/lento, motor local, permiso/captura y Atrás comprobados |
| Perfil web existente | Actualizado visualmente a Base 0.4; mantiene 165 XP, racha de dos días y preferencias; no se borraron datos ni se exigió nueva bienvenida |

Los test de continuidad comprueban tanto cierre explícito como recarga. Pulsar fuera del diálogo no lo cierra. Se comprobaron el repaso ya corregido, una lectura, un juego parcialmente resuelto, verbos y una prueba de nivel interrumpida. La prueba de bienvenida produce guía desde nivel propio o desde las doce respuestas, manteniendo abiertos todos los temas.

## Evidencias

- `design-qa/report.json`: 63 combinaciones y lista vacía de incidencias.
- `learning-0.4/`: capturas de bienvenida, guía, estudio, verbos y calendario.
- `android-qa.json`, `android-study.png`, `learning-0.4/android-verbs.png`: resultados de Android.
- `natural-audio-qa.json`: validación de la biblioteca completa.
- `voice-playback-qa.json`: reproducción normal, lenta y sin conexión.
- `scripts/qa-speech.mjs`, `scripts/qa-microphone.mjs`, `scripts/qa-audio-playback.mjs`: verificaciones reproducibles de voz.

## Entrega

APK de desarrollo firmado con clave de depuración: `releases/Milo-English-Club-0.4.0.apk`, 184110647 bytes, aproximadamente 176 MiB. La versión anterior se conserva.

SHA256: `e67a1cc4b35efd925164806f76dfaf0167f5a58ef5b967e69e1217777f3706e2`.

## Límites

La prueba Android usa un emulador; no sustituye una prueba en teléfono físico. La captura nativa sin voz produce correctamente un mensaje de que no se distinguió la palabra. Las transcripciones positivas se verificaron con audio sintético conocido. No se ha medido la tasa de error con voces infantiles, distintos acentos o micrófonos reales. Los umbrales de claridad y confianza son heurísticos y no demuestran precisión fonética.

La prueba de nivel es breve y orientativa. La selección múltiple comprueba reconocimiento, no producción o recuerdo libre. Los ejemplos de contexto cubren 33 verbos; todos los 211 tienen significado, formas y audio. No se afirma un currículo certificado ni eficacia validada de la app completa.
