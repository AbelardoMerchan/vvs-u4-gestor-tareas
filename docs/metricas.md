# Métricas e interpretación (Fase D)

Los valores salen de `npm run evidencias` (ver `evidencias/metricas.txt`). Las fórmulas están en `scripts/metricas.js`.

## Resultados

| Métrica | Fórmula | Resultado |
|---------|---------|-----------|
| Casos planificados | Casos en `docs/casos.json` | 21 (18 automatizados y 3 manuales) |
| Casos ejecutados | Aprobados + fallidos | 20 |
| Casos aprobados | Casos con todas sus pruebas aprobadas | 20 |
| Porcentaje de casos aprobados | Aprobados / ejecutados | 100 % (20 de 20) |
| Porcentaje de aprobados sobre lo planificado | Aprobados / planificados | 95.2 % (20 de 21) |
| Tasa de ejecución (avance de ejecución) | Ejecutados / planificados | 95.2 % (20 de 21) |
| Cumplimiento | Criterios satisfechos / criterios aplicables (CA-1 a CA-5) | 100 % (5 de 5) |
| Cobertura de requisitos | Requisitos con evidencia / requisitos aplicables (RQ-01 a RQ-10) | 100 % (10 de 10) |
| Tasa de resolución | Defectos cerrados / defectos registrados | 100 % (2 de 2) |
| Operaciones básicas cubiertas | Operaciones con al menos un caso aprobado / 4 | 100 % (4 de 4) |
| Defectos registrados | `docs/defectos.json` | 2 (DEF-01 baja y DEF-02 media) |
| Defectos abiertos | Estado distinto de cerrado | Crítica 0, alta 0, media 0, baja 0 |

Los nombres de las métricas siguen la tabla de métricas básicas de la Unidad 4 (clase 11). Cada una trae su propia
precaución: el avance de ejecución no dice que los escenarios críticos hayan pasado, el cumplimiento debe considerar la
criticidad de cada criterio, la cobertura de requisitos no equivale a profundidad de la prueba y la tasa de resolución
debe revisar reaperturas (aquí no hubo ninguna).

## Métrica técnica verificable: cobertura de código

Se mide con la cobertura de Jest sobre `src/` (se repite con `npm run cobertura`):

| Sentencias | Ramas | Funciones | Líneas |
|------------|-------|-----------|--------|
| 95.18 % | 89.79 % | 97.14 % | 95.02 % |

| Archivo | Sentencias | Ramas | Líneas | Líneas sin cubrir |
|---------|------------|-------|--------|-------------------|
| `almacen.js` | 100 % | 100 % | 100 % | Ninguna |
| `gestor.js` | 100 % | 100 % | 100 % | Ninguna |
| `errores.js` | 100 % | 100 % | 100 % | Ninguna |
| `validacion.js` | 97.43 % | 96.77 % | 97.43 % | 35 (descripción que no es texto) |
| `cli.js` | 85.71 % | 80 % | 85.45 % | 108-116 y 121 (función `principal` y arranque) |

## Evaluación de los criterios de aceptación

| Criterio | Umbral | Resultado | Cumple |
|----------|--------|-----------|--------|
| CA-1 Operaciones básicas cubiertas | 100 % | 100 % | Sí |
| CA-2 Defectos críticos abiertos | 0 | 0 | Sí |
| CA-3 Casos aprobados | 80 % o más | 100 % | Sí |
| CA-4 Tasa de ejecución | 90 % o más | 95.2 % | Sí |
| CA-5 Cobertura de sentencias y líneas | 80 % o más | 95.18 % y 95.02 % | Sí |

## Interpretación y limitaciones

- **El 100 % de aprobados no prueba que el sistema esté libre de errores.** Los casos los diseñó la misma persona que
  escribió el código, así que comparten sus mismos puntos ciegos. Un revisor externo podría encontrar casos que aquí
  no se pensaron.
- **Los dos defectos no los encontró ninguna prueba automatizada.** Aparecieron al explorar la CLI a mano. Esto indica
  que los casos automatizados miran lo que el autor esperaba y la exploración mira lo que no esperaba.
- **La cobertura mide qué líneas se ejecutaron, no si las comprobaciones son buenas.** Una línea puede estar cubierta
  sin que ninguna prueba compruebe su resultado. Además, la parte menos cubierta es justamente la función
  `principal` de la CLI (códigos de salida), que solo se comprobó a mano.
- **La tasa de ejecución es 95.2 % porque CM-21 no se ejecutó.** Es una decisión de alcance, no un olvido: la
  concurrencia se declaró fuera del alcance y queda como riesgo residual.
- **Los defectos abiertos son cero porque ya se corrigieron.** Si solo se mira el número final se pierde que hubo dos;
  por eso se conserva el registro en `docs/defectos.md`.
- **Las evidencias se generaron en un solo sistema operativo.** Los resultados pueden cambiar en otro entorno; el
  comando `npm run evidencias` permite repetirlo.
- **Los umbrales son didácticos.** Los eligió el equipo y no los exige ninguna norma.

## Riesgos residuales

| ID | Riesgo | Impacto | Estado |
|----|--------|---------|--------|
| RR-01 | Dos procesos que escriben a la vez pueden pisarse los datos (CM-21 no ejecutado) | Alto | Sin tratar; condición del dictamen |
| RR-02 | Cada operación lee y reescribe todo el archivo; no se midió el rendimiento con muchas tareas | Medio | Sin medir |
| RR-03 | Solo existe un respaldo; un archivo con JSON válido pero con contenido erróneo reemplaza al respaldo en el siguiente guardado | Medio | Aceptado por ahora |
| RR-04 | Los códigos de salida y la lectura de `TAREAS_ARCHIVO` solo se probaron a mano | Bajo | Aceptado |
| RR-05 | Las evidencias provienen de un solo sistema operativo | Bajo | Repetir con `npm run evidencias` |
| RR-06 | Los datos se guardan en texto plano y no hay usuarios ni permisos | Bajo | Fuera de alcance |
