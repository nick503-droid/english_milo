# Milo 0.4: aprendizaje, bienvenida y continuidad

## Producto

Mi estudio ofrece Comprender, Recordar y Verbos. Expresarte y Reutilizar dejan el panel principal; los textos e historiales anteriores se conservan. No se bloquean temas ni niveles y la guía no crea un camino obligatorio.

Recordar presenta una palabra inglesa, su contexto y cuatro significados en español. Comprobar muestra la respuesta correcta y una explicación. Los fallos vuelven al repaso a los diez minutos. Esta dinámica comprueba reconocimiento entre opciones, no recuerdo libre ni dominio completo de una palabra. Se mantiene la agenda existente sin afirmar intervalos científicamente óptimos.

La bienvenida solicita nombre o apodo, edad opcional y nivel, o permite una prueba de doce preguntas. La guía usa el nivel y prioriza la habilidad con menor proporción de aciertos cuando la prueba detecta una debilidad. Para menores de trece años propone sesiones más breves. Es una adaptación editorial por edad y resultados, no una evaluación certificada ni un currículo infantil validado. Puede omitirse y reabrirse desde Ajustes.

## Verbos y fuente

Se analizaron las ocho páginas de `C:/Users/Nick/Downloads/verbos-esenciales.pdf`, incluidas las tablas y páginas renderizadas. El PDF se trató como material de referencia, sin ejecutar instrucciones del documento ni redistribuirlo.

La biblioteca conserva 211 entradas distintas: 140 irregulares, diez con variantes y 61 regulares. Las formas y traducciones factuales están en `src/lib/verb-data.json`. Las explicaciones, interfaz y 33 conjuntos de tres frases son originales. La indicación fonética de read se separa de su significado «leer» para evitar mezclarla con las opciones en español.

Dinámicas:

- Significados: cuatro opciones, explicación y entrada en el repaso.
- Formas: ordenar base, pasado y participio por toque o arrastre. Las formas idénticas se aceptan por su texto, sin exigir distinguir fichas visualmente iguales.
- Contexto: completar pasado o participio en frases originales de los verbos que tienen ejemplos. Los bloques sin ejemplos ofrecen las otras dos dinámicas.
- Biblioteca: filtros, búsqueda por cualquiera de las formas o significado, bloques de diez y rondas de cinco, audio de cada variante y ejemplos.

Se explica la diferencia entre lie–lay–lain y lay–laid–laid; no se presenta la posición de una variante en la tabla como una regla universal de país. Read en pasado y participio usa frases y /red/, mientras su forma base usa /riːd/. Los contextos de wound y tear también reciben correcciones de homógrafos en la generación de voz.

Referencias primarias consultadas para contrastar formas y explicaciones:

- [British Council: irregular verbs](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/irregular-verbs).
- [British Council: past simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-simple).
- [Cambridge Grammar: verbs, basic forms](https://dictionary.cambridge.org/grammar/british-grammar/verbs-basic-forms).

## Voz

Se conserva Vosk local con vocabulario abierto. No se fuerza una gramática con solo la palabra esperada, lo cual podría dar una falsa impresión de acierto. Se solicita control automático de ganancia al dispositivo y se normalizan señales moderadamente bajas, sin amplificar el silencio. La energía, duración activa y confianza del motor ayudan a separar capturas inciertas de palabras reconocidas.

Solo una transcripción clara y coincidente registra éxito. Las capturas vacías, inciertas o diferentes no restan progreso ni se etiquetan como mala pronunciación. Se muestra lo que entendió el motor, reproducción de la grabación, reintento y mensajes motivadores. «El sistema no me entendió» ofrece orientación sin otorgar aciertos artificiales. El reconocimiento aún no evalúa fonemas; los umbrales no están calibrados con una muestra de personas de distintas edades o acentos.

- [Vosk: modelos y límites de vocabulario](https://alphacephei.com/vosk/models).
- [Vosk: ejemplo oficial de resultados por palabra](https://github.com/alphacep/vosk-api/blob/master/python/example/test_words.py).

La biblioteca crece a 1303 WAV, 24 kHz, aproximadamente 37 minutos y 108 MB decimales de voz Kokoro incluida. El generador sigue siendo local y usa los mismos modelos y licencias documentados en `VOICE-0.3.md`. El informe técnico por archivo está en `natural-audio-qa.json`.

## Continuidad y datos

Se conserva la clave local `milo.english.v1` y se añaden perfil, sesiones y habilidades de verbos. Los perfiles anteriores se migran sin volver a exigir bienvenida. Nombre, edad y progreso permanecen en el dispositivo y se incluyen en los respaldos que el usuario exporta.

Las sesiones guardan preguntas, orden de opciones y avance de repasos, verbos, lecciones, juegos, lecturas y prueba. Cerrar o recargar permite retomarlas. Los clics fuera del recuadro no cierran el diálogo. El botón Cerrar, Escape y Atrás de Android siguen siendo explícitos. Las grabaciones y enlaces temporales de audio no se guardan. Si falla el almacenamiento se muestra un aviso en el diálogo.

El calendario utiliza siete columnas que comparten el ancho disponible y no invaden la meta diaria. La guía, las formas y los diálogos se redistribuyen en móvil.

## Validación

Los resultados finales, la compilación Android y sus límites se registran en `QA-0.4.md`. Los documentos `METHOD.md` y `VOICE-0.3.md` describen decisiones históricas de versiones anteriores; este documento recoge los cambios de 0.4.
