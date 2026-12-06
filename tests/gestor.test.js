const fs = require('fs');
const os = require('os');
const path = require('path');
const { AlmacenJSON } = require('../src/almacen');
const { GestorTareas } = require('../src/gestor');
const { ErrorValidacion, ErrorNoEncontrado } = require('../src/errores');

let carpeta;
let ruta;
let gestor;

const FECHA_FIJA = new Date('2026-12-01T10:00:00.000Z');

beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'gestor-'));
  ruta = path.join(carpeta, 'tareas.json');
  gestor = new GestorTareas(new AlmacenJSON(ruta), () => FECHA_FIJA);
});

afterEach(() => {
  fs.rmSync(carpeta, { recursive: true, force: true });
});

describe('Crear y consultar', () => {
  test('CP-01 crea una tarea válida con estado pendiente e id 1', () => {
    const tarea = gestor.crear({ titulo: '  Estudiar para el examen  ', descripcion: 'Unidad 4', prioridad: 'alta' });
    expect(tarea).toEqual({
      id: 1,
      titulo: 'Estudiar para el examen',
      descripcion: 'Unidad 4',
      prioridad: 'alta',
      estado: 'pendiente',
      creada: FECHA_FIJA.toISOString(),
      actualizada: FECHA_FIJA.toISOString(),
    });
  });

  test('CP-01 usa prioridad media y descripción vacía cuando no se indican', () => {
    const tarea = gestor.crear({ titulo: 'Comprar pan' });
    expect(tarea.prioridad).toBe('media');
    expect(tarea.descripcion).toBe('');
  });

  test('CP-02 consulta una tarea por su id', () => {
    gestor.crear({ titulo: 'Primera' });
    const segunda = gestor.crear({ titulo: 'Segunda' });
    expect(gestor.obtener(segunda.id)).toEqual(segunda);
  });

  test('CP-03 lista todas las tareas y filtra por estado', () => {
    gestor.crear({ titulo: 'A' });
    const b = gestor.crear({ titulo: 'B' });
    gestor.crear({ titulo: 'C' });
    gestor.actualizarEstado(b.id, 'en_progreso');

    expect(gestor.listar()).toHaveLength(3);
    expect(gestor.listar({ estado: 'pendiente' }).map((t) => t.titulo)).toEqual(['A', 'C']);
    expect(gestor.listar({ estado: 'en_progreso' }).map((t) => t.titulo)).toEqual(['B']);
    expect(gestor.listar({ estado: 'completada' })).toEqual([]);
  });

  test('CP-03 listar con un estado inválido lanza ErrorValidacion', () => {
    expect(() => gestor.listar({ estado: 'otro' })).toThrow(ErrorValidacion);
  });
});

describe('Actualizar estado', () => {
  test('CP-04 permite pendiente a en_progreso, a completada y reabrir a pendiente', () => {
    const { id } = gestor.crear({ titulo: 'Tarea' });
    expect(gestor.actualizarEstado(id, 'en_progreso').estado).toBe('en_progreso');
    expect(gestor.actualizarEstado(id, 'completada').estado).toBe('completada');
    expect(gestor.actualizarEstado(id, 'pendiente').estado).toBe('pendiente');
    expect(gestor.obtener(id).estado).toBe('pendiente');
  });

  test('CP-04 cambia la fecha de actualización pero no la de creación', () => {
    let hora = new Date('2026-12-01T10:00:00.000Z');
    const g = new GestorTareas(new AlmacenJSON(ruta), () => hora);
    const { id } = g.crear({ titulo: 'Tarea' });
    hora = new Date('2026-12-02T08:30:00.000Z');
    const cambiada = g.actualizarEstado(id, 'completada');
    expect(cambiada.creada).toBe('2026-12-01T10:00:00.000Z');
    expect(cambiada.actualizada).toBe('2026-12-02T08:30:00.000Z');
  });

  test('CN-10 rechaza transiciones no permitidas y el mismo estado', () => {
    const { id } = gestor.crear({ titulo: 'Tarea' });
    gestor.actualizarEstado(id, 'completada');
    expect(() => gestor.actualizarEstado(id, 'en_progreso')).toThrow(ErrorValidacion);
    expect(() => gestor.actualizarEstado(id, 'completada')).toThrow(ErrorValidacion);
    expect(gestor.obtener(id).estado).toBe('completada'); // no cambió
  });
});

describe('Eliminar', () => {
  test('CP-05 elimina una tarea existente y deja las demás', () => {
    const a = gestor.crear({ titulo: 'A' });
    const b = gestor.crear({ titulo: 'B' });
    const eliminada = gestor.eliminar(a.id);
    expect(eliminada.titulo).toBe('A');
    expect(gestor.listar().map((t) => t.id)).toEqual([b.id]);
    expect(() => gestor.obtener(a.id)).toThrow(ErrorNoEncontrado);
  });

  test('CN-13 un id eliminado no se vuelve a asignar', () => {
    gestor.crear({ titulo: 'A' });
    const b = gestor.crear({ titulo: 'B' });
    gestor.eliminar(b.id); // se elimina la última tarea (id 2)
    const c = gestor.crear({ titulo: 'C' });
    expect(c.id).toBe(3);
  });
});

describe('Errores por id', () => {
  test('CN-11 un id inexistente lanza ErrorNoEncontrado al consultar, actualizar y eliminar', () => {
    gestor.crear({ titulo: 'A' });
    expect(() => gestor.obtener(99)).toThrow(ErrorNoEncontrado);
    expect(() => gestor.actualizarEstado(99, 'completada')).toThrow(ErrorNoEncontrado);
    expect(() => gestor.eliminar(99)).toThrow(ErrorNoEncontrado);
    expect(gestor.listar()).toHaveLength(1);
  });

  test('CN-11 un id inválido se rechaza antes de buscar', () => {
    expect(() => gestor.obtener('1')).toThrow(ErrorValidacion);
    expect(() => gestor.eliminar(-3)).toThrow(ErrorValidacion);
    expect(() => gestor.actualizarEstado(1.5, 'completada')).toThrow(ErrorValidacion);
  });

  test('CN-11 si el estado es inválido se informa antes de buscar la tarea', () => {
    expect(() => gestor.actualizarEstado(99, 'inventado')).toThrow(ErrorValidacion);
  });
});

describe('Persistencia', () => {
  test('CP-06 las tareas se conservan al crear un gestor nuevo con el mismo archivo', () => {
    const a = gestor.crear({ titulo: 'Se guarda' });
    gestor.actualizarEstado(a.id, 'en_progreso');

    const otroGestor = new GestorTareas(new AlmacenJSON(ruta));
    const leida = otroGestor.obtener(a.id);
    expect(leida.titulo).toBe('Se guarda');
    expect(leida.estado).toBe('en_progreso');
    expect(otroGestor.crear({ titulo: 'Siguiente' }).id).toBe(2);
  });

  test('CP-06 los datos inválidos no llegan al archivo', () => {
    expect(() => gestor.crear({ titulo: '' })).toThrow(ErrorValidacion);
    expect(fs.existsSync(ruta)).toBe(false);
  });

  test('CP-06 el gestor no devuelve referencias a sus datos internos', () => {
    const creada = gestor.crear({ titulo: 'Original' });
    creada.titulo = 'Modificado afuera';
    expect(gestor.obtener(creada.id).titulo).toBe('Original');
  });
});
