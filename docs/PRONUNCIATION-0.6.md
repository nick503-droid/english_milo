# Milo English Club 0.6 · Entrenador de pronunciación

La práctica oral deja de comparar una transcripción de palabras. Un modelo Wav2Vec2 especializado en fonemas ingleses analiza el audio local y devuelve probabilidades por fotograma. Se alinean con sonidos esperados obtenidos del diccionario CMU, y se contrastan con una decodificación fonética independiente que no impone la palabra mostrada. Así, una hipótesis de texto como «hey mother» ya no participa en la evaluación. Si el audio contiene sonidos adicionales reales, se muestran y reducen el resultado.

## Qué ve el estudiante

- Porcentaje global de **coincidencia fonética estimada**, resultado por palabra en frases, selección de la palabra que quieres practicar y tarjetas por sonido.
- Fragmentos de la referencia para practicar un sonido en contexto, indicaciones generales en español y reproducción de la grabación propia.
- Un 100 % celebra que todos los sonidos alcanzaron el objetivo acústico del ejercicio y no se detectaron sonidos adicionales. No se concede un 100 solo por reconocer la palabra.
- Mejor práctica y mejora respecto del intento anterior, guardadas por expresión. Repetir una práctica no multiplica los XP del mismo día.
- Pausa automática tras una palabra, control manual en frases y límite de 8–20 segundos. La captura usa AudioWorklet, con alternativa para navegadores anteriores.
- Silencio, señal demasiado débil o saturación: solicitud de otra toma, sin porcentaje inventado ni pérdida de progreso.

Los porcentajes no son probabilidades calibradas de inteligibilidad humana ni notas equivalentes a ELSA. Se usan una razón de posteriores del sonido objetivo frente al competidor (tipo GOP), confianza acústica, correspondencia con la secuencia independiente y penalización por sonidos adicionales. Son una heurística de práctica, con umbral de objetivo 85 % y cobertura mínima 85 %. Un acento válido puede diferir del modelo estadounidense. La referencia de TIMIT agrupa algunos contrastes vocálicos, y no permite diagnosticar posiciones de lengua ni evaluar todos los matices de un acento, la entonación o el ritmo. Las etiquetas visibles conservan los símbolos de diccionario (por ejemplo, /ʌ/ en mother); algunas clases acústicas internas agrupan vocales que la notación de diccionario distingue. Los consejos de articulación son orientaciones generales.

## Modelo y licencias

- Modelo [speech31/wav2vec2-large-english-TIMIT-phoneme_v3](https://huggingface.co/speech31/wav2vec2-large-english-TIMIT-phoneme_v3), Apache-2.0, revisión `863ed9daecf6934033db56ad4b678cbc0844c15f`. La ficha del autor describe entrenamiento/evaluación TIMIT; esos resultados no validan estos porcentajes con estudiantes.
- Exportación local ONNX, pesos MatMul de 4 bits, ONNX Runtime 1.23.2. Pesos transformados a partir de esa revisión; procedencia y hashes en `public/models/phoneme-model.json`.
- Ejecución mediante [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/deploy.html), MIT. Un trabajador separado mantiene la interfaz disponible; las frases largas usan ventanas con contexto solapado para limitar memoria.
- Fonemas esperados calculados al construir la app con [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict), paquete cmudict 1.1.3 (licencia CMU BSD), y eSpeak como alternativa para entradas ausentes. No se distribuye ni ejecuta eSpeak en el dispositivo. Entre pronunciaciones de diccionario válidas se elige la que corresponde a la referencia; se admiten variantes locales de una posición y algunas realizaciones estadounidenses como el flap. No se derivan los objetivos de la grabación del alumno ni se copian como correctos errores de decodificación de la referencia.
- Voz Kokoro incluida como WAV. Se ajustaron 101 referencias aisladas con voces adicionales de Kokoro tras comprobar su secuencia de sonidos; los cambios de voz están documentados en `pronunciation-voice-overrides.json`.

Se investigaron también [engclaw](https://github.com/pikann/engclaw), [OpenPronounce](https://github.com/OpenPronounce/OpenPronounce) y [speech-proficiency-scoring](https://github.com/jobarber/speech-proficiency-scoring). No se incorpora código de esos proyectos. OpenPronounce actual tiene [licencia AGPL y opción comercial](https://openpronounce.github.io/docs/licensing.html); no se tomó su evaluador para alterar las condiciones del proyecto. El modelo multilingüe `facebook/wav2vec2-lv-60-espeak-cv-ft` se probó y se descartó para esta integración tras errores con palabras aisladas. Vosk deja de formar parte del paquete actual.

## Privacidad, disponibilidad y almacenamiento

El audio no se envía a un servidor. Se conserva temporalmente en memoria para escucharlo y se libera al cerrar/cambiar la práctica. Solo se guardan mejor porcentaje, último porcentaje y número de intentos; no grabaciones. Se mantiene la clave de progreso `milo.english.v1`, el identificador Android y las sesiones anteriores.

El APK incluye pesos, motor y audios. En la web la primera preparación requiere conexión para guardar el modelo (~230 MiB), además de audios, imágenes y motor. La preparación ocurre al abrir Hablar o una práctica oral, sin descargar ejecutables externos ni pedir al alumno instalar un reconocedor. La voz incluida no requiere una cuenta ni API. Las expresiones personales sin referencia fonética incluida solicitan otra expresión de la biblioteca, sin inventar puntuaciones. La memoria y el tiempo dependen del equipo.

## Reconstrucción

```powershell
npm install
./tmp/kokoro-env/Scripts/python.exe scripts/fetch-english-phone-model.py
./tmp/kokoro-env/Scripts/python.exe scripts/export-english-phone-model.py
./tmp/kokoro-env/Scripts/python.exe scripts/quantize-english-phone-model.py
npx tsx scripts/export-pronunciation.ts
Copy-Item tmp/english-phone-model/model_q4.onnx public/models/phoneme-en.bin
./tmp/kokoro-env/Scripts/python.exe scripts/build-pronunciation-references.py
npm run build
npx cap sync android
```

Los archivos intermedios de entrenamiento/exportación permanecen en `tmp`, no se incluyen en el APK. Las comprobaciones sintéticas no sustituyen una validación con hablantes hispanos, niños, varios acentos y teléfonos físicos. Véase el informe de pruebas de esta versión para resultados y límites observados.
