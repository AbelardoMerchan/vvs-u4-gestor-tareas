const fs = require('fs');
const os = require('os');
const path = require('path');
const { AlmacenJSON } = require('../src/almacen');
const { ErrorPersistencia } = require('../src/errores');

let carpeta;
let ruta;

beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'almacen-'));
  ruta = path.join(carpeta, 'tareas.json');
});

afterEach(() => {
  fs.rmSync(carpeta, { recursive: true, force: true });
});

const datosEjemplo = (titulo) => ({
  siguienteId: 2,
  tareas: [{ id: 1, titulo, descripcion: '', prioridad: 'media', estado: 'pendiente' }],
});

describe('Almacén JSON', () => {
  test('CR-16 si el archivo no existe empieza con una lista vacía', () => {
    const almacen = new AlmacenJSON(ruta);
    expect(almacen.cargar()).toEqual({ siguienteId: 1, tareas: [] });
    expect(fs.existsSync(ruta)).toBe(false); // leer no crea el archivo
  });

  test('CR-14 con el archivo dañado y un respaldo válido restaura los datos', () => {
    const almacen = new AlmacenJSON(ruta);
    almacen.guardar(datosEjemplo('primera versión'));
    almacen.guardar(datosEjemplo('segunda versión')); // ahora el respaldo guarda la primera

    fs.writeFileSync(ruta, '{ esto no es json', 'utf8'); // se daña el archivo principal

    const recuperados = almacen.cargar();
    expect(recuperados.tareas[0].titulo).toBe('primera versión');
    expect(almacen.recuperado).toBe(true);
    // el archivo principal quedó reparado
    expect(JSON.parse(fs.readFileSync(ruta, 'utf8')).tareas[0].titulo).toBe('primera versión');
  });

  test('CR-15 con el archivo y el respaldo dañados informa el error y no sobrescribe nada', () => {
    const almacen = new AlmacenJSON(ruta);
    fs.writeFileSync(ruta, 'dañado 1', 'utf8');
    fs.writeFileSync(ruta + '.bak', 'dañado 2', 'utf8');

    let error;
    try {
      almacen.cargar();
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ErrorPersistencia);
    expect(error.codigo).toBe('ARCHIVO_CORRUPTO');
    expect(fs.readFileSync(ruta, 'utf8')).toBe('dañado 1');
    expect(fs.readFileSync(ruta + '.bak', 'utf8')).toBe('dañado 2');
  });

  test('CR-15 un archivo con JSON válido pero formato incorrecto también se considera dañado', () => {
    const almacen = new AlmacenJSON(ruta);
    fs.writeFileSync(ruta, JSON.stringify({ otraCosa: true }), 'utf8');
    expect(() => almacen.cargar()).toThrow(ErrorPersistencia);
  });

  test('CR-14 guardar con el archivo principal dañado no pisa un respaldo bueno', () => {
    const almacen = new AlmacenJSON(ruta);
    almacen.guardar(datosEjemplo('versión buena'));
    almacen.guardar(datosEjemplo('versión nueva')); // respaldo = versión buena
    fs.writeFileSync(ruta, 'dañado', 'utf8');

    almacen.guardar(datosEjemplo('versión después del daño'));

    const respaldo = JSON.parse(fs.readFileSync(ruta + '.bak', 'utf8'));
    expect(respaldo.tareas[0].titulo).toBe('versión buena');
  });

  test('no deja archivos temporales después de guardar', () => {
    const almacen = new AlmacenJSON(ruta);
    almacen.guardar(datosEjemplo('x'));
    expect(fs.existsSync(ruta + '.tmp')).toBe(false);
  });

  test('un error al escribir se informa como ErrorPersistencia', () => {
    // la "carpeta" de destino es en realidad un archivo, así que no se puede crear
    const archivoComoCarpeta = path.join(carpeta, 'archivo.txt');
    fs.writeFileSync(archivoComoCarpeta, 'x', 'utf8');
    const almacen = new AlmacenJSON(path.join(archivoComoCarpeta, 'tareas.json'));
    expect(() => almacen.guardar(datosEjemplo('x'))).toThrow(ErrorPersistencia);
  });
});
