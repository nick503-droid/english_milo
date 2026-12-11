# Milo English Club 0.3 · Voz e icono

La biblioteca de referencia usa ahora Kokoro-82M v1.0, voz inglesa estadounidense `af_heart`, en lugar de Microsoft Zira Desktop. Los audios se generan localmente al construir el proyecto y se incluyen como WAV mono PCM16 a 24 kHz. El dispositivo reproduce esos archivos; no necesita descargar un sintetizador, hacer peticiones a una API ni ejecutar Kokoro para escuchar la biblioteca.

Se conserva la velocidad y entonación de la voz neuronal: velocidad de síntesis 0.96, pequeñas pausas en los bordes y reducción de picos solo cuando es necesaria para evitar saturación. La referencia aislada «sister» usa 1.05 para una dicción más clara. «Más lento» reproduce a 0.78 y conserva el tono. Los textos propios del cuaderno siguen usando una voz inglesa local del dispositivo, cuya calidad depende de las voces instaladas.

El nuevo icono original es una burbuja azul con M blanca y un micrófono coral sobre fondo amarillo. Se aplica al favicon, los iconos de la web instalable, los iconos Android antiguos y el icono adaptativo. La etiqueta es **Milo English Club**, versión Android **0.3.0**, código **3**. El identificador `com.lumofamily.milo` se conserva para actualizar la aplicación existente y mantener sus datos.

## Fuentes y licencias

- [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M): modelo Apache-2.0; voz predefinida `af_heart`, sin clonación de una voz aportada por el usuario.
- [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx): herramienta MIT, versión 0.6.1.
- [Archivos oficiales ONNX](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1): `kokoro-v1.0.onnx` y `voices-v1.0.bin`.
- SHA-256 del modelo: `beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a`.
- SHA-256 de las voces: `bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d`.

Las licencias se incluyen en `public/legal`. El modelo de síntesis y las dependencias Python son herramientas de construcción y no se empaquetan dentro del APK. El reconocimiento del micrófono continúa usando el modelo Vosk local existente.

## Reconstruir los audios

Crear un entorno Python e instalar `docs/voice-build-requirements.txt`; descargar los dos archivos oficiales anteriores en `tmp/kokoro-model`. Después:

```powershell
node --import tsx scripts/export-audio.ts
./tmp/kokoro-env/Scripts/python.exe scripts/generate-natural-audio.py
./tmp/kokoro-env/Scripts/python.exe scripts/qa-natural-audio.py --promote
npm run android:sync
$env:JAVA_HOME='C:/Users/Nick/.jdks/jbr-21.0.11'
$env:ANDROID_HOME='C:/Users/Nick/AppData/Local/Android/Sdk'
./android/gradlew.bat -p android :app:assembleDebug
```

La generación se hace primero en `tmp/natural-audio`; la promoción verifica todos los archivos antes de reemplazar la biblioteca y conserva una copia anterior en `tmp/audio-zira-backup`. El informe de señales y hashes se guarda en `docs/natural-audio-qa.json`. Los metadatos de voz se incluyen en `public/audio/voice-manifest.json`. El icono es editable mediante `scripts/create-icons.py` y `public/favicon.svg`.

## Validación de esta entrega

- 761 WAV verificados: 24 kHz, mono, PCM16, señal finita, sin archivos silenciosos ni saturados. Duración conjunta: 1577.9 segundos; tamaño conjunto: 75,772,244 bytes.
- 18 pruebas de lógica y contenido y 45 pruebas de uso aprobadas.
- Las referencias nuevas «mother», «father», «sister», «brother» y «friend» fueron reconocidas como las palabras esperadas. Es una comprobación con audio sintético, sin medir precisión con hablantes reales.
- En navegador se comprobó reproducción real normal, lenta (0.78, conservando el tono) y sin conexión. Informe: `docs/voice-playback-qa.json`.
- El reconocimiento local funcionó sin conexión después de la primera carga y rechazó «father» al practicar «mother».
- Emulador Android API 35: audio nuevo reproducible, 24 kHz confirmados, velocidad lenta con tono conservado, permisos y captura de micrófono, botón Atrás y navegación correctos. Informe: `docs/android-qa.json`.
- Manifest del APK comprobado: etiqueta «Milo English Club», versión 0.3.0, código 3 e icono adaptativo propio.

APK de prueba: `releases/Milo-English-Club-0.3.0.apk`, 151,935,237 bytes (144.9 MiB). SHA-256: `6fdef1368c745524bf75c5e25564380ae967508b801a432ffe94edfbfdef3345`.

Muestra de la voz: `docs/milo-voice-preview.wav`. Vista del nuevo icono: `docs/milo-icon.png`.
