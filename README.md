# Gestor de tareas - Auditoría de calidad (VVS, Unidad 4)

Gestor de tareas en Node.js (crear, consultar, actualizar estado y eliminar) con persistencia en un archivo JSON,
validación de entradas y manejo de errores. El objetivo del repositorio es evaluar su calidad con ISO/IEC 25010 y
organizar las pruebas con ISO/IEC/IEEE 29119, hasta llegar a un dictamen.

## Requisitos

- Node.js 18 o superior y npm.
- No hay dependencias de ejecución. Solo Jest para las pruebas.

## Instalación

```
npm install
```

## Uso de la aplicación

Los comandos se ejecutan desde la carpeta del proyecto. Los datos se guardan en `datos/tareas.json`
(se crea solo). Se puede usar otro archivo con la variable `TAREAS_ARCHIVO`.

```
node src/cli.js crear "Estudiar para el examen" --prioridad alta --descripcion "Unidad 4"
node src/cli.js listar
node src/cli.js listar pendiente
node src/cli.js ver 1
node src/cli.js estado 1 en_progreso
node src/cli.js estado 1 completada
node src/cli.js eliminar 1
```

Estados: `pendiente`, `en_progreso`, `completada`. Prioridades: `baja`, `media`, `alta`.
Transiciones permitidas: pendiente a en_progreso o completada; en_progreso a pendiente o completada;
completada solo a pendiente.

Si hay un error, el programa muestra un mensaje que empieza con `Error:` y termina con código 1.

## Pruebas

```
npm test                 # ejecuta las pruebas automatizadas con Jest
npm run cobertura        # pruebas con informe de cobertura
npm run evidencias       # regenera todo lo que está en evidencias/ (pruebas, cobertura y métricas)
npm run metricas         # calcula las métricas con los últimos resultados de evidencias/
```

`npm run evidencias` ejecuta Jest con cobertura, guarda los resultados en `evidencias/` y calcula las métricas
(porcentaje de casos aprobados, tasa de ejecución, defectos abiertos por severidad, cobertura y evaluación de
los criterios de aceptación). Escribe los archivos con codificación UTF-8, por lo que funciona igual en
Windows, Linux y macOS.

## Estructura

```
src/          errores.js, validacion.js, almacen.js, gestor.js y cli.js
tests/        pruebas automatizadas (validacion, almacen, gestor y cli)
scripts/      evidencias.js y metricas.js
docs/         contexto, criterios, matriz de calidad, plan, casos, defectos, métricas y dictamen
evidencias/   resultados de las ejecuciones
```

## Documentación

| Documento | Contenido |
|-----------|-----------|
| `docs/contexto-riesgos.md` | Usuarios, funciones, alcance y riesgos (Fase A) |
| `docs/criterios-aceptacion.md` | Criterios fijados antes de probar |
| `docs/matriz-calidad.md` | Necesidad, atributo ISO/IEC 25010, requisito, métrica, método, evidencia y decisión |
| `docs/plan-pruebas.md` y `docs/casos-prueba.md` | Plan y 21 casos (18 automatizados) (Fase C) |
| `docs/defectos.md` | Registro de defectos y observaciones |
| `docs/metricas.md` | Métricas calculadas e interpretación (Fase D) |
| `docs/dictamen.md` | Informe de validación: resumen, contexto, resultados, análisis, recomendaciones y dictamen (Fase E) |

## Historial

Cada fase tiene sus propios commits; se puede ver con `git log --oneline`.

## Referencias

- International Organization for Standardization & International Electrotechnical Commission. (2011). *ISO/IEC 25010:2011 Systems and software engineering - Systems and software Quality Requirements and Evaluation (SQuaRE) - System and software quality models*. ISO.
- ISO, IEC & IEEE. (2021a). *ISO/IEC/IEEE 29119-2:2021 Software and systems engineering - Software testing - Part 2: Test processes*. ISO.
- ISO, IEC & IEEE. (2021b). *ISO/IEC/IEEE 29119-3:2021 Software and systems engineering - Software testing - Part 3: Test documentation*. ISO.
- ISO, IEC & IEEE. (2022). *ISO/IEC/IEEE 29119-1:2022 Software and systems engineering - Software testing - Part 1: General concepts*. ISO.
- International Software Testing Qualifications Board. (2024). *Certified Tester Foundation Level syllabus* (Version 4.0.1). https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf
- Pressman, R. S., & Maxim, B. R. (2020). *Software engineering: A practitioner's approach* (9th ed.). McGraw-Hill Education.
