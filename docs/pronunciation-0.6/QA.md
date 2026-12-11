# Validación de la entrega 0.6.0

23 de noviembre de 2026. Todas las comprobaciones de pronunciación usaron audio sintético o captura de un dispositivo virtual; no se ha medido precisión con hablantes reales.

- 39 pruebas de lógica, contenido, migración y evaluación acústica aprobadas. Cubren 100 % con fonemas realmente coincidentes, fonemas sustituidos, sonidos adicionales, silencio, saturación, remuestreo, conservación de mejor práctica y referencias locales.
- 72 pruebas de uso aprobadas en escritorio, móvil de 390 px y pantalla pequeña de 320 px: gramática, verbos, repaso, lectura, juegos, bienvenida, restauración y sesiones guardadas.
- Ocho vistas de resultados revisadas entre 320 y 1440 px, sin desbordamiento horizontal ni texto recortado. Reproducción real del fragmento a 0.8 con tono conservado y parada automática comprobada. Informe: `layout-qa.json`.
- Frase de gramática: resultado 95 %, seis botones de palabra y selección de los seis sonidos de «morning», también a 320 px. Informe: `phrase-ui-qa.json`.
- 23 referencias analizadas con el motor de producción: once palabras y las doce frases de gramática alcanzaron el objetivo de práctica. Resultados observados 90–100 %. No son una tasa de exactitud. Informe: `reference-engine-qa.json`.
- Catorce casos de regresión: cuatro voces Kokoro distintas pronunciando «mother» obtuvieron 100 %. «Hey mother» obtuvo 66 %, «mother mother» 55 %, «father» 60 %, «mutter» 83 % con cobertura insuficiente; ninguno recibió un acierto. Silencio, volumen demasiado bajo, saturación y ruido no recibieron porcentaje. Una repetición larga pasó por las ventanas de memoria y fue rechazada como respuesta de una sola palabra. Una modificación artificial de velocidad/tono fue rechazada (34 %), lo que también muestra límites del modelo. Informe: `fixtures-qa.json`.
- Captura real de la API de micrófono con fuente sintética: resultado 100 %, parada automática tras pausa, grabación reproducible, liberación de pistas al cerrar, cancelación de un permiso pendiente y recuperación después de permiso denegado. `scripts/qa-microphone.mjs`.
- Evaluación web sin conexión después de preparar los recursos: «mother» 100 %; la palabra diferente «father» fue rechazada. `scripts/qa-speech.mjs`.
- Se reprodujo la carrera de actualización donde el nuevo service worker ya está activo y el botón Actualizar no encuentra uno esperando. Ahora el botón recarga la versión activa. `scripts/qa-pwa-update.mjs`.
- Android API 35, AVD dedicado Lumo_QA_API35: actualización sin borrar datos, conservación de perfil/gramática/textos, preparación local en 7.324 s en esta ejecución, «mother» 100 %, «father» 60 %, captura y reproducción del micrófono virtual. El silencio solicitó otra toma. No se probó un teléfono físico. Informe: `android-qa.json`.
- Los 1448 WAV se verificaron a 24 kHz, mono, PCM16, sin señal inválida ni saturación; duración conjunta 2685.69 s. Se refinaron 101 referencias aisladas con voces adicionales, conservando los audios anteriores en `tmp`.
- APK inspeccionado: versión 0.6.0, código 6, identificador `com.lumofamily.milo`, nombre e icono propios. Incluye los 1448 WAV, modelo, motor y licencias. No contiene el reconocedor Vosk anterior. El hash del modelo extraído directamente del APK coincide con el modelo comprobado. Informe: `apk-content-qa.json`.
- En la pestaña existente de la aplicación se mantuvieron 205 XP y las preferencias de estudio al actualizar. No se añadieron intentos sintéticos a ese perfil.

APK de prueba: `releases/Milo-English-Club-0.6.0.apk`, 390,588,360 bytes. SHA-256: `b43f6a0aa7f41495fc2f728c3addc9120d45117722b811a5e61f255d7513f03e`.

El porcentaje mide un objetivo acústico aproximado de la práctica. El sistema necesita validación con niños, adultos, acentos hispanos, diferentes ritmos y teléfonos físicos antes de presentar sus resultados como precisión comparable con una evaluación profesional.
