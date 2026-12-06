# Plan de pruebas - Gestor de tareas

Estructura basada en lo que pide ISO/IEC/IEEE 29119 para un plan de pruebas, adaptada al tamaño del proyecto.

## 1. Objetivo

Reunir evidencias para decidir si el gestor de tareas está listo para entregarse, comprobando los requisitos RQ-01 a
RQ-10 de la matriz de calidad (`docs/matriz-calidad.md`) con los criterios de aceptación de `docs/criterios-aceptacion.md`.

## 2. Alcance

**Se prueba:** crear, consultar, actualizar estado y eliminar tareas; persistencia en JSON; validación de datos;
manejo de errores; recuperación ante un archivo dañado; la interfaz de línea de comandos (CLI).

**No se prueba:** interfaz gráfica, red, varios usuarios, ataques informáticos, volúmenes grandes de datos y
concurrencia (el caso CM-21 queda planificado pero no se ejecuta; ver riesgo R-05).

## 3. Elementos a probar

| Módulo | Archivo | Responsabilidad |
|--------|---------|-----------------|
| Errores | `src/errores.js` | Tipos de error propios |
| Validación | `src/validacion.js` | Reglas de datos y transiciones de estado |
| Almacén | `src/almacen.js` | Lectura y escritura del JSON, respaldo y recuperación |
| Gestor | `src/gestor.js` | Operaciones de la aplicación |
| CLI | `src/cli.js` | Interpretar comandos y mostrar resultados |

## 4. Enfoque

- **Niveles:** pruebas unitarias (validación y gestor), de integración (gestor con almacén y archivo real temporal) y
  una ejecución manual de punta a punta con la CLI.
- **Técnicas:** partición de equivalencia, valores límite (longitudes 100/101 y 500/501, ids 0 y negativos) y
  estimación de errores (archivo dañado, id repetido).
- **Tipos de casos:** positivos, negativos o de límite, y de recuperación.
- **Automatización:** Jest. Cada caso automatizado empieza su nombre con el id del caso para poder rastrearlo.
- **Aislamiento:** cada prueba usa una carpeta temporal propia, de modo que no depende de otras ni toca datos reales.

## 5. Casos de prueba

Hay 21 casos planificados (ver `docs/casos-prueba.md` y `docs/casos.json`): 7 positivos automatizados, 8 negativos o
de límite automatizados, 3 de recuperación o arranque automatizados y 3 manuales. Se automatizan 18.

## 6. Ambiente de pruebas

- Node.js 18 o superior y npm.
- Jest como marco de pruebas (`npm test`).
- Archivos temporales creados con `fs.mkdtempSync` en la carpeta temporal del sistema.
- Git y GitHub para el control de versiones.

## 7. Riesgos de las pruebas

| ID | Riesgo | Respuesta |
|----|--------|-----------|
| RP-01 | Las pruebas dependen del estado de otras pruebas | Carpeta temporal nueva para cada prueba |
| RP-02 | Los casos manuales no se pueden repetir igual | Se documentan los comandos exactos en `evidencias/ejecucion-manual.txt` |
| RP-03 | El evaluador usa otro sistema operativo | Se usan rutas con `path` y no se asume Linux ni Windows |
| RP-04 | Un 100 % de aprobados da falsa seguridad | Se registran los riesgos residuales y los casos no ejecutados |

## 8. Responsables

| Rol | Responsable |
|-----|-------------|
| Diseño de casos, automatización y ejecución | Estudiante (autor del proyecto) |
| Registro de defectos y métricas | Estudiante |
| Revisión y calificación | Docente |

## 9. Criterios de entrada y salida

**Entrada:** criterios de aceptación fijados, matriz de calidad escrita, casos diseñados, código disponible y
`npm install` sin errores.

**Salida:** casos ejecutados salvo los que se declaren fuera de alcance, métricas calculadas con `scripts/metricas.js`,
defectos registrados con su severidad y dictamen emitido.

## 10. Entregables

`docs/casos-prueba.md`, `tests/`, `evidencias/`, `docs/defectos.md`, `docs/dictamen.md` e informe PDF.
