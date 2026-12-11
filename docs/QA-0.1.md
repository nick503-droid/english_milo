# Verificación de la base · 12 de noviembre de 2026

## Web

- Compilación de producción y verificación TypeScript: correctas.
- 8 pruebas de lógica: correctas. Rachas con fechas locales y límites de calendario; recompensas sin duplicados; normalización estricta de transcripciones; recomendación de nivel con prerrequisitos; existencia de todos los audios; generación y selección de palabras en la sopa de letras.
- 27 recorridos Playwright: correctos. Tres tamaños (1440×1000, 390×844 y 320×740), zona horaria America/El_Salvador. Temas, búsqueda, favoritos, cambios de nivel, lección completa, persistencia, test, parejas, frases, sopa de letras, escucha, perfil y restauración de respaldo con confirmación.
- Capturas revisadas visualmente: PC y móvil; ilustraciones originales y mascota animada, sin desplazamiento horizontal.

## Voz y funcionamiento sin conexión

- Modelo Vosk inglés cargado realmente en WebAssembly en Chromium.
- Audio sintético local mother.wav: el motor devolvió «mother» y la interfaz mostró que la palabra se entendió.
- Tras instalar recursos con el service worker y recargar, se deshabilitó la conexión del contexto de navegador. La app volvió a cargar el motor y reconoció «mother» desde el mismo archivo sin red.
- Ruta de micrófono probada con dispositivo de captura simulado de Chromium alimentado por un WAV con voz y silencio: grabación, finalización, transcripción «mother», reproducción de la grabación y cierre de la sesión correctos.
- No se evalúan fonemas ni se generan notas de pronunciación. Estas comprobaciones no miden precisión con habla humana, acentos, ruido real o voces infantiles.

## Android

- APK de desarrollo compilado con JDK 21, SDK 36, Gradle 8.14.3. `assembleDebug` y la tarea de pruebas nativas finalizaron correctamente. La prueba nativa generada por Capacitor es una comprobación de plantilla y no mide el producto; la validación funcional de la interfaz se hace por separado.
- Instalación y apertura en el emulador dedicado Lumo_QA_API35 (Android API 35): correctas. La WebView presenta los 12 temas y no tiene desbordamiento horizontal. Captura en android.png.
- Permisos declarados de grabación y ajustes de audio. Los permisos se solicitan al iniciar una grabación.
- El modelo y los WAV se incluyen en los recursos del APK. No hace falta un servidor de voz.
- No se probó en un teléfono físico; la precisión con un micrófono real y las restricciones de dispositivos modestos siguen pendientes.
- El motor Vosk se preparó correctamente dentro de la WebView Android. Se concedió el permiso de micrófono, se inició y terminó una captura sin voz (respuesta honesta: no se pudo distinguir la palabra) y se verificó el botón Atrás nativo. Resultados en android-qa.json.

## Límites y siguiente fase

- El test es una muestra orientativa de vocabulario, gramática y escucha. No certifica nivel ni mide producción oral.
- El reconocimiento comprueba coincidencia de transcripción, no calidad fonética equivalente a ELSA.
- Audios de referencia sintéticos; queda pendiente revisión pedagógica, de contenido y de derechos antes de una distribución comercial.
- Higgsfield rechazó la generación por requerir Basic o superior. Los SVG entregados son originales y controlables en código.
- No hay cuentas, servidor de perfiles, sincronización entre PC y teléfono, chat abierto ni evaluación de conversación.
- PWA: hay que esperar a que se guarden los recursos y preparar una vez el motor antes de desconectar. Borrar almacenamiento o caché elimina esos recursos y puede eliminar el progreso; se ofrece respaldo.
- El APK usa firma de desarrollo. No se publicó en Google Play ni en alojamiento externo.

## Integridad de artefactos

- Modelo english-small.bin SHA-256: `4E92C15299D9922FF80E00E3548A6E84C860B4BC18548E96856404ED6E810DF0`.
- APK de esta entrega SHA-256: `093C20DE5A20CEEFF76CD79813535890FEF80D8B69E5A0649769AE60940F68A8`.

El archivo comprimido del modelo usa extensión .bin para evitar que AAPT lo descomprima y cambie su nombre dentro del APK. El service worker se registra solo en web; Android usa directamente los recursos del APK.
