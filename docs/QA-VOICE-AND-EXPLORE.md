# Voz lista y nuevas imágenes · 18 de noviembre de 2026

## Qué cambió

Ocho collages originales adicionales para hogar, comida, profesiones, lugares, viajes, naturaleza, compras y estudios. Se integran en Explorar, las ventanas de los temas y las listas de práctica. Los PNG finales viven en `public/design/topic-*.png`; los prompts exactos, rutas absolutas y archivos originales se registran en [explore-assets.json](explore-assets.json). Generados con la herramienta integrada image_gen. No se necesita el directorio de Codex para servirlos.

El modelo de reconocimiento se incluye con la aplicación y ahora se carga automáticamente después de mostrar la interfaz. Abrir una práctica de voz también inicia o reintenta la carga. Se eliminó la configuración manual «Preparar motor de voz» y «Preparar voz local». Hablar ofrece «Comenzar a hablar»; las lecciones ofrecen «Grabar pronunciación» y «Terminar grabación».

La carga automática no solicita permiso del micrófono. Ese permiso se pide al pulsar para grabar. Los estados de apertura, grabación, análisis y error impiden intentos simultáneos. Cerrar una práctica cancela también una petición de permiso pendiente: si el navegador entrega el flujo más tarde, sus pistas se detienen inmediatamente. La reproducción de la grabación queda disponible durante la práctica y se libera al salir.

«Lleva a Milo contigo» explica ahora que instalar la web significa añadirla a la pantalla de inicio. En Android aclara que Milo ya está instalado y que no hay paquetes de voz adicionales. En web, la primera visita necesita conexión para guardar archivos; abrir Hablar una vez con conexión deja preparada la voz para volver sin internet.

## Resultados

- Compilación de producción y TypeScript correctos.
- 18 pruebas de lógica y contenido aprobadas.
- 45 pruebas de uso en escritorio, móvil y pantalla estrecha aprobadas.
- 63 combinaciones de pantalla y ancho: sin desbordamientos, títulos recortados, imágenes rotas ni errores JavaScript.
- Reconocimiento local automático: `mother.wav` se reconoció como «mother», con resultado positivo.
- Otro término, `father.wav`, se reconoció como «father» y produjo una invitación a repetir al practicar «mother».
- La misma comprobación de «mother» funcionó sin conexión tras la primera carga.
- Micrófono Chromium con una fuente sintética conocida: reconoció «mother», generó reproducción y liberó las pistas al salir.
- Cero llamadas al micrófono durante la precarga; cancelación correcta al cerrar mientras el permiso estaba pendiente.
- Permiso denegado: mensaje comprensible y botón disponible para reintentar.
- APK actualizado compilado y probado en el emulador Android API 35: modelo cargado automáticamente, permiso y captura del micrófono, resultado al terminar, navegación y botón Atrás correctos. No se instala un paquete de reconocimiento adicional.

Comandos: `npm test`, `npx playwright test`, `node scripts/qa-speech.mjs`, `node scripts/qa-microphone.mjs`, `node scripts/qa-design.mjs`. El APK se compila mediante Capacitor y Gradle; el flujo nativo se comprueba con `node scripts/qa-android.mjs` en el emulador dedicado.

## Alcance de la comprobación oral

La app compara la transcripción del intento con la palabra de referencia. Permite escuchar el modelo, intentarlo y escucharse de nuevo. Reconocer una palabra no demuestra que todos sus sonidos estén bien pronunciados. No se ofrecen porcentajes ni un diagnóstico de fonemas; el consejo de articulación es una orientación fija sobre la palabra, no una detección del sonido concreto que falló.

Las comprobaciones anteriores usan audio sintético y un emulador. No sustituyen validar acentos, edades y micrófonos físicos con personas.
