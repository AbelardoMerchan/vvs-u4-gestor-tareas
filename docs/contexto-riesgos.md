# Contexto, usuarios, funciones y riesgos

## 1. Contexto

Un equipo pequeño necesita decidir si su aplicación de gestión de tareas está lista para entregarse.
La aplicación es un gestor de tareas hecho en JavaScript (Node.js) que se usa desde la línea de comandos y
guarda sus datos en un archivo JSON. No tiene interfaz gráfica, servidor web ni inicio de sesión.

## 2. Usuarios

| Usuario | Qué necesita | Cómo lo usa |
|---------|--------------|-------------|
| Persona que organiza sus pendientes (estudiante o trabajador) | Anotar tareas, ver cuáles faltan y marcarlas como terminadas sin perder información | Comandos en la terminal |
| Desarrollador del equipo | Poder cambiar el código sin romper lo que ya funciona | Código fuente y pruebas automáticas |
| Docente o revisor | Poder repetir las pruebas y ver las evidencias | Repositorio, README y carpeta `evidencias/` |

## 3. Funciones del producto

| ID | Función | Descripción |
|----|---------|-------------|
| F-01 | Crear tarea | Recibe título (obligatorio), descripción y prioridad (opcionales). El estado inicial es `pendiente` |
| F-02 | Consultar | Obtener una tarea por su id y listar todas o solo las de un estado |
| F-03 | Actualizar estado | Cambiar entre `pendiente`, `en_progreso` y `completada` respetando las transiciones permitidas |
| F-04 | Eliminar | Borrar una tarea por su id |
| F-05 | Persistencia | Guardar y leer las tareas de un archivo JSON, con un respaldo para recuperar los datos |
| F-06 | Validación y errores | Rechazar datos inválidos con mensajes claros |

**Transiciones permitidas:** `pendiente` a `en_progreso` o `completada`; `en_progreso` a `pendiente` o `completada`;
`completada` solo a `pendiente` (reabrir).

## 4. Alcance de la auditoría

**Dentro del alcance:** las seis funciones anteriores, la recuperación ante un archivo dañado, la validación de entradas
y la facilidad de probar y mantener el código.

**Fuera del alcance:** interfaz gráfica, varios usuarios con cuentas, sincronización en red, seguridad frente a ataques
informáticos y pruebas de carga con miles de usuarios.

## 5. Riesgos

| ID | Riesgo | Probabilidad | Impacto | Cómo se trata |
|----|--------|--------------|---------|----------------|
| R-01 | El archivo JSON se daña y se pierden todas las tareas | Media | Alto | Respaldo automático y recuperación (CR-14, CR-15) |
| R-02 | Datos inválidos (título vacío, estados inventados) llegan al archivo | Alta | Medio | Validación en un módulo propio (CN-07, CN-08, CN-09, CN-12) |
| R-03 | Se reutiliza un id después de eliminar una tarea y se confunden tareas | Media | Alto | Contador de ids guardado en el archivo (CN-13) |
| R-04 | Cambios de estado incoherentes (por ejemplo de completada a en progreso) | Media | Medio | Tabla de transiciones (CN-10) |
| R-05 | Dos procesos escriben el archivo al mismo tiempo y se pisan los datos | Baja | Alto | Fuera del alcance; se registra como riesgo residual (CM-21) |
| R-06 | Mensajes de error poco claros o que cierran el programa sin explicación | Media | Bajo | Errores propios y mensajes en español (CN-11, CN-18) |
| R-07 | Una escritura interrumpida deja el archivo a medias | Baja | Alto | Escritura en archivo temporal y renombrado al final |
| R-08 | Poco código probado, lo que dificulta cambiar el sistema | Media | Medio | Cobertura mínima y módulos separados |
