# Matriz de calidad y trazabilidad (ISO/IEC 25010)

Cadena de trazabilidad: necesidad, atributo, requisito, métrica o criterio, método de prueba, evidencia y decisión.
La columna *Decisión* resume el resultado de la ejecución. Los criterios de aceptación están en `docs/criterios-aceptacion.md` y el dictamen en `docs/dictamen.md`.

## Atributos seleccionados

| Atributo ISO/IEC 25010 | Subcaracterísticas consideradas | Por qué se eligió |
|------------------------|----------------------------------|-------------------|
| Adecuación funcional | Corrección y completitud funcional | El gestor debe hacer bien las cuatro operaciones básicas |
| Fiabilidad | Recuperabilidad y tolerancia a fallos | Perder las tareas del usuario sería el peor fallo posible (R-01) |
| Seguridad | Integridad de los datos | Los datos inválidos no deben llegar al archivo (R-02, R-03) |
| Mantenibilidad | Modularidad y capacidad de ser probado | El equipo debe poder cambiar el código con confianza (R-08) |

## Requisitos

| ID | Requisito |
|----|-----------|
| RQ-01 | El sistema crea una tarea con título válido, estado inicial `pendiente` y un id único |
| RQ-02 | El sistema consulta una tarea por id y lista todas o solo las de un estado |
| RQ-03 | El sistema cambia el estado de una tarea solo con transiciones permitidas |
| RQ-04 | El sistema elimina una tarea existente por su id |
| RQ-05 | Los datos se guardan en un archivo JSON y se conservan entre ejecuciones |
| RQ-06 | Se validan título, descripción, prioridad, estado e id antes de usarlos |
| RQ-07 | Los errores se informan con tipos propios y mensajes claros |
| RQ-08 | Si el archivo se daña, se restauran los datos desde el respaldo o se avisa sin sobrescribir nada |
| RQ-09 | Un id eliminado no se vuelve a asignar |
| RQ-10 | El código está separado en módulos y tiene cobertura suficiente para cambiarlo con seguridad |

## Matriz

| Necesidad | Atributo | Requisito | Métrica o criterio | Método de prueba | Evidencia | Decisión |
|-----------|----------|-----------|--------------------|------------------|-----------|----------|
| Anotar una tarea nueva | Adecuación funcional | RQ-01 | CP-01 aprobado (CA-1) | Prueba unitaria automatizada | `evidencias/pruebas-ejecucion.txt` | Cumple: CP-01 y CP-17 aprobados |
| Ver mis tareas | Adecuación funcional | RQ-02 | CP-02 y CP-03 aprobados (CA-1) | Prueba unitaria automatizada | `evidencias/pruebas-ejecucion.txt` | Cumple: CP-02 y CP-03 aprobados |
| Marcar avance | Adecuación funcional | RQ-03 | CP-04 y CN-10 aprobados (CA-1) | Prueba unitaria automatizada | `evidencias/pruebas-ejecucion.txt` | Cumple: CP-04 y CN-10 aprobados |
| Quitar una tarea | Adecuación funcional | RQ-04 | CP-05 aprobado (CA-1) | Prueba unitaria automatizada | `evidencias/pruebas-ejecucion.txt` | Cumple: CP-05 aprobado |
| No repetir identificadores | Adecuación funcional | RQ-09 | CN-13 aprobado | Prueba unitaria (valor límite) | `evidencias/pruebas-ejecucion.txt` | Cumple: CN-13 aprobado |
| Conservar mis tareas al cerrar el programa | Fiabilidad | RQ-05 | CP-06 y CR-16 aprobados | Prueba de integración con archivo temporal | `evidencias/pruebas-ejecucion.txt` | Cumple: CP-06 y CR-16 aprobados |
| No perder mis tareas si el archivo se daña | Fiabilidad | RQ-08 | CR-14 y CR-15 aprobados | Prueba de recuperación (se daña el archivo a propósito) | `evidencias/pruebas-ejecucion.txt` | Cumple: CR-14 y CR-15 aprobados |
| Que no entren datos incorrectos | Seguridad (integridad) | RQ-06 | CN-07, CN-08, CN-09 y CN-12 aprobados | Pruebas negativas y de valores límite | `evidencias/pruebas-ejecucion.txt` | Cumple: CN-07, CN-08, CN-09 y CN-12 aprobados |
| Entender por qué falló una orden | Seguridad (integridad) | RQ-07 | CN-11 y CN-18 aprobados | Pruebas negativas | `evidencias/pruebas-ejecucion.txt` | Cumple: CN-11 y CN-18 aprobados (DEF-02 corregido) |
| Poder cambiar el código sin miedo | Mantenibilidad | RQ-10 | Cobertura de sentencias y líneas de 80 % o más (CA-5) | Informe de cobertura de Jest | `evidencias/pruebas-ejecucion.txt` | Cumple: sentencias 95.18 % y líneas 95.02 % |
| Poder usarlo de punta a punta | Adecuación funcional | RQ-01 a RQ-05 | CM-19 y CM-20 aprobados | Ejecución manual con el README | `evidencias/ejecucion-manual.txt` | Cumple: CM-19 y CM-20 aprobados tras corregir DEF-01 y DEF-02 |
| Usarlo desde dos terminales a la vez | Fiabilidad | RQ-05 | CM-21 (no ejecutado, fuera de alcance) | Prueba manual de concurrencia | Ninguna | Riesgo residual: no se ejecutó CM-21 (ver docs/dictamen.md) |
