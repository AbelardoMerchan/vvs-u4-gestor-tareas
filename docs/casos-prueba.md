# Casos de prueba

Los casos con prefijo CP son positivos, CN negativos o de límite, CR de recuperación y CM manuales.
El estado real de cada ejecución está en `evidencias/` y se calcula con `npm run metricas`.

| ID | Tipo | Descripción | Requisito | Atributo | Automatizado | Archivo | Estado |
|----|------|-------------|-----------|----------|--------------|---------|--------|
| CP-01 | Positivo | Crear una tarea válida | RQ-01 | Adecuación funcional | Sí | `tests/gestor.test.js` | Aprobado |
| CP-02 | Positivo | Consultar una tarea por su id | RQ-02 | Adecuación funcional | Sí | `tests/gestor.test.js` | Aprobado |
| CP-03 | Positivo | Listar todas las tareas y filtrar por estado | RQ-02 | Adecuación funcional | Sí | `tests/gestor.test.js` | Aprobado |
| CP-04 | Positivo | Actualizar el estado con transiciones válidas | RQ-03 | Adecuación funcional | Sí | `tests/gestor.test.js` | Aprobado |
| CP-05 | Positivo | Eliminar una tarea existente | RQ-04 | Adecuación funcional | Sí | `tests/gestor.test.js` | Aprobado |
| CP-06 | Positivo | Las tareas se conservan al crear un gestor nuevo con el mismo archivo | RQ-05 | Fiabilidad | Sí | `tests/gestor.test.js` | Aprobado |
| CN-07 | Negativo | Rechazar títulos vacíos, solo espacios o que no son texto | RQ-06 | Seguridad (integridad) | Sí | `tests/validacion.test.js` | Aprobado |
| CN-08 | Límite | Límites de longitud: título 100 y 101, descripción 500 y 501 | RQ-06 | Seguridad (integridad) | Sí | `tests/validacion.test.js` | Aprobado |
| CN-09 | Negativo | Rechazar estado o prioridad fuera del catálogo | RQ-06 | Seguridad (integridad) | Sí | `tests/validacion.test.js` | Aprobado |
| CN-10 | Negativo | Rechazar transiciones no permitidas (completada a en_progreso, mismo estado) | RQ-03 | Adecuación funcional | Sí | `tests/gestor.test.js` | Aprobado |
| CN-11 | Negativo | Id inexistente al consultar, actualizar o eliminar | RQ-07 | Seguridad (integridad) | Sí | `tests/gestor.test.js` | Aprobado |
| CN-12 | Límite | Rechazar ids inválidos (texto, cero, negativo, decimal) | RQ-06 | Seguridad (integridad) | Sí | `tests/validacion.test.js` | Aprobado |
| CN-13 | Límite | Un id eliminado no se vuelve a asignar | RQ-09 | Adecuación funcional | Sí | `tests/gestor.test.js` | Aprobado |
| CR-14 | Recuperación | Archivo principal dañado y respaldo válido: se restauran los datos | RQ-08 | Fiabilidad | Sí | `tests/almacen.test.js` | Aprobado |
| CR-15 | Recuperación | Archivo y respaldo dañados: se informa el error y no se sobrescribe nada | RQ-08 | Fiabilidad | Sí | `tests/almacen.test.js` | Aprobado |
| CR-16 | Límite | Archivo inexistente: se empieza con una lista vacía | RQ-05 | Fiabilidad | Sí | `tests/almacen.test.js` | Aprobado |
| CP-17 | Positivo | CLI: crear y listar tareas | RQ-01 | Adecuación funcional | Sí | `tests/cli.test.js` | Aprobado |
| CN-18 | Negativo | CLI: comando desconocido o datos que faltan | RQ-07 | Seguridad (integridad) | Sí | `tests/cli.test.js` | Aprobado |
| CM-19 | Positivo | Recorrido manual con la CLI real, en procesos separados, siguiendo el README | RQ-01 a RQ-05 | Adecuación funcional | No | `evidencias/ejecucion-manual.txt` | Aprobado |
| CM-20 | Positivo | Inspección manual del archivo JSON generado | RQ-05 | Fiabilidad | No | `evidencias/ejecucion-manual.txt` | Aprobado |
| CM-21 | Negativo | Dos procesos escriben el archivo al mismo tiempo | RQ-05 | Fiabilidad | No | `No aplica` | No ejecutado |

Total planificados: 21. Automatizados: 18. Manuales: 3.
