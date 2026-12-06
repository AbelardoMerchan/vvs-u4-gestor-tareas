# Informe de validación y dictamen (Fase E)

Estructura basada en el bloque recomendado para el informe final (Unidad 4, clase 12): resumen ejecutivo, contexto de
evaluación, resultados, análisis de calidad, recomendaciones y conclusión o aprobación. Cada conclusión se puede
rastrear hasta un criterio, una prueba o una evidencia.

Cadena de trazabilidad usada: atributo de calidad, requisito, estrategia de prueba, evidencia, métrica, riesgo y
conclusión (`docs/matriz-calidad.md`).

## 1. Resumen ejecutivo

**Dictamen: ACEPTABLE CON CONDICIONES.**

Se cumplen los cinco criterios de aceptación y los dos defectos encontrados (baja y media) están cerrados. Queda un
riesgo residual de impacto alto, la escritura simultánea de dos procesos (RR-01), cuyo caso CM-21 no se ejecutó. Con un
solo proceso a la vez, el producto funciona como se especificó. Para cualquier otro uso no hay evidencia.

## 2. Contexto de evaluación

| Elemento | Contenido |
|----------|-----------|
| Objetivo | Decidir si el gestor de tareas puede entregarse |
| Alcance | Crear, consultar, actualizar estado y eliminar; persistencia JSON; validación; recuperación; terminal. Fuera: interfaz gráfica, red, varios usuarios, volumen, concurrencia y portabilidad |
| Versión | 1.0.0, último commit de la rama `main` |
| Ambiente | Node.js 18 o superior con Jest; evidencias generadas en Linux con Node 22 (`evidencias/pruebas-ejecucion.txt`) |
| Estrategia | Pruebas unitarias y de integración con Jest (18 casos), recorrido manual de la terminal (2 casos) y 1 caso planificado no ejecutado; técnicas de partición, valores límite y estimación de errores |
| Criterios | CA-1 a CA-5, fijados antes de probar (`docs/criterios-aceptacion.md`) |

## 3. Resultados

| Criterio | Umbral | Resultado | Cumple |
|----------|--------|-----------|--------|
| CA-1 Operaciones básicas cubiertas | 100 % | 100 % (4 de 4) | Sí |
| CA-2 Defectos críticos abiertos | 0 | 0 | Sí |
| CA-3 Casos aprobados sobre los ejecutados | 80 % o más | 100 % (20 de 20) | Sí |
| CA-4 Tasa de ejecución | 90 % o más | 95.2 % (20 de 21) | Sí |
| CA-5 Cobertura de sentencias y líneas | 80 % o más | 95.18 % y 95.02 % | Sí |

Otras métricas (ver `docs/metricas.md`): cumplimiento 100 % (5 de 5), cobertura de requisitos 100 % (10 de 10),
tasa de resolución de defectos 100 % (2 de 2) y cobertura de ramas 89.79 %.

## 4. Análisis de calidad

Se separan los hechos (lo que se observó) de las interpretaciones (lo que significan).

| Atributo ISO/IEC 25010 | Hecho (evidencia) | Interpretación |
|------------------------|-------------------|----------------|
| Adecuación funcional | CP-01 a CP-06, CP-17 y CM-19 aprobados; las cuatro operaciones funcionan | Cumple los requisitos RQ-01 a RQ-04 y RQ-09 para los casos diseñados |
| Fiabilidad | CR-14, CR-15 y CR-16 aprobados; CM-21 no ejecutado | La recuperación ante un archivo dañado funciona; la fiabilidad con acceso simultáneo no está evaluada |
| Seguridad (integridad) | CN-07 a CN-09, CN-11 y CN-12 aprobados; DEF-02 encontrado y corregido | Los datos inválidos no llegan al archivo; el DEF-02 muestra que había mensajes engañosos en una operación destructiva |
| Mantenibilidad | Cobertura de 95.18 % de sentencias; módulos separados; 2 pruebas de regresión nuevas | El código se puede cambiar con respaldo de pruebas; `cli.js` es el archivo menos cubierto (85.7 %) |

Hallazgos principales:

| Hallazgo | Criterio de referencia | Evidencia | Riesgo |
|----------|------------------------|-----------|--------|
| Dos defectos no detectados por las pruebas automatizadas | CA-2 y CA-3 | `docs/defectos.md`, `evidencias/ejecucion-manual-inicial.txt` | Los casos comparten los puntos ciegos de su autor |
| Concurrencia sin evaluar | CA-4 (CM-21 no ejecutado) | `docs/casos-prueba.md` | RR-01: dos procesos pueden pisarse los datos |
| Evidencias de un solo sistema operativo | Matriz de plataformas (portabilidad) | `evidencias/pruebas-ejecucion.txt` | RR-05: resultados distintos en otro entorno |

Limitaciones: los umbrales son didácticos, los casos y el código son del mismo autor, y las mediciones corresponden a
un ambiente y no sirven para afirmar nada sobre otros.

## 5. Recomendaciones

| Prioridad | Recomendación | Riesgo que reduce | Evidencia que confirmará la mejora |
|-----------|---------------|-------------------|------------------------------------|
| 1 (alta) | Evitar escrituras simultáneas con un archivo de bloqueo y ejecutar CM-21 | RR-01 | Dos procesos crean 50 tareas cada uno y quedan 100 con ids distintos |
| 2 (media) | Probar la función principal de la terminal con procesos reales (códigos de salida y `TAREAS_ARCHIVO`) y ejecutar la suite en Windows y macOS | RR-04 y RR-05 | Cobertura de `cli.js` sobre 95 % y evidencias de tres sistemas |
| 3 (media) | Medir el rendimiento con 1000 y 10 000 tareas y valorar SQLite si hace falta | RR-02 | Tiempo por operación antes y después de la mejora |

## 6. Conclusión y aprobación

**Criterios satisfechos:** CA-1 a CA-5 (5 de 5).

**Riesgos que permanecen:** RR-01 (impacto alto), RR-02 y RR-03 (medio), RR-04, RR-05 y RR-06 (bajo); ver
`docs/metricas.md`.

**Por qué no es "aceptable" a secas:** la regla fijada antes de probar exige que no quede un riesgo residual de impacto
alto sin tratar, y RR-01 sigue sin tratar.

**Condiciones para pasar a uso real:**

1. Ejecutar CM-21 y resolver la concurrencia, o dejar escrito que el sistema se usa de a un proceso por vez y que la
   autoridad correspondiente acepta ese riesgo.
2. Repetir `npm run evidencias` en el sistema operativo donde se vaya a usar y conservar los resultados.
3. Pedir a otra persona que revise los casos de prueba.

**Decisión:** el gestor puede entregarse para uso individual y de un proceso a la vez; se requiere revalidación antes de
usarlo en otro contexto.
