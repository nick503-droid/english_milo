# Validación de Milo 0.7.0

1 de diciembre de 2026. Laboratorio de sonidos.

## Aplicación y contenido

- 45 pruebas unitarias aprobadas, incluidas seis del contenido, marcado, referencias, sesiones y repaso de sonidos.
- 84 pruebas de interfaz aprobadas en escritorio y dos tamaños móviles. Las 12 del taller se repitieron después de los ajustes finales de contenido y enfoque del sonido.
- 308 vistas revisadas a 320, 390, 768 y 1440 px, sin desbordamiento horizontal ni textos de controles recortados. Detalle en [layout-qa.json](layout-qa.json).
- Compilación web y comprobación TypeScript correctas. Compilación Android y pruebas unitarias Gradle correctas.

## Audio y pronunciación

- Los 65 ejemplos de palabra únicos que ocupan los 75 espacios de la biblioteca pasaron la regresión del evaluador de producción con sus referencias sintéticas: puntuaciones de 90 a 100. Esto comprueba compatibilidad de los recursos, **no mide precisión con voces humanas**. Detalle en [engine-qa.json](engine-qa.json).
- Se verificó reproducción de palabra y fragmento alineado a velocidad 0,8; el resultado de voz de prueba recibió 100 %, enfocó TH y mostró dos ejemplos diferentes: weather y together. El enlace al mismo taller y Atrás del navegador funcionan. Detalle en [voice-qa.json](voice-qa.json).
- La regresión de captura verificó que no se pide micrófono durante la preparación, cancelar un permiso pendiente libera las pistas, se puede escuchar la grabación, cerrar detiene la captura y denegar el permiso permite reintentar. Se utilizó audio sintético como entrada del micrófono. Registro en [microphone-qa.txt](microphone-qa.txt).
- Los 25 contrastes usan voces y velocidades coincidentes dentro de cada pareja. Los cambios de referencia no alteran las fórmulas de puntuación.

## Android y entrega

- APK instalado como actualización en el emulador Lumo_QA_API35, conservando perfil y sesiones de gramática.
- Verificados audio incluido, respuestas guardadas, jerarquía del botón Atrás, resultado de voz y enlace de regreso a la guía. Detalle en [android-qa.json](android-qa.json).
- APK 0.7.0, código 7, compilación debug, 406.207.771 bytes. Incluye 1.684 WAV y el modelo local original. Se verificaron los archivos del manifiesto de audio y el SHA-256 del modelo dentro del APK.
- SHA-256 del APK: `f7fc409a3bf6a87bbdd3b6b597cace72bfebc58faacc824e31c15210877d0a33`.
- Inventario en [apk-content-qa.json](apk-content-qa.json). Las versiones anteriores se conservan en releases.

## Límites de la revisión

No se probó un teléfono físico ni se hizo un estudio con voces humanas, edades o acentos distintos. Los porcentajes son orientativos; la regresión sintética no demuestra una precisión equivalente a una evaluación profesional. La captura simulada comprueba el flujo de micrófono, no la acústica de un dispositivo real. Los recursos nuevos están incluidos en el APK; esta revisión no repitió la prueba completa de instalación y caché sin conexión de la PWA web.
