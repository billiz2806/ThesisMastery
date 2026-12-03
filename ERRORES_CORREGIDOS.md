# Registro de correcciones · 1.0.0

| Hallazgo | Cambio |
| --- | --- |
| La última versión dependía del servidor para abrir los recursos después de desconectarse. | Se añadió precaché versionada y registro de disponibilidad. |
| La instalación dependía de un solo icono SVG. | Manifest con PNG de 192 y 512 px, icono adaptable y enlace para iOS. |
| Reemplazar o restablecer progreso dependía de exportar manualmente. | Copia local validada antes de la operación y botón de restauración. |
| Al pedir más preguntas que las disponibles, la selección se reducía sin contexto. | Aviso con cantidad disponible y solicitada. |
| Un examen abierto carecía de acción explícita de cancelación. | Cancelación con confirmación que deja intacto el historial registrado. |
| Cada consulta reconstruía y normalizaba el catálogo. | Índice de texto creado al usar por primera vez la búsqueda. |
