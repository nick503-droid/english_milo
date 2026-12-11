# Milo English Club 0.7 · Laboratorio de sonidos

1 de diciembre de 2026.

La sección **Sonidos** se abre desde el menú lateral, Mi estudio y Hablar. Conserva los cuatro espacios existentes y añade una biblioteca independiente de 25 talleres de libre acceso. Incluye 75 ejemplos de palabras, 50 frases y 25 lecturas originales de tres líneas, con apoyo en español y audios locales. No pretende cubrir todo el inventario fonético del inglés.

## Cómo se aprende

1. **Descubrir**: un nombre sencillo del sonido, tres indicaciones de articulación, una pista para evitar confusiones, tres palabras con letras marcadas y dos frases.
2. **Distinguir**: tres preguntas auditivas con palabras parecidas. Las dos opciones usan la misma voz, velocidad y frase de entrada («I say…»), para centrar la atención en la palabra final. La UI explica la entrada en español y bloquea las opciones hasta iniciar la escucha.
3. **Leer**: una historia breve con reproducción por línea, marcas opcionales, traducción opcional y una propuesta de escritura en el cuaderno. «Hoy practiqué esta lectura» es un registro personal, no una nota automática.
4. **Hablar**: práctica con el micrófono en palabras, frases o líneas de la lectura. Las frases son la primera opción por su contexto. El evaluador sigue analizando la expresión completa; el taller selecciona inicialmente el sonido que se está practicando para facilitar su revisión.

Las letras resaltadas se escribieron explícitamente en el contenido, en lugar de adivinar que una letra siempre corresponde al mismo sonido. Así se puede ver el TH en **these**, **weather** y **together**, la V en **van**, **seven** y **leave**, o el mismo sonido de vocal con distintas grafías. Las comparaciones usan azul para el sonido de hoy y coral para el que se contrasta; el taller de schwa aclara que sus dos palabras comparten la vocal suave.

## Corrección más clara

La devolución de pronunciación añade nombres breves a los símbolos, resalta el sonido del taller y presenta dos ejemplos distintos de la palabra actual. «Practicar este sonido» abre su guía incluso si el estudiante ya estaba en ese mismo taller. Los ejemplos de referencia y sus letras marcadas permiten entender el sonido sin depender únicamente del símbolo IPA.

Los fragmentos se extraen de la referencia alineada y mantienen algo de contexto alrededor del sonido; no se presentan como grabaciones de fonemas aislados. Las peticiones de fragmentos pendientes se cancelan al salir o empezar otro audio.

## Progreso y disponibilidad

Las rondas de escucha, respuestas comprobadas, lecturas marcadas y prácticas de voz se guardan localmente. Se reutiliza `milo.english.v1`; el perfil, rachas, gramática, notas y sesiones anteriores se conservan. Cada grupo de palabras, frases y lectura tiene una sesión de voz independiente. El vocabulario practicado entra en el repaso existente. Los premios de práctica se conceden una vez por actividad y día.

El botón Atrás de Android vuelve del taller a la biblioteca y luego a Mi estudio. El historial del navegador vuelve también a la biblioteca. La escucha y lectura no preparan el modelo pesado de pronunciación hasta entrar en Hablar. Los audios, referencias, imágenes y motor vienen en el APK; en la web se guardan al preparar los recursos con conexión.

## Fundamento pedagógico

Se tomó como referencia el uso de ejemplos variados, comparación de sonidos, reconocimiento auditivo y práctica en contexto descrito por [British Council: minimal pairs](https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/d-h/minimal-pair), [Sounds Right](https://learnenglish.britishcouncil.org/apps/learnenglish-sounds-right) y [actividades con el cuadro fonémico](https://www.teachingenglish.org.uk/professional-development/teachers/knowing-subject/core-pronunciation-activities-using-phonemic). Los textos y las actividades de Milo son originales; no se copian grabaciones ni lecturas de esas fuentes. No todas las comparaciones se presentan como pares mínimos: el schwa y la comparación entre presencia/ausencia de H tienen explicaciones propias.

El modelo y la referencia de voz son estadounidenses. Otros acentos son válidos. Los porcentajes conservan su carácter orientativo y no son una certificación ni una evaluación validada con niños o adultos. La clasificación de palabras aisladas muy breves continúa siendo menos estable que la de frases; se revisaron y ajustaron referencias, sin modificar los porcentajes para convertir una respuesta incorrecta en un acierto.

## Recursos y reconstrucción

La biblioteca de la versión anterior se conserva. Se añadieron los audios del contenido y 50 estímulos de comparación. Los metadatos de voces por pareja están en `docs/sounds-0.7/contrast-voices.json`; las referencias que se sintetizaron en contexto y se recortaron están en `context-word-clips.json`. Las voces y pesos siguen usando las licencias documentadas en Pronunciación 0.6. No se envían grabaciones a un servicio.

```powershell
npx tsx scripts/export-audio.ts
npx tsx scripts/export-pronunciation.ts
./tmp/kokoro-env/Scripts/python.exe scripts/generate-natural-audio.py --only-new
./tmp/kokoro-env/Scripts/python.exe scripts/build-sound-contrasts.py
./tmp/kokoro-env/Scripts/python.exe scripts/qa-natural-audio.py --promote
./tmp/kokoro-env/Scripts/python.exe scripts/build-pronunciation-references.py
npm test
npm run build
npx cap sync android
```

Los ajustes de voz son operaciones de construcción. Sus herramientas y modelos de síntesis no se ejecutan ni se descargan en el dispositivo del estudiante. La validación de esta entrega se documenta en `docs/sounds-0.7/QA.md`.
