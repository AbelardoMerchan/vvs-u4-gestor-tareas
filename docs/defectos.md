# Registro de defectos

Los defectos se encontraron en la ejecución manual de la CLI (caso CM-19, parte exploratoria). Las 30 pruebas
automatizadas pasaron desde la primera ejecución, así que no detectaron estos problemas: ninguna de ellas probaba
títulos que empiezan con `--` ni argumentos sobrantes.

La fuente de datos para las métricas es `docs/defectos.json`.

## DEF-01 - No se puede crear una tarea cuyo título empieza con "--"

| Campo | Detalle |
|-------|---------|
| Severidad | Baja |
| Requisito | RQ-01 |
| Detectado en | CM-19 (parte exploratoria), 2026-12-06 |
| Pasos para reproducir | 1. Ejecutar `node src/cli.js crear "--urgente"`. |
| Resultado esperado | Se crea la tarea con el título `--urgente` |
| Resultado real | `Error: Opción desconocida: --urgente` y código de salida 1 |
| Evidencia | `evidencias/ejecucion-manual-inicial.txt` |
| Causa | `leerOpciones` trata como opción cualquier argumento que empieza con `--` y no admite el separador `--` |
| Impacto | Un título legítimo no se puede registrar desde la terminal. La API (`GestorTareas.crear`) no tiene el problema |
| Corrección | `leerOpciones` reconoce `--` como separador: lo que va después se toma como texto. Uso: `crear -- "--urgente"` |
| Verificación | CP-17 (prueba nueva) falla antes y pasa después (`evidencias/regresion-antes-de-corregir.txt`); la reejecución manual está en `evidencias/ejecucion-manual.txt` |
| Estado | Cerrado el 2026-12-06 |

## DEF-02 - Argumentos sobrantes ignorados en silencio

| Campo | Detalle |
|-------|---------|
| Severidad | Media |
| Requisito | RQ-07 |
| Detectado en | CM-19 (parte exploratoria), 2026-12-06 |
| Pasos para reproducir | 1. Ejecutar `node src/cli.js eliminar 5 6`. También `ver 1 2` y `listar pendiente sobrante`. |
| Resultado esperado | Un error que diga que sobran argumentos, sin ejecutar nada |
| Resultado real | `eliminar 5 6` elimina la tarea 5 y no avisa de que el 6 se ignoró; `ver 1 2` y `listar pendiente sobrante` funcionan como si no hubiera sobrantes |
| Evidencia | `evidencias/ejecucion-manual-inicial.txt` |
| Causa | `ejecutar` solo lee `resto[0]` (y `resto[1]` en `estado`) y no comprueba cuántos argumentos llegaron |
| Impacto | Alguien que cree borrar dos tareas con un solo comando solo borra una y no se entera; es un mensaje engañoso en una operación destructiva |
| Corrección | Nueva función `exigirArgumentos`: cada comando comprueba cuántos argumentos recibe y muestra `Sobran argumentos: ...` sin ejecutar nada |
| Verificación | CN-18 (prueba nueva) falla antes y pasa después (`evidencias/regresion-antes-de-corregir.txt`); la reejecución manual está en `evidencias/ejecucion-manual.txt` |
| Estado | Cerrado el 2026-12-06 |

## Resumen

| ID | Severidad | Estado |
|----|-----------|--------|
| DEF-01 | Baja | Cerrado |
| DEF-02 | Media | Cerrado |
