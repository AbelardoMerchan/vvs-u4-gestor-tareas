# Criterios de aceptación

Estos criterios se fijaron **antes de ejecutar las pruebas** (ver el historial de commits). Los tres primeros son los
umbrales didácticos que sugiere la actividad. No son exigencias de ninguna norma; son una decisión del equipo.

| ID | Criterio | Umbral | Cómo se mide |
|----|----------|--------|--------------|
| CA-1 | Operaciones básicas cubiertas | 100 % (crear, consultar, actualizar estado y eliminar, cada una con al menos un caso aprobado) | `scripts/metricas.js` a partir de `docs/casos.json` y los resultados de Jest |
| CA-2 | Defectos críticos abiertos | 0 | `docs/defectos.json` |
| CA-3 | Casos aprobados | 80 % o más de los casos ejecutados | Resultados de Jest y casos manuales |
| CA-4 | Tasa de ejecución | 90 % o más de los casos planificados | Casos ejecutados entre casos planificados |
| CA-5 | Cobertura de código | 80 % o más de sentencias y de líneas en `src/` | Informe de cobertura de Jest |

## Reglas para el dictamen

- **Aceptable:** se cumplen CA-1 a CA-5 y no queda ningún riesgo residual de impacto alto sin tratar.
- **Aceptable con condiciones:** se cumplen CA-1 a CA-5, pero hay riesgos residuales o defectos abiertos que deben
  resolverse o aceptarse de forma explícita antes de un uso real.
- **Requiere correcciones:** no se cumple CA-1, CA-2 o CA-3, o hay algún defecto crítico abierto.

## Severidad de defectos

| Severidad | Significado |
|-----------|-------------|
| Crítica | Se pierden o se corrompen datos, o el programa no se puede usar |
| Alta | Una función principal falla, pero hay una forma de evitarlo |
| Media | Un caso secundario falla o el mensaje es engañoso |
| Baja | Problema de presentación o de texto sin efecto en los datos |
