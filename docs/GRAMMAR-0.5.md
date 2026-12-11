# Gramática · Milo 0.5

Gramática vuelve a ocupar el cuarto espacio de Mi estudio, junto a Comprender, Recordar y Verbos. Conserva la identidad English Club y el progreso anterior. No bloquea contenido por nivel.

## Plan propio y recomendaciones

La selección inicial procede del nivel general hasta que la persona modifica o aplica una sugerencia. Después, el plan mantiene su selección y orden aunque se cambie de nivel. Se puede dejar vacío, estudiar contenido fuera del plan o reordenar los temas. Las sugerencias son editoriales y no certifican un nivel CEFR.

| Inicio básico solicitado | Intermedio sugerido | Avanzado sugerido |
| --- | --- | --- |
| Present Simple | Present Perfect | Past Perfect |
| Present Continuous | Past Continuous | Present Perfect Continuous |
| Past Simple | Present Perfect Continuous | Future Continuous |
| Future Simple | Past Perfect | Future Perfect |
| Present Perfect | Future Continuous | Past Perfect Continuous |
| Past Continuous | Future Perfect | Future Perfect Continuous |

El inicio básico presenta las seis formas solicitadas como una introducción gradual. Algunas, como Present Perfect, requieren más práctica; incluirlas no significa dominar todas sus funciones. Intermedio y avanzado retoman contrastes y añaden complejidad dentro de las doce formas. No sustituyen un currículo completo de gramática con artículos, modales, condicionales o voz pasiva.

## Cada unidad

1. **Descubre:** propósito comunicativo, estructuras afirmativa/negativa/interrogativa, excepciones importantes, pistas de contexto y tres ejemplos con el patrón resaltado. Audio por ejemplo y lectura original de cuatro líneas con audio completo, por línea, velocidad lenta y apoyo en español. Una pregunta comprueba el sentido.
2. **Practica:** cuatro preguntas con explicación, una pregunta que se construye por toque o arrastre y una actividad de escucha y significado. Se puede usar apoyo textual en lugar de audio. Hay seis ejercicios por unidad: 72 en total, además de doce preguntas de comprensión. El resultado cuenta respuestas correctas, no una certificación ni una evaluación aislada de escucha.
3. **Hazlo tuyo:** tres propuestas para una afirmación, una negación y una pregunta personal. Borrador persistente, opción de registrar escritura en papel y lista de reflexión. Referencia oral y práctica opcional con el micrófono local existente. Las referencias usan sujetos y vocabulario cotidianos para reducir problemas con nombres propios del reconocedor.
4. **Siguiente paso:** resultado, confirmación del borrador o práctica en papel, fecha de repaso y acceso al plan o cuaderno. Un mismo identificador de sesión no duplica premios ni cambia dos veces el intervalo. Editar un texto terminado conserva el resultado anterior.

Hay 36 ejemplos, doce lecturas de cuatro líneas, 72 actividades estructuradas, doce preguntas de comprensión y 36 propuestas de escritura. Los textos y ejemplos son originales. La biblioteca añade 143 WAV distintos y pasa a 1446 archivos: aproximadamente 44.7 minutos, 24 kHz y 128.7 MB decimales. La voz se genera localmente durante la construcción y se incluye en la web y el APK.

Las etiquetas de la captura se usan en su sentido didáctico habitual. Se aclara que combinan tiempo y aspecto y que las construcciones futuras con will no son la única forma de expresar futuro.

## Investigación y adaptación

La secuencia combina explicación, comprensión, práctica con información de corrección, producción personal y regreso espaciado. Es una adaptación de producto; ninguna fuente valida como conjunto este módulo, sus recomendaciones por nivel ni sus intervalos exactos.

- [Norris y Ortega (2000), Effectiveness of L2 Instruction](https://onlinelibrary.wiley.com/doi/abs/10.1111/0023-8333.00136): su metaanálisis encontró beneficios de enseñanza enfocada y explícita para las estructuras estudiadas, con límites según las medidas de resultado y generalización. Aplicación: explicación breve, ejemplos y comprobación con explicación.
- [Kim y Webb (2022), The Effects of Spaced Practice on Second Language Learning](https://onlinelibrary.wiley.com/doi/abs/10.1111/lang.12479): síntesis de 48 experimentos, 3411 participantes; la distribución temporal favorece el aprendizaje, con variación por condiciones. Aplicación: volver en otras sesiones. El scheduler de Milo es heurístico: menos de 75 % de respuestas correctas vuelve a diez minutos; otras sesiones reciben intervalos en días.
- [Nation (2007), The Four Strands](https://www.victoria.ac.nz/__data/assets/pdf_file/0019/1626121/2007-Four-strands.pdf): marco para equilibrar comprensión, producción, estudio enfocado y fluidez. Aplicación parcial: escenas comprensibles, atención al patrón y frases propias. No se afirma que Milo cumpla por completo el equilibrio de cuatro componentes del marco.

Se añaden la referencia sobre enseñanza explícita y el consejo «Una estructura, tres frases que hablan de ti» a Cómo aprender. Escribir en un cuaderno, leer en voz alta y cambiar detalles se presentan como actividades prácticas, no como una receta experimental validada de exactamente tres frases.

Referencias gramaticales primarias contrastadas:

- [British Council: Present simple](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-simple).
- [British Council: Present continuous](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-continuous).
- [British Council: Present perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-perfect).
- [British Council: Perfect aspect](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/perfect-aspect).
- [British Council: Future continuous and future perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/future-continuous-future-perfect).
- [Cambridge: Future perfect continuous](https://dictionary.cambridge.org/grammar/british-grammar/future-perfect-continuous).

## Datos y continuidad

Se conserva `milo.english.v1`. El campo grammar añade selección, orden, personalización, agenda y recuentos de práctica. Las sesiones por unidad conservan preguntas, opciones, palabras ordenadas, respuestas, etapa y reflexión. Cerrar explícitamente o recargar permite retomarlas; pulsar fuera sigue sin cerrar el diálogo.

Los textos se guardan en `notes['grammar:'+id]` y aparecen en Mi cuaderno → Mis textos. Se incluyen en el respaldo junto al plan y las sesiones. Los respaldos de versiones anteriores reciben los campos nuevos sin perder progreso. Las grabaciones no se persisten ni se envían a un servidor.

La práctica oral conserva los límites de Vosk: comprueba si se reconoce una referencia. No evalúa fonemas ni corrige la gramática de un texto libre. La captura dispone de 8 a 20 segundos según la longitud de la frase, con parada manual; una palabra conserva los ocho segundos anteriores. Las listas de reflexión y la escritura en papel son declaraciones de la persona.

## Archivos principales y validación

Contenido y preguntas: `src/lib/grammar.ts`. Plan y agenda: `src/lib/grammar-progress.ts`. Interfaz: `src/components/GrammarLab.vue` y `src/grammar.css`. Pruebas: `tests/grammar.test.ts`, `tests/e2e/grammar.spec.ts`, `scripts/qa-grammar.mjs` y `scripts/qa-android.mjs`.

Los informes de distribución y capturas están en `docs/grammar-0.5`. Los resultados y la entrega Android se recogen en `docs/QA-0.5.md`.
