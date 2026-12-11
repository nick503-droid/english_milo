# Sonidos 0.9 · Expansión visible y actualización

7 de diciembre de 2026.

Los 25 talleres contienen ahora **18 palabras, 12 frases y una lectura de 15 líneas**. Son 450 ejemplos de palabras, 300 frases y 375 líneas, con audio local y práctica de voz. Se añadieron los ejemplos al final de cada lista para conservar los identificadores anteriores y sus sesiones.

Se eliminó el botón **Parte resaltada** de Descubrir y se retiró por completo el panel morado de comparación. Las letras azules siguen ayudando a reconocer el sonido dentro de cada palabra, pero la reproducción de la tarjeta dice únicamente la palabra completa.

**Distinguir** presenta un banco visible de al menos 18 palabras por taller, con significado en español y audio. En TH con voz hay 24 palabras. El reto selecciona 12 palabras diferentes del banco y ofrece cuatro opciones por pregunta. Las opciones y las respuestas comprobadas se guardan para que recargar no cambie la pregunta. Las grabaciones dicen solo la palabra; no se usan introducciones como «I say».

Las rondas antiguas se convierten conservando las opciones elegidas y el resultado. Una ronda sin terminar recibe preguntas nuevas hasta llegar a doce. Una ronda terminada conserva su resultado original; la interfaz aclara que pertenece a la ronda anterior y que «Otra ronda» inicia el reto ampliado.

## Versión que se abre en el navegador

Se comprobó que la pestaña real estaba mostrando el contenido anterior guardado mientras la vista previa local no estaba disponible. Después de volver a servir el proyecto y aplicar la actualización mediante la propia interfaz, se verificaron en la misma dirección las 18 palabras, 12 frases, 15 líneas y el banco ampliado, conservando el progreso visible.

La PWA comprueba actualizaciones al recuperar conexión o foco y periódicamente cuando está visible. Al activarse una versión nueva, espera a que no haya una grabación, reproducción o edición de texto antes de recargar. El botón Actualizar ahora sigue disponible. La actualización no borra localStorage ni el progreso. La vista previa de este equipo se inició como proceso oculto independiente, limitada a 127.0.0.1:4173.

Los audios y el modelo fonético siguen incluidos. No se cambió la fórmula de pronunciación: sus notas son orientativas. Las limitaciones y la procedencia del motor se mantienen documentadas en Pronunciación 0.6 y Sonidos 0.8.

Comprobaciones de la entrega: [QA 0.9](sounds-0.9/QA.md).
