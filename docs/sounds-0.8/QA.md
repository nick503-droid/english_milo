# Validación de Milo 0.8.0

6 de diciembre de 2026.

## Contenido y sesiones

- 49 pruebas unitarias aprobadas. Incluyen los 25 talleres ampliados, 675 identificadores independientes de práctica, audios de una palabra, objetivos fonéticos, rondas equilibradas y migración de sesiones anteriores.
- 90 pruebas de interfaz aprobadas en escritorio, móvil de 390 px y móvil de 320 px. Verifican también las funciones anteriores de vocabulario, verbos, gramática, bienvenida y progreso.
- Después de revisar las referencias breves, se repitieron las 49 pruebas unitarias y las 18 comprobaciones de Sonidos en los tres tamaños; todas aprobaron.
- Los 300 espacios de palabras contienen el sonido objetivo en la referencia correspondiente. Se sustituyó el ejemplo ambiguo de la segunda vocal de rabbit en la I relajada por picture; rabbit permanece en los otros talleres donde se resalta otro sonido. Auditoría: `npx tsx scripts/audit-sound-content.ts`.
- Las rondas nuevas cubren las dos opciones de las cuatro parejas. Las respuestas comprobadas sobreviven a la recarga. Las sesiones de la versión 0.7 se amplían conservando sus respuestas; las ya terminadas mantienen su resultado.

## Diseño

- [308 vistas](layout-qa.json) revisadas a 320, 390, 768 y 1440 px, sin desbordamiento horizontal ni controles recortados.
- [Cuatro tamaños de la invitación](invitation-layout.json) revisados. Se inspeccionaron visualmente las capturas de escritorio y de 320 px.
- La comparación está únicamente en Distinguir; Descubrir contiene doce tarjetas de palabras y seis frases. Leer contiene nueve líneas y Hablar permite elegir las tres listas ampliadas.
- Capturas: [invitación](invitation-1440.png), [Distinguir](listening-desktop.png), [palabras](word-library.png) y [Android](android-unit.png).

## Recursos, audio y voz

- Biblioteca gestionada: 2.270 WAV, 24 kHz, mono PCM16. Comprobados formato, señal, duración y existencia de los recursos del manifiesto. Los WAV antiguos que no utiliza la interfaz nueva se conservan.
- [100 parejas](contrast-voices.json) con la misma voz y velocidad dentro de cada pareja. Sus 200 archivos son grabaciones de una sola palabra, sin introducción. Usan nombres nuevos terminados en `word-v2` para evitar reutilizar los estímulos anteriores.
- [Prueba de voz y fragmentos](voice-qa.json): reproducción de palabra, fragmento alineado a velocidad 0,8, 100 % en la entrada sintética these, ejemplos distintos weather/together y enlace al taller. No se modificó la fórmula de puntuación.
- La regresión inicial evaluó las 239 palabras distintas que ocupan los 300 espacios. Se revisaron las grabaciones de las 68 que quedaron por debajo del criterio del motor: 36 recibieron una voz de referencia con mejor ajuste al diccionario y seis un recorte de una grabación en contexto. Los recortes entregados contienen solo la palabra y están documentados en [context-word-clips.json](context-word-clips.json); no se utilizan frases introductorias en Distinguir. La comprobación sintética revela límites del modelo, no una tasa de precisión con personas.
- [Resultado final de referencias](engine-qa.json): todas las entradas produjeron un resultado valorable; 211 de 239 superaron el criterio del motor, frente a 171 antes del ajuste. Se repitieron las 68 entradas señaladas y se conservaron los resultados de las 171 referencias sin cambios. Las 28 que siguen por debajo del criterio muestran que una referencia sintética clara no garantiza una valoración estable de una palabra aislada. No se alteraron las notas ni el umbral para hacerlas aprobar. La interfaz recomienda probar una frase cuando la nota de una palabra corta no refleja lo escuchado. Estos recuentos **no son una medida de precisión con personas**.
- [Prueba sin conexión](offline-qa.json): recarga de la PWA, preparación del motor desde caché, reproducción de una palabra nueva, contraste sin frase introductoria y novena línea de la lectura.

## Android y APK

- Compilación web y TypeScript correctos. Gradle `assembleDebug` y `testDebugUnitTest` correctos.
- [Actualización en Lumo_QA_API35](android-qa.json) instalada sin borrar datos. Perfil, gramática y notas conservados; audio incluido, doce palabras por taller, reproducción de contraste `word-v2`, botón Atrás y respuesta guardada verificados. La entrada sintética de voz recibió 100 % y mostró los ejemplos de apoyo.
- APK 0.8.0, código 8, compilación debug: 452.584.645 bytes. Incluye 2.325 WAV, 1.149 objetivos de referencia y el mismo modelo fonético local. Se comprobó dentro del ZIP cada audio del manifiesto y de las referencias, además del SHA-256 del modelo.
- SHA-256 del APK: `e6b1d0c4eab116e29601e979ed411ff4c5d35eafe9ceca58245aaa91b4514d08`.
- Inventario: [apk-content-qa.json](apk-content-qa.json). Las entregas anteriores permanecen en releases.

La primera ejecución de Gradle necesitó configurar las variables del SDK Android en la sesión de construcción. La prueba de la PWA necesitó esperar a que terminara la activación y el control del service worker; ambas comprobaciones finalizaron correctamente después de ajustar esas condiciones de prueba.

## Alcance

La voz se comprobó con archivos sintéticos y un emulador. No se evaluó la precisión con personas ni se probó un teléfono físico. Los porcentajes siguen siendo estimaciones de práctica, especialmente variables con palabras muy breves, ruido y acentos distintos. Las comprobaciones de diccionario y regresión no demuestran una precisión equivalente a un evaluador profesional.
