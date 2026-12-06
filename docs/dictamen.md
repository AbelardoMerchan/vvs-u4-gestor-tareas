# Dictamen de validación (Fase E)

## Dictamen: ACEPTABLE CON CONDICIONES

## Fundamento

Se aplicaron las reglas que se fijaron antes de probar (`docs/criterios-aceptacion.md`):

| Criterio | Resultado | Cumple |
|----------|-----------|--------|
| CA-1 Operaciones básicas cubiertas = 100 % | 4 de 4 operaciones con casos aprobados | Sí |
| CA-2 Defectos críticos abiertos = 0 | 0 críticos; los 2 defectos encontrados (baja y media) están cerrados | Sí |
| CA-3 Casos aprobados >= 80 % de los ejecutados | 20 de 20 (100 %) | Sí |
| CA-4 Tasa de ejecución >= 90 % | 20 de 21 (95.2 %) | Sí |
| CA-5 Cobertura de sentencias y líneas >= 80 % | 95.18 % y 95.02 % | Sí |

Los cinco criterios se cumplen. Aun así, el dictamen no es "aceptable" a secas, porque la regla para ese nivel pide que
no quede un riesgo residual de impacto alto sin tratar, y queda uno: **RR-01, la escritura simultánea de dos
procesos** (R-05 del análisis de riesgos). El caso CM-21 se planificó y no se ejecutó porque se declaró fuera del
alcance. Con un solo usuario y un solo proceso a la vez, el producto funciona como se especificó; en otro contexto,
no hay evidencia.

## Evidencias que sustentan el dictamen

| Afirmación | Evidencia |
|------------|-----------|
| Las 32 pruebas automatizadas pasan (cubren 18 casos) | `evidencias/pruebas-ejecucion.txt`, `evidencias/resultados-jest.json` |
| La recuperación ante un archivo dañado funciona | CR-14 y CR-15 en `evidencias/pruebas-ejecucion.txt` |
| Se encontraron y corrigieron 2 defectos | `docs/defectos.md`, `evidencias/ejecucion-manual-inicial.txt`, `evidencias/regresion-antes-de-corregir.txt`, `evidencias/ejecucion-manual.txt` |
| Cobertura y métricas | `evidencias/metricas.txt` y `docs/metricas.md` |

## Condiciones para pasar a uso real

1. Antes de que más de una persona o proceso use el mismo archivo, ejecutar CM-21 y resolver el problema (mejora 1),
   o dejar escrito que el sistema se usa de a un proceso por vez.
2. Repetir `npm run evidencias` en el sistema operativo donde se vaya a usar y guardar los nuevos resultados.
3. Pedir la revisión de los casos de prueba a otra persona, porque los casos los diseñó el mismo autor del código.

## Tres mejoras priorizadas

| Prioridad | Mejora | Riesgo que reduce | Cómo se verifica |
|-----------|--------|-------------------|------------------|
| 1 (alta) | Evitar escrituras simultáneas con un archivo de bloqueo (o una cola de escritura) y ejecutar CM-21 | RR-01 | Dos procesos crean 50 tareas cada uno y quedan 100 tareas con ids distintos |
| 2 (media) | Probar la función `principal` de la CLI con procesos reales (códigos de salida y `TAREAS_ARCHIVO`) y ejecutar la suite en Windows y macOS | RR-04 y RR-05 | Subir la cobertura de `cli.js` por encima del 95 % y tener evidencias de tres sistemas |
| 3 (media) | Medir el rendimiento con 1000 y 10 000 tareas y, si hace falta, cambiar el archivo por una base de datos como SQLite | RR-02 | Medición del tiempo por operación antes y después |

## Limitaciones de este dictamen

- Se basa en lo que se probó. Lo que no se probó (concurrencia, volumen, otros sistemas, usuarios reales) no tiene
  evidencia en ningún sentido.
- Los umbrales de aceptación son didácticos y los fijó el equipo; otro equipo podría haber elegido otros.
- Los casos y el código son del mismo autor.
