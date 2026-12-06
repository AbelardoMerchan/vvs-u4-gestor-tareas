const fs = require('fs');
const os = require('os');
const path = require('path');
const { AlmacenJSON } = require('../src/almacen');
const { GestorTareas } = require('../src/gestor');
const { ejecutar } = require('../src/cli');
const { ErrorValidacion, ErrorNoEncontrado } = require('../src/errores');

let carpeta;
let gestor;

beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-'));
  gestor = new GestorTareas(new AlmacenJSON(path.join(carpeta, 'tareas.json')));
});

afterEach(() => {
  fs.rmSync(carpeta, { recursive: true, force: true });
});

describe('Interfaz de línea de comandos', () => {
  test('CP-17 crea tareas y las lista, también por estado', () => {
    expect(ejecutar(['crear', 'Hacer la tarea', '--prioridad', 'alta'], gestor)).toBe(
      'Tarea creada: #1 [pendiente] (alta) Hacer la tarea'
    );
    ejecutar(['crear', 'Lavar la ropa', '--descripcion', 'Antes del lunes'], gestor);
    expect(ejecutar(['estado', '1', 'en_progreso'], gestor)).toBe('Estado actualizado: #1 [en_progreso] (alta) Hacer la tarea');

    const todas = ejecutar(['listar'], gestor).split('\n');
    expect(todas).toHaveLength(2);
    expect(ejecutar(['listar', 'pendiente'], gestor)).toBe('#2 [pendiente] (media) Lavar la ropa');
    expect(ejecutar(['ver', '2'], gestor)).toContain('Descripción: Antes del lunes');
    expect(ejecutar(['eliminar', '1'], gestor)).toBe('Tarea eliminada: #1 [en_progreso] (alta) Hacer la tarea');
    expect(ejecutar(['listar', 'completada'], gestor)).toBe('No hay tareas');
  });

  test('CP-17 permite crear un título que empieza con "--" usando el separador "--" (DEF-01)', () => {
    expect(ejecutar(['crear', '--', '--urgente'], gestor)).toBe('Tarea creada: #1 [pendiente] (media) --urgente');
    expect(ejecutar(['crear', '--prioridad', 'alta', '--', '--otra'], gestor)).toBe(
      'Tarea creada: #2 [pendiente] (alta) --otra'
    );
    // sin el separador sigue siendo una opción desconocida
    expect(() => ejecutar(['crear', '--urgente'], gestor)).toThrow(/Opción desconocida/);
  });

  test('CN-18 rechaza argumentos sobrantes sin ejecutar nada (DEF-02)', () => {
    ejecutar(['crear', 'A'], gestor);
    ejecutar(['crear', 'B'], gestor);
    expect(() => ejecutar(['eliminar', '1', '2'], gestor)).toThrow(/Sobran argumentos: 2/);
    expect(() => ejecutar(['ver', '1', '2'], gestor)).toThrow(/Sobran argumentos/);
    expect(() => ejecutar(['listar', 'pendiente', 'otro'], gestor)).toThrow(/Sobran argumentos/);
    expect(() => ejecutar(['estado', '1', 'completada', 'x'], gestor)).toThrow(/Sobran argumentos/);
    expect(() => ejecutar(['eliminar'], gestor)).toThrow(/Falta el id/);
    expect(gestor.listar()).toHaveLength(2); // no se borró nada
  });

  test('CN-18 un comando desconocido o ausente muestra un error con la ayuda', () => {
    expect(() => ejecutar(['borrar', '1'], gestor)).toThrow(ErrorValidacion);
    expect(() => ejecutar([], gestor)).toThrow(/Uso:/);
  });

  test('CN-18 datos que faltan o están mal escritos se rechazan con mensajes claros', () => {
    expect(() => ejecutar(['crear'], gestor)).toThrow(ErrorValidacion);
    expect(() => ejecutar(['crear', 'a', 'b'], gestor)).toThrow(ErrorValidacion);
    expect(() => ejecutar(['crear', 'Tarea', '--color', 'rojo'], gestor)).toThrow(/Opción desconocida/);
    expect(() => ejecutar(['crear', 'Tarea', '--prioridad'], gestor)).toThrow(/Falta el valor/);
    expect(() => ejecutar(['ver'], gestor)).toThrow(/Falta el id/);
    expect(() => ejecutar(['ver', 'abc'], gestor)).toThrow(ErrorValidacion);
    expect(() => ejecutar(['ver', '1.5'], gestor)).toThrow(ErrorValidacion);
    expect(() => ejecutar(['ver', '-2'], gestor)).toThrow(ErrorValidacion);
    expect(() => ejecutar(['estado', '1'], gestor)).toThrow(ErrorValidacion);
    expect(() => ejecutar(['ver', '7'], gestor)).toThrow(ErrorNoEncontrado);
  });
});
