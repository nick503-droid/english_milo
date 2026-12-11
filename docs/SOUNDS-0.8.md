# Milo 0.8 · Más por descubrir en cada sonido

6 de diciembre de 2026.

Los 25 talleres conservan sus identificadores, explicaciones y ejemplos iniciales. Cada uno pasa a tener **12 palabras, 6 frases, una lectura de 9 líneas y 4 parejas de comparación**. Son 300 espacios de palabras, 150 frases, 225 líneas de lectura y 100 parejas. Los textos son originales, con traducción al español y marcas ortográficas escritas a mano. El inglés de referencia sigue siendo estadounidense.

## Distribución de las actividades

- **Descubrir** presenta el gesto articulatorio, doce ejemplos variados y seis frases. La comparación ya no aparece aquí. Cada palabra permite escuchar el ejemplo completo y su fragmento resaltado, con algo de contexto acústico alrededor del sonido.
- **Distinguir** reúne las cuatro parejas, una explicación propia de cada diferencia y una ronda de ocho preguntas. La ronda incluye ambas palabras de cada pareja en orden aleatorio; se conserva la respuesta comprobada al salir. No todas las parejas son pares mínimos: cuando cambia más de un sonido, la pista lo aclara. En schwa las dos opciones tienen vocal suave; se practica identificar la palabra completa sin atribuir sus diferencias a esa vocal.
- **Leer** amplía las historias a nueve líneas, con audio individual, ayudas de color y traducción opcionales, práctica registrada y propuesta de escritura en papel o en el cuaderno.
- **Hablar** ofrece doce palabras, seis frases o nueve líneas, con sesiones independientes. La primera opción sigue siendo la frase. La puntuación se refiere a la expresión completa y el sonido del taller queda seleccionado en la devolución.

Los **200 estímulos de comparación dicen únicamente una palabra**, sin «I say», instrucciones, tono previo ni frase introductoria. Cada pareja mantiene la misma voz y velocidad. Los identificadores terminan en `word-v2`, de modo que la interfaz nueva no reutiliza por error una grabación antigua de la caché. Los audios anteriores se conservan para compatibilidad.

## Una entrada para despertar curiosidad

La invitación en Mi estudio y Hablar plantea una pregunta concreta: «¿Un barco o una oveja? La pista está en tu oído». Dos tarjetas permiten escuchar ship y sheep antes de entrar a la biblioteca. Se conservan Syne en titulares, Space Grotesk en las palabras y DM Sans en los textos; azul `#2848e9`, amarillo `#fff78a`, base azul clara `#e9edff`, papel `#fffef7` y tinta `#1e2927`. La composición pone la pregunta a la izquierda y las dos palabras a la derecha; en móvil se apilan. Las tarjetas, el subrayado y el audio hacen de demostración, sin convertir la entrada en otro formulario ni añadir un nuevo requisito de estudio. El movimiento responde al toque y respeta la preferencia de movimiento reducido.

## Progreso conservado

Se reutilizan `milo.english.v1`, `sounds.studio.v1` y los identificadores originales de vocabulario. Los ejemplos se añaden al final de las listas para no cambiar qué palabra corresponde a un avance anterior.

Una ronda de la versión 0.7 sin terminar conserva su pregunta, selección, estado de escucha y respuestas; se agregan seis preguntas de las parejas nuevas. Por eso esa sesión concreta puede tener nueve preguntas. Una ronda anterior ya completada permanece completada, con su resultado original; «Otra ronda» inicia la versión ampliada de ocho preguntas. Las lecturas registradas, premios diarios, perfil, notas y gramática se conservan. El validador rechaza índices de pareja corruptos sin ejecutar datos guardados.

## Construcción de recursos

Se mantiene Kokoro como herramienta local de generación y el mismo modelo fonético de la versión 0.6. No se añade una API ni se envían grabaciones fuera del dispositivo. La búsqueda de voces de referencia comprueba objetivos del diccionario, pero no equivale a un estudio de precisión con personas.

La regresión del modelo detectó inconsistencias en algunas referencias breves. Se revisaron sus voces sin cambiar las fórmulas de evaluación. Para seis ejemplos nuevos se sintetizó la palabra en contexto y se recortó su audio alineado: **el archivo entregado contiene solo la palabra**, aunque los metadatos de procedencia conserven la frase utilizada para producirla. Los estímulos de Distinguir siguen siendo grabaciones de palabras sueltas con la misma voz dentro de cada pareja. El taller también explica que, cuando una palabra muy corta recibe una nota que no refleja lo escuchado, conviene probar una frase y volver con calma.

```powershell
npx tsx scripts/export-audio.ts
npx tsx scripts/export-pronunciation.ts
./tmp/kokoro-env/Scripts/python.exe scripts/generate-natural-audio.py --only-new
./tmp/kokoro-env/Scripts/python.exe scripts/build-sound-contrasts.py
./tmp/kokoro-env/Scripts/python.exe scripts/qa-natural-audio.py --promote
./tmp/kokoro-env/Scripts/python.exe scripts/build-pronunciation-references.py
npx tsx scripts/audit-sound-content.ts
npm test
npm run build
npx playwright test
npx cap sync android
```

La base pedagógica y sus fuentes siguen documentadas en [Sonidos 0.7](SOUNDS-0.7.md). Los cambios amplían ejemplos, escucha, reconocimiento, lectura y producción con significado. No se atribuye un beneficio medido a un número concreto de palabras ni se afirma que la puntuación sea una certificación. La validación de la entrega se registra en [QA 0.8](sounds-0.8/QA.md).
