# Comprobaciones de Sonidos 0.9

7 de diciembre de 2026.

- **50 pruebas unitarias aprobadas**, incluidas cobertura de contenido/audio, los 1.125 identificadores de práctica y migración de las rondas 0.7 y 0.8 a cuatro opciones sin perder respuestas.
- **21 pruebas de Sonidos aprobadas** en escritorio, móvil de 390 px y móvil de 320 px. Se comprobaron los 18 ejemplos, 12 frases, 15 líneas, banco ampliado, cuatro opciones, ronda de doce preguntas, reproducción obligatoria y recuperación de respuestas al recargar.
- La prueba con una ronda anterior ya terminada conserva el resultado y muestra una explicación; al iniciar otra ronda aparecen doce preguntas y cuatro opciones.
- Auditoría de referencias: los 450 ejemplos de palabra contienen el sonido del taller en sus objetivos del diccionario. Todos los textos de práctica tienen audio y referencia fonética.
- [Actualización automática](pwa-update-qa.json): la recarga se pospone mientras se escribe y conserva el perfil. También pasó la prueba del botón de actualización cuando el nuevo worker ya está activado.
- Verificación en la pestaña real del usuario en `http://127.0.0.1:4173/#sounds/th-voice`: 18 palabras, 12 frases, 15 líneas, banco de 24 palabras, panel morado ausente y botón de fragmentos ausente. El progreso visible se conservó.
- [308 vistas](layout-qa.json) verificadas a 320, 390, 768 y 1440 px, sin desbordamiento ni controles recortados. Capturas del [banco de palabras](listening-bank.png) y del [reto con cuatro opciones](listening-quiz.png).
- [Prueba sin conexión](offline-qa.json) aprobada: recarga, motor local preparado, audio de palabras y reproducción de la línea quince.
- [Prueba de voz](voice-qa.json) aprobada con un archivo sintético: 100 % para these, ejemplos de apoyo weather/together y enlace al taller. El botón de fragmentos ya no aparece en Descubrir.
- Compilación Android y pruebas Gradle correctas. [APK 0.9.0, código 9](apk-content-qa.json), de 486.984.174 bytes, con 2.711 WAV y 1.536 objetivos fonéticos. Se verificaron los audios y el modelo dentro del APK. SHA-256: `3f568533262422b08c622a95889db0117cbd985062e4793860d8a68b95b75646`.
- El APK de esta entrega no se sometió a una nueva prueba en emulador; la verificación de interfaz de esta entrega se realizó en navegador. No se afirma validación de un dispositivo físico.

La ejecución general de 93 pruebas se interrumpió al detenerse la vista previa local; no se cuenta como aprobada. Tras restablecer la vista previa se repitieron y aprobaron las 21 pruebas específicas de Sonidos. El proceso de vista previa se dejó independiente de la sesión de herramientas.

Las pruebas de voz usan archivos sintéticos. No se midió precisión de pronunciación con personas ni se probó esta entrega en un teléfono físico. Las notas siguen siendo orientativas.
