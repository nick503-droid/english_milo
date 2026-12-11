# Milo English Club · Inglés a tu ritmo · Base 0.9

Base funcional local para navegador de PC y Android. Temas de acceso libre, tres niveles, prueba orientativa, audios incluidos, evaluación fonética local sin API y juegos. Proyecto independiente de Daily_Planner; comparte la idea de familia visual de Lumo.

Identidad visual **Milo English Club**: azul, amarillo y coral, fotografía editorial y collage originales, textura de papel y distribución adaptable. Consulta [la documentación de diseño](docs/DESIGN-2026-11-18.md) para referencias, recursos y comprobaciones.

## Probar en PC

Para descargar el proyecto completo desde GitHub, instala Git LFS y clona con:

```powershell
git lfs install
git clone https://github.com/nick503-droid/english_milo.git
cd english_milo
git lfs pull
```

El modelo de pronunciación se guarda mediante Git LFS. Los APK, dependencias, cachés y compilaciones se generan localmente y no forman parte del historial Git; los metadatos de las entregas se conservan en `releases`.

Requiere Node.js 22.12 o superior. Desde esta carpeta:

```powershell
npm install
npm run dev
```

Abre la dirección que imprime Vite. Para probar instalación y funcionamiento sin conexión:

```powershell
npm run build
npm run preview
```

Abre http://127.0.0.1:4173, deja que el navegador guarde los recursos y recarga una vez. La voz se prepara automáticamente, sin instalar paquetes ni pulsar un botón de configuración. En Hablar, elige un tema, escucha la palabra y pulsa el micrófono. Se incluye un modelo fonético local de unos 241 MB; su primera preparación puede tardar, según el equipo. Se carga al abrir Hablar, sin pedir instalar paquetes adicionales. En la web, abre Hablar una vez con conexión para dejar la voz lista sin internet. HTTPS o localhost son necesarios para micrófono y service worker. No abras index.html mediante file://. La versión de desarrollo no registra el service worker.

## Qué incluye

- 18 temas abiertos y 324 entradas de vocabulario: 12 secciones para la vida y 6 de bases del idioma.
- Más de 2.200 audios WAV en inglés con voces neuronales Kokoro, generados localmente e incluidos en web y Android. Sonido a 24 kHz, sin llamadas a una API durante la reproducción. La opción lenta conserva el tono; las parejas de comparación mantienen la misma voz.
- Biblioteca de 211 verbos: 140 irregulares, 10 con variantes y 61 regulares. Significados, formas que se tocan o arrastran y frases originales para completar.
- Gramática con doce formas, selección y orden de un plan personal, recomendaciones por nivel, lecturas originales, 72 ejercicios y escritura propia. Cada unidad incluye audio, estructura afirmativa/negativa/interrogativa, contexto, explicación de respuestas y repaso por fechas.
- Bienvenida con nombre/apodo, edad opcional y nivel elegido o prueba orientativa. Guía flexible de cuatro actividades según edad, nivel y resultado.
- Práctica de voz: escuchar, velocidad lenta, grabar de 8 a 20 segundos según la longitud de la referencia, evaluación fonética Wav2Vec2 en el dispositivo, reproducción de la propia grabación y carga de archivos de hasta 20 segundos.
- Cuatro juegos funcionales por tema y nivel: parejas, ordenar frases con arrastre o clic, sopa de letras y comprensión auditiva.
- Test opcional de 12 preguntas de vocabulario, gramática y escucha. Resultado orientativo; no es un examen certificado y no evalúa producción oral.
- Racha por días locales, experiencia sin duplicar la misma recompensa en el mismo día, meta de palabras, repaso por fechas, favoritos y logros.
- Familia animada Milo, Lumo, Nia y Tavi; selector de compañero y opción de reducir animaciones.
- Progreso local, exportación y restauración de respaldo con confirmación. Android comparte el respaldo mediante el diálogo nativo.
- Web instalable, recursos precargados y motor local. No hay cuenta ni sincronización entre dispositivos.

## Organización de estudio

Mi estudio es un panel opcional: eliges tema, nivel y un tiempo orientativo de 5, 10 o 20 minutos. Los cuatro espacios son Comprender, Recordar, Verbos y Gramática. Todo el contenido sigue abierto desde Explorar.

Hay 54 actividades por tema y nivel: 18 escenas narrativas originales y 36 conjuntos de frases en contexto. Incluyen audio, apoyo en español, pregunta de comprensión, propuesta de escritura y ejemplo orientativo. La escritura se guarda localmente y puede consultarse desde Mi cuaderno → Mis textos.

El repaso muestra una palabra inglesa y cuatro significados en español. El usuario elige y comprueba; recibe una explicación y una nueva fecha de repaso. Mide reconocimiento de significado, no recuerdo libre. Las fechas se guardan y los fallos vuelven a los diez minutos. Se conservan los registros de la base anterior; los intervalos son una heurística, no una garantía de retención.

Los ejercicios guardan su avance al responder. Pulsar fuera del diálogo no lo cierra; al usar Cerrar y volver, se retoma la sesión. La bienvenida aparece en instalaciones nuevas; los perfiles anteriores mantienen su progreso y pueden abrirla desde Ajustes → Personalizar mi guía de estudio. Véase [la actualización de aprendizaje](docs/LEARNING-0.4.md).

Gramática permite estudiar cualquiera de las doce formas, modificar el orden del plan y guardar una selección independiente del nivel general. El inicio básico incluye Present Simple, Present Continuous, Past Simple, Future Simple, Present Perfect y Past Continuous. Hay recomendaciones para intermedio y avanzado. Las frases propias se guardan en Mi cuaderno → Mis textos; también se propone escribir en papel. La app explica respuestas de sus ejercicios, pero no corrige automáticamente el texto libre. Investigación y detalles en [Gramática 0.5](docs/GRAMMAR-0.5.md).

El cuaderno permite añadir expresiones propias con contexto e incluirlas en el repaso. Los consejos de Cómo aprender se pueden guardar y registrar como práctica personal; no hay verificación de tareas fuera de la app. Las fuentes y los límites están dentro de esa sección.

## Laboratorio de sonidos

La sección Sonidos está disponible desde Mi estudio, Hablar y el menú lateral. Contiene 25 talleres abiertos, cada uno con 18 palabras, 12 frases y una lectura de 15 líneas. La entrada permite escuchar ship y sheep para descubrir qué cambia. Descubrir reproduce únicamente palabras completas, sin botón de fragmentos ni panel morado de comparación. Distinguir muestra un banco amplio de palabras y rondas de doce preguntas con cuatro opciones. Cada audio dice solo la palabra. Hay letras resaltadas, explicaciones sencillas y grabación de palabras, frases o líneas de lectura. Las frases son la primera opción de práctica oral. Las respuestas y sesiones anteriores se conservan; la app identifica los resultados guardados de las rondas antiguas.

La corrección muestra nombres sencillos junto a los símbolos y dos palabras distintas de la actual. El enlace abre la guía del sonido; en el taller se selecciona automáticamente el sonido objetivo sin cambiar el porcentaje global de la expresión. La PWA comprueba actualizaciones y recarga cuando no hay una grabación ni una edición en curso. Consulta [Sonidos 0.9](docs/SOUNDS-0.9.md) y [sus comprobaciones](docs/sounds-0.9/QA.md).

## Pronunciación por sonidos

La versión 0.6 analiza el audio con Wav2Vec2 y ONNX Runtime Web, sin comparar una transcripción de palabras. Muestra coincidencia fonética estimada, detalle por sonido y palabra, fragmentos de referencia, consejos de articulación, mejor práctica y celebración al alcanzar 100 %. Los objetivos se obtienen de CMU Pronouncing Dictionary; una decodificación independiente detecta también sonidos adicionales. Silencio, audio demasiado débil y saturación solicitan otra toma sin inventar un porcentaje. No se envían grabaciones a un servidor.

Los porcentajes son una heurística de práctica, no una certificación ni una medida validada equivalente a ELSA. La precisión con voces infantiles, acentos hispanos y teléfonos físicos requiere un estudio con personas. Fuentes, método, licencias y reconstrucción en [Pronunciación 0.6](docs/PRONUNCIATION-0.6.md).

El modelo fonético de 241,205,427 bytes viene dentro del APK. En la web se guarda al abrir Hablar con conexión; el resto de recursos se precarga con la aplicación. Las grabaciones se mantienen temporalmente para escucharlas; solo se guardan porcentajes e intentos. El almacenamiento y la memoria dependen del navegador. Kokoro se usa para construir los WAV y no se incluye como sintetizador en el APK.

## Android

Requiere JDK 21 y Android SDK 36. Este equipo tiene JDK 21 en `C:/Users/Nick/.jdks/jbr-21.0.11`.

```powershell
npm run android:sync
$env:JAVA_HOME='C:/Users/Nick/.jdks/jbr-21.0.11'
$env:ANDROID_HOME='C:/Users/Nick/AppData/Local/Android/Sdk'
./android/gradlew.bat -p android :app:assembleDebug :app:testDebugUnitTest
```

El APK de desarrollo se genera en `android/app/build/outputs/apk/debug/app-debug.apk`. Las entregas se conservan en `releases`, con nombre e icono propios. Son compilaciones de prueba, no publicaciones en Google Play. El modelo fonético y los audios neuronales se incluyen en el APK. El usuario concede acceso al micrófono al iniciar una grabación.

## Validación

```powershell
npm test
npx playwright test
node scripts/qa-speech.mjs
```

Las pruebas de voz usan audio sintético conocido. No sustituyen una prueba de precisión de pronunciación con personas ni un teléfono físico. Consulta `docs/VOICE-0.3.md` para la nueva voz, el icono y su reconstrucción; `docs/QA-0.2.md` conserva la validación anterior, y `docs/METHOD.md` la investigación y las decisiones pedagógicas.

## Recursos y licencias

- Mascotas, icono e ilustraciones: SVG originales controlables en código. Higgsfield rechazó el intento con «Requires basic plan or higher»; no se recibió ninguna imagen del servicio.
- Evaluación local: modelo speech31/wav2vec2-large-english-TIMIT-phoneme_v3, Apache-2.0; ONNX Runtime Web 1.23.2, MIT; objetivos derivados de CMU Pronouncing Dictionary, licencia CMU BSD. Procedencia y hashes en `public/models/phoneme-model.json`; licencias en `public/legal`. Vosk ya no se distribuye en esta versión.
- Iconos Lucide: ISC. Fuentes DM Sans, Syne y Space Grotesk: SIL Open Font License, mediante Fontsource.
- Fotografía y collage de English Club: imágenes originales generadas con la herramienta integrada; recursos y briefs en `docs/DESIGN-2026-11-18.md`. La textura y los elementos gráficos son CSS/SVG propios.
- Ocho collages adicionales para Explorar: hogar, comida, profesiones, lugares, viajes, naturaleza, compras y estudios. Rutas y prompts exactos en `docs/explore-assets.json`.
- Voz neuronal de referencia: Kokoro-82M, licencia Apache-2.0. Herramienta de construcción `kokoro-onnx`, MIT. Fuentes, hashes y licencias en `docs/VOICE-0.3.md` y `public/legal`.
- Modelos de voz y audio sintético requieren revisión de derechos y condiciones antes de una distribución comercial. No se clonaron voces de personas.

## Pendientes de producto

Evaluación fonética validada, prueba con usuarios de distintas edades, revisión profesional del currículo, voces y contenido más extensos, opciones de acento, revisión de accesibilidad completa, firma de producción y publicación Android. Los niveles de contenido son editoriales y no una certificación CEFR.
