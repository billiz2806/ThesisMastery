# Validación de la Fase 2

## Funciones implementadas

- Dashboard con título del estudio, mapa, ocho módulos y cifras calculadas sobre 26 fichas.
- Menú lateral contraíble, navegación móvil, rutas enlazables por hash y enlaces a los espacios de entrenamiento.
- Búsqueda de fichas, módulos, objetivos y referencias con normalización de tildes y mayúsculas.
- Tres niveles de exploración inicial, referencias por ficha y componentes reutilizables.
- Temas claro y oscuro, marcas de estudio y dominio, última ficha y progreso local.
- Manifest e icono como base de preparación para PWA.

## Pruebas ejecutadas

| Prueba | Resultado |
| --- | --- |
| Sintaxis de los módulos JavaScript | Los tres archivos pasaron node --check |
| Fidelidad del inventario | SHA-256 idéntico entre el inventario aprobado y data/inventario.json |
| Dashboard y navegación | Edge de escritorio cargó los ocho módulos y los contadores 26, 0, 0 y 26 con almacenamiento inicial |
| Menú lateral | La vista de escritorio contrajo y expandió el menú. La vista móvil abrió y cerró el menú al navegar |
| Búsqueda y teclado | Ctrl+K abrió la búsqueda. «calculo de sus» encontró la ficha con tildes. Una flecha cambió de nivel |
| Componentes | Se abrieron el acordeón académico y la tarjeta de evidencia. El mapa mostró ocho enlaces |
| Persistencia | Una recarga conservó el modo oscuro y la ficha dominada. El progreso reflejó 26, 1, 1 y 25 |
| Diseño adaptable | Se comprobó la ausencia de desbordamiento horizontal en inicio y módulo en 320, 390 y 768 px. Capturas revisadas en escritorio y móvil |
| Entrenamiento | La ruta del simulador mostró su estado pendiente |
| Errores de ejecución | La sesión de prueba en Edge no registró excepciones de JavaScript |

## Pendientes y límites

La Fase 3 ampliará los ocho módulos en profundidad. Los espacios de tarjetas de estudio, simulador, examen, banco, glosario, repaso, guion y favoritos tienen rutas identificadas como pendientes. Quedan para fases posteriores la repetición espaciada, el historial, las notas y la importación/exportación de progreso. El manifest y el icono preparan la PWA. El service worker, la instalación y el modo sin conexión todavía requieren implementación y pruebas.

La revisión adaptable se hizo mediante tamaños de ventana en Edge. Quedan por probar dispositivos físicos, otros navegadores y tecnologías de asistencia. El progreso se guarda por navegador y origen.

## Revisión visual de las fichas

En Edge se abrieron las 26 rutas de ficha, se verificó la cantidad de tarjetas esperada y se cotejó el texto expandido con el inventario original. Se revisaron capturas de Hipótesis bilateral a 768 px en modo oscuro y 360 px en modo claro. Se repitieron las pruebas de navegación, temas, búsqueda y persistencia de progreso.

## Revisión de la vista de lectura

En Edge se verificaron las 26 vistas, los apartados ampliados y la coincidencia del texto de inventario en cada acordeón. Se revisó la ficha de Design Thinking en tema claro y oscuro y se repitieron las pruebas de navegación, búsqueda, persistencia y diseño adaptable.

## Validación de la Fase 3

| Prueba | Resultado |
| --- | --- |
| Sintaxis de JavaScript | Pasó node --check en los módulos |
| Integridad académica | 8 archivos de módulo, 26 fichas relacionadas, 28 recursos didácticos, 70 conceptos, 22 datos, 46 referencias y 34 preguntas con identificadores únicos |
| Fidelidad del inventario | SHA-256 idéntico al archivo original de Fase 1 |
| Navegación | Se abrieron los ocho módulos y las 26 fichas. Se siguió OE4 hasta los resultados y de allí a la hipótesis |
| Recursos | Se comprobaron los gráficos SUS, la fórmula agrupada, los paneles de evidencia y los enlaces contextuales |
| Defensa | El filtro mostró las preguntas expertas, se desplegó una respuesta y se siguió su evidencia a una ficha |
| Funciones acumulativas | Pasaron búsqueda sin tildes, cambio de tema y persistencia tras recargar una ficha dominada |
| Responsive y legibilidad | Edge a 1440 px y en tamaños 320, 390 y 768 px. Tablas de resultados comprobadas en lectura vertical por atributo en 320 y 390 px |
| Errores de ejecución | Sin excepciones de JavaScript durante la prueba final |

Las comprobaciones corresponden a Edge y tamaños simulados. El inventario conserva los resultados oficiales y las limitaciones del informe. El historial de simulaciones, el examen, las tarjetas con repetición espaciada y la preparación offline se mantienen en las fases posteriores.

## Validación de la Fase 4

| Prueba | Resultado |
| --- | --- |
| Integridad del contenido | Inventario inicial idéntico. Datos de entrenamiento con 30 preguntas de 9 tipos, 70 términos y 13 láminas extraídas del Word. Sus vínculos apuntan a fichas existentes |
| Tarjetas | Se aplicó filtro por módulo, se ocultó y reveló la respuesta, se marcaron favoritos y se comprobó el intervalo de 4320 minutos para Bien |
| Jurado | Se filtró por inconsistencias, se comprobó el temporizador, se registró un borrador, una marca de dificultad y una autoevaluación por criterio |
| Examen | Se comprobó un error, el reintento de incorrectas y la corrección en cada uno de los nueve formatos |
| Cálculos | Se verificaron extremos y validación de SUS, proporciones, consistencia interna de un caso hipotético y t, p, IC y d aproximados frente al informe. En navegador se ejecutaron SUS y contraste |
| Banco, glosario y búsqueda | Se convirtió un dato en tarjeta y se comprobó búsqueda sin tilde y filtrado de conceptos |
| Repaso y guion | Se abrió la modalidad de 15 minutos, se cotejó en navegador el texto de la lámina 4, se cambió de modo y se guardó un ensayo |
| Progreso y respaldo | Se guardaron notas, estado e intervalos. Se exportó, se rechazó un archivo incompatible, se canceló y ejecutó un reinicio y se restauró el respaldo |
| Responsive | Edge a 1440 px y 320, 390 y 768 px. Se revisó la navegación móvil, el guion y el laboratorio sin desbordamiento de página. Se comprobó tema oscuro |
| Continuidad | Se accedió a Resultados y estadística y su gráfico académico al finalizar. La sesión de prueba no registró excepciones JavaScript |

## Límites de esta fase

- El jurado califica únicamente por los criterios seleccionados por el usuario. El borrador es texto local y no se puntúa semánticamente.
- Se registran sesiones terminadas, revisiones calificadas y ensayos guardados. Las sesiones abiertas se conservan en la pestaña mientras se navega y pueden perderse al recargar.
- En el laboratorio se distinguen datos del informe, aproximaciones con agregados y ejercicios hipotéticos. Shapiro-Wilk se consulta como resultado oficial. No se reconstruyeron microdatos para reproducirlo ni para volver a obtener el alfa propio.
- La verificación se realizó en Edge y en anchos simulados. La instalación PWA, el servicio de caché, las pruebas de otros navegadores y dispositivos físicos se reservan para la revisión posterior.
