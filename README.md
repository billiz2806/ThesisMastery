# Thesis Mastery · Versión 1.0.0

Plataforma de estudio para preparar y defender la investigación de Celendín. Combina consulta de fuentes, práctica de respuestas y seguimiento personal. Requiere un navegador actual y un servidor HTTP estático. El proyecto no requiere compilación, dependencias de frontend ni servicios externos.

## Ejecutar

Desde esta carpeta, iniciar un servidor con Python 3.

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Abrir http://127.0.0.1:8765/ en el navegador. En Windows, si `python` no está en PATH, probar `py -m http.server 8765 --bind 127.0.0.1`. En macOS o Linux puede usarse `python3`. Detener el servidor con Ctrl+C. La opción `file://` suele impedir la carga del inventario JSON.

## Arquitectura

| Ruta | Responsabilidad |
| --- | --- |
| index.html | Estructura semántica, navegación, diálogo de búsqueda y carga ESM |
| assets/css/main.css | Diseño responsive, componentes y temas a partir de variables CSS |
| assets/js/app.js | Router basado en hash, vistas, búsqueda y eventos |
| assets/js/ui.js | Componentes reutilizables y escape de texto |
| assets/js/storage.js | Estado versionado, interpretación de progreso y almacenamiento local |
| data/inventario.json | Copia íntegra del inventario aprobado en Fase 1 |
| data/interface.json | Metadatos visuales de módulos y rutas de fases posteriores |
| data/schema.json | Contrato JSON del inventario |
| data/progreso.schema.json | Contrato JSON del estado local |
| assets/icons/icon.svg y manifest.json | Identidad e instalación PWA |
| VALIDACION.md | Estado de implementación, pruebas y límites |

Cada módulo tiene un ID numérico estable y cada ficha un identificador como `R04`. El campo `modulo` relaciona las fichas con sus módulos. Las fuentes de cada ficha se muestran junto al contenido. La búsqueda enlaza fichas, objetivos, módulos y referencias; elimina diferencias de mayúsculas y tildes.

## Sistema visual

Fondo neutro, navegación azul oscuro, violeta para acciones y ocho colores de módulo definidos en `data/interface.json`. La evidencia se identifica con etiqueta textual y color. Los componentes incluyen tarjetas, estadísticas, barras, mapa, secuencia enlazada, jerarquía, ficha técnica, tabla, pestañas, acordeones, fórmula y diálogo de búsqueda. La ficha inicial expone sus tres niveles de aprendizaje. Los niveles usan el inventario y la extensión académica de la Fase 3, con explicaciones, evidencia y preguntas de defensa.

## Progreso y PWA

La clave `thesis-mastery:v1` guarda tema, menú, última ficha y marcas por ID. Estudiada y dominada son estados distintos; la cifra de estudiadas incluye las dominadas. Cuando el navegador impide persistir, el estado se mantiene en memoria durante esa sesión. Los datos de progreso quedan asociados al origen y al perfil del navegador.

La versión 1.0.0 usa un service worker y Cache Storage para el contenido. JavaScript, CSS y datos necesarios se descargan desde el origen del sitio. No hay cuenta, telemetría ni sincronización del progreso.


## Actualización visual de fichas

La vista rápida de las 26 fichas usa bloques editoriales de `data/fichas-visuales.json`, vinculados por el ID del inventario. El componente `assets/js/quick-cards.js` presenta las ideas clave; el acordeón de cada ficha conserva el texto original. El mismo sistema funciona con los dos temas y apila las tarjetas en pantallas estrechas.

## Vista de lectura

La vista rápida organiza las ideas principales como secciones con separadores y el color del módulo. «Consultar texto completo» añade explicaciones específicas de `data/fichas-ampliadas.json` y conserva el texto del inventario debajo.

## Fase 3

Esta versión incorpora las clases de los ocho módulos y conserva las 26 fichas y su progreso de la Fase 2. Las fichas mantienen la lectura en filas de la vista rápida. **Comprensión** explica el tema y abre fichas relacionadas. **Defensa académica** ofrece una pregunta, respuesta desplegable, repregunta y fuente.

- `data/modulo-01.json` a `data/modulo-08.json`: paneles de estudio, conceptos, datos indispensables, explicaciones, preguntas y relaciones.
- `data/academia.schema.json`: esquema de la extensión académica. Los archivos del inventario y del progreso mantienen su estructura.
- `data/defensa-academica.json`: preguntas adicionales para casos críticos. El banco académico se abre en el módulo Defensa ante el jurado.
- `assets/js/academic.js`: vistas de las clases, matrices navegables, gráficos, preguntas y fuentes.
- `COBERTURA_FASE_3.md`: trazabilidad, incidencias y límites de los datos.

Dentro de **Resultados y estadística**, cada bloque de evidencia conserva su localizador del informe. Los cálculos con medias y desviaciones redondeadas se identifican como aproximaciones. El banco académico de preguntas es navegable y filtrable por dificultad. El banco académico sigue disponible en el módulo. Las herramientas interactivas se encuentran en Entrenamiento.



## Fase 4 · Entrenamiento

| Herramienta | Cómo usarla |
| --- | --- |
| Tarjetas | Selecciona módulo, nivel, prioridad y cola. Revela la respuesta y califica el recuerdo. |
| Jurado | Selecciona uno o varios módulos y una modalidad. Practica una pregunta a la vez. La respuesta de referencia se revela por decisión del usuario. |
| Examen | Elige formato, módulo, cantidad y tiempo. Al finalizar consulta errores y repite las preguntas falladas. |
| Laboratorio | Despliega el procedimiento y modifica las entradas. Los resultados oficiales van señalados de forma independiente del ejercicio. |
| Banco y glosario | Filtra y abre la ficha de la evidencia. El banco permite guardar datos y convertirlos en tarjeta. |
| Repaso | Selecciona 5, 15 o 30 minutos como objetivos orientativos. |
| Guion | Selecciona una lámina y usa modo exposición o dominio. Inicia y guarda el tiempo del ensayo. |
| Mi progreso | Revisa actividad y recomendaciones basadas en revisiones vencidas, fichas indispensables, errores y marcas personales. |
| Configuración | Personaliza los intervalos. Exporta, importa o reinicia tus datos locales con confirmación. |

### Archivos nuevos

- `data/entrenamiento.json`: preguntas objetivas, preguntas básicas para defensa, banco maestro y vínculos por lámina.
- `data/glosario.json`: términos, definiciones breves y aplicación en el estudio, con identificador y ficha de origen.
- `data/guion.json`: transcripción de las 13 láminas del Word aprobado.
- `assets/js/practice.js`: sesiones de tarjetas, jurado y examen, más calificación objetiva.
- `assets/js/statistics.js` y `lab.js`: funciones numéricas y laboratorio.
- `assets/js/training.js` y `training-storage.js`: navegación, herramientas de consulta, actividad y persistencia.

### Persistencia y respaldo

La clave existente `thesis-mastery:v1` se mantiene. Los datos nuevos usan `thesis-mastery:training:v1`. Al reutilizar el puerto y navegador se conserva el progreso previo. Un respaldo v2 incluye ambos registros y se valida antes de confirmar la importación. También puede importarse un estado académico v1 válido. El historial local conserva hasta 120 entradas por tipo. Las sesiones activas permanecen en la pestaña mientras navegas; al recargar se recupera el historial guardado.

Los intervalos iniciales son 5 min, 1 día, 3 días y 7 días. Se cuentan desde la calificación y pueden cambiarse en minutos, en orden no decreciente. La cola habitual muestra vencidas y nuevas, con prioridad para las vencidas difíciles. Bien o Fácil refleja la última autoevaluación de una tarjeta, distinta de marcar como dominada una ficha. El tiempo de estudio corresponde a actividades registradas y no a cada minuto con la página abierta.

Los respaldos pueden contener apuntes y borradores de respuestas. Mantén esos archivos bajo tu control. El sitio conserva una copia local previa antes de una importación, un reinicio o una restauración. La exportación JSON permite guardar una copia independiente.

## Instalar y utilizar sin conexión

1. Abre la URL con conexión y espera «Estudio sin conexión disponible». Este aviso confirma que la versión puede servir las pantallas y datos locales.
2. **Windows, Chrome o Edge.** Usa «Instalar aplicación» cuando aparezca, el icono en la barra de direcciones o el menú de aplicaciones del navegador.
3. **Android, Chrome.** Abre por HTTPS, abre el menú y elige **Añadir a pantalla de inicio → Instalar** cuando el navegador ofrezca esa opción.
4. **iPhone o iPad, Safari.** Abre por HTTPS, toca **Compartir → Añadir a pantalla de inicio**, activa **Abrir como app web** si aparece y confirma.
5. Desde el icono, activa modo avión para comprobar Inicio, una ficha y una actividad. Puedes consultar las referencias guardadas como texto. Los enlaces a publicaciones externas requieren conexión.

La aplicación almacena su HTML, CSS, JavaScript, iconos y datos de estudio en una caché separada del progreso. En una actualización, el navegador prepara primero todos los recursos y después muestra «Actualizar ahora». Guarda tus notas y termina los intentos en curso antes de confirmar. El progreso guardado se conserva. El caché offline puede desaparecer si el navegador libera espacio o se eliminan los datos del sitio.

## Ejecutar también con VS Code

Abre en VS Code la carpeta que contiene `index.html`. Con Live Server instalado, usa **Open with Live Server** y conserva el mismo origen y puerto entre visitas. Cierra o desactiva el servicio de recarga en caliente para comprobar offline de forma reproducible con Python. Acceder desde un móvil a la dirección HTTP de tu PC en la red local no habilita la instalación PWA. Para ello usa una URL HTTPS con acceso autorizado.

## Opciones de hosting estático

Usa los contenidos de la carpeta ThesisMastery como raíz del sitio. Si publicas en un subdirectorio, conserva su barra final y los tres niveles de archivos. Prueba primero con un entorno autorizado y revisa la audiencia, pues los archivos JSON pueden leerse desde el servidor.

| Destino | Configuración |
| --- | --- |
| GitHub Pages | Coloca los archivos en la raíz de la rama de publicación. En Settings → Pages selecciona la rama y `/(root)`. Activa HTTPS y abre la URL del repositorio. Verifica quién puede acceder. [Documentación](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) |
| Cloudflare Pages | Usa Direct Upload y selecciona el directorio que contiene `index.html`. Abre la URL HTTPS del proyecto. Configura control de acceso si necesitas restringir la audiencia. [Documentación](https://developers.cloudflare.com/pages/get-started/direct-upload/) |
| Netlify | Arrastra la carpeta con `index.html` a la interfaz de despliegue manual o usa esa carpeta como directorio publicado y deja vacío el comando de build. Usa su URL HTTPS y revisa el control de acceso. [Documentación](https://docs.netlify.com/deploy/create-deploys/) |
| Azure Static Web Apps | En el flujo de despliegue usa `app_location: "/"` si los archivos están en la raíz, `skip_app_build: true`, `output_location: ""` y omite la API. Usa HTTPS y configura autenticación si corresponde. [Documentación](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration) |

En todos los destinos usa enlaces relativos, verifica que el servidor devuelva `sw.js` como JavaScript y que los JSON existan. Sirve el worker con revalidación al publicar actualizaciones. Los hash de navegación se resuelven en el navegador y no requieren reescritura del servidor. Las anteriores opciones son instrucciones de despliegue.

## Mantener los contenidos

- Actualiza los paneles en los ocho archivos `modulo-0X.json`; conserva el ID de cada ficha y añade su referencia. Ajusta la vista rápida y el texto ampliado con los JSON correspondientes.
- Agrega o corrige una pregunta en `defensa-academica.json`, en `juryBasics` o en `exams` de `entrenamiento.json`, según el caso. Cada pregunta debe apuntar a fichas existentes. Las tarjetas se derivan de las preguntas del estudio y de datos del banco que el usuario promueve.
- Si agregas un recurso necesario offline, inclúyelo en `sw.js`. Actualiza la versión de caché con cada publicación. Consulta [el historial](VERSIONES.md).
- Verifica que las respuestas y opciones, la fuente y los valores de referencia correspondan al documento. Distingue ejemplos calculados y resultados oficiales.

## Solución de problemas

| Situación | Qué revisar |
| --- | --- |
| No carga el contenido | Usa la URL del servidor. Comprueba que `data/inventario.json` responde y evita abrir el HTML como `file://`. |
| No se ofrece instalación | Usa HTTPS o localhost, revisa si ya está instalada y comprueba las opciones del navegador. |
| El aviso offline no aparece | Comprueba que el navegador admite service workers, que el manifiesto y el worker responden y que los archivos de estudio pueden descargarse. Vuelve a abrir con conexión. |
| Parece faltar el progreso | Comprueba dispositivo, perfil, URL y puerto. Importa tu JSON si cambiaste de origen o utiliza **Restaurar respaldo previo** antes de realizar otro reemplazo. |
| Persiste una versión anterior | Abre con conexión y espera el aviso de actualización. Exporta el progreso antes de borrar manualmente datos del sitio. |

Consulta la [guía de usuario](GUIA_USUARIO.md), la [auditoría académica](AUDITORIA_ACADEMICA.md), la [matriz final](MATRIZ_PRUEBAS.md) y las [limitaciones](LIMITACIONES.md).
