# Verificación de Milo 0.2 · 12 de noviembre de 2026

## Alcance

Actualización de organización y método de estudio. Se conserva la biblioteca abierta y se añaden Mi estudio, bases del idioma, agenda de repaso, escritura, cuaderno personal, consejos y fuentes. Los identificadores del contenido original y la clave de almacenamiento se mantienen.

## Comprobaciones de lógica

18 pruebas automatizadas: rachas, calendario, comparación de transcripciones, test orientativo, recompensas idempotentes, existencia de audios, sopa de letras, programación de tarjetas, olvido a diez minutos, crecimiento y límite de intervalos, compatibilidad con respaldos anteriores, distinción entre exposición y recuerdo, protección de repasos frente a juegos, repeticiones en el mismo día, vocabulario personal, duración y registros de estudio, contenido por tema/nivel e identificadores estables.

La compilación verifica TypeScript y genera la aplicación y el service worker.

## Navegador

Los 45 recorridos finalizaron correctamente: los 27 anteriores y seis nuevos flujos en tres tamaños (1440×1000, 390×844, 320×740), con zona horaria America/El_Salvador. Cubre selección y persistencia del plan, biblioteca por colecciones, respuesta oculta y fecha de repaso, comprensión, borradores, reflexión, consejos guardados, práctica personal declarada, reutilización y ajuste a pantallas estrechas.

Durante la primera ejecución se detectó un acceso secundario a Explorar oculto en móvil. Se corrigió el diseño para que también esté visible en esas pantallas y se volvió a ejecutar la batería.

Se revisaron capturas de Mi estudio, guía, cuaderno y modales. Las pruebas de desbordamiento horizontal acompañan a la revisión visual; no equivalen a una auditoría completa de accesibilidad.

## Voz y desconexión

Se mantiene Vosk en el dispositivo con el archivo comprimido english-small.bin. El cambio de nombre evita que AAPT lo descomprima y altere su ruta. Android no registra service worker y usa los recursos incluidos en el APK.

Las pruebas específicas de voz pasaron y comprobaron reconocimiento de un WAV de referencia, repetición tras recargar sin red y captura simulada por el micrófono de Chromium, con reproducción y limpieza al cerrar.

Los audios de biblioteca y lecturas están incluidos. El cuaderno personal usa una voz inglesa local del sistema cuando está disponible; no se garantiza que todos los dispositivos tengan una instalada.

La caché inicial web creció a unos 71 MB, más el modelo de unos 40 MB al preparar la voz. Se informa cuándo los recursos web están guardados. Si hay una actualización esperando, se ofrece un botón para aplicarla. Android incluye los recursos sin esa caché web.

## Android

Se genera APK 0.2.0, versionCode 2, compatible con la firma de desarrollo anterior. Se ejecutó una compilación limpia del módulo de aplicación para evitar residuos del primer empaquetado del modelo.

El recorrido de Android en el emulador dedicado Lumo_QA_API35 pasó y comprobó la nueva portada, biblioteca de 18 temas, motor local, permisos/captura y botón Atrás. Los resultados se guardan en android-qa.json. No se usan datos ni micrófonos de un teléfono físico.

## Límites que siguen presentes

- Las autoevaluaciones y prácticas personales no son pruebas objetivas de dominio.
- La escritura guarda un borrador y una reflexión; no hay corrección gramatical automática.
- La voz reconoce palabras; no puntúa fonemas ni equivale a ELSA.
- Los intervalos de repaso son heurísticos y no un algoritmo calibrado con usuarios de esta app.
- El marco de cuatro espacios es una adaptación parcial; no constituye un curso completo validado.
- Los niveles de contenido son editoriales; el test no certifica CEFR.
- Los audios sintéticos y el currículo necesitan revisión profesional antes de una publicación comercial.
- El APK está firmado para desarrollo y no se publicó en una tienda.

El documento METHOD.md detalla las fuentes y cómo se trató el PDF compartido.

## Artefacto final

APK SHA-256: `1B8CDFFD2B1F25C1088FF87F82335A430596562112A2CDEF20C99727EA022A6F`.

Se verificó adicionalmente que un borrador escrito aparece en Mi cuaderno → Mis textos y puede reabrirse conservando su contenido. No hubo errores de ejecución en ese recorrido. El paquete final contiene 761 WAV y un único archivo de modelo de voz.

Se abrió la nueva portada en el navegador integrado del usuario. Su racha y experiencia previas siguieron visibles tras la actualización.
