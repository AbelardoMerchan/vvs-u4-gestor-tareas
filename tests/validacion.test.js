const {
  validarNuevaTarea,
  validarId,
  validarEstado,
  validarPrioridad,
  MAX_TITULO,
  MAX_DESCRIPCION,
} = require('../src/validacion');
const { ErrorValidacion } = require('../src/errores');

describe('Validación de datos', () => {
  test('CN-07 rechaza títulos vacíos, solo espacios o que no son texto', () => {
    const invalidos = ['', '   ', undefined, null, 123, {}, ['a']];
    for (const titulo of invalidos) {
      expect(() => validarNuevaTarea({ titulo })).toThrow(ErrorValidacion);
    }
    expect(() => validarNuevaTarea(null)).toThrow(ErrorValidacion);
    expect(() => validarNuevaTarea('texto')).toThrow(ErrorValidacion);
  });

  test('CN-08 respeta los límites de longitud del título y de la descripción', () => {
    const t100 = 'a'.repeat(MAX_TITULO);
    const t101 = 'a'.repeat(MAX_TITULO + 1);
    const d500 = 'b'.repeat(MAX_DESCRIPCION);
    const d501 = 'b'.repeat(MAX_DESCRIPCION + 1);

    expect(validarNuevaTarea({ titulo: t100 }).titulo).toBe(t100);
    expect(() => validarNuevaTarea({ titulo: t101 })).toThrow(ErrorValidacion);
    expect(validarNuevaTarea({ titulo: 'x', descripcion: d500 }).descripcion).toBe(d500);
    expect(() => validarNuevaTarea({ titulo: 'x', descripcion: d501 })).toThrow(ErrorValidacion);
    // los espacios de los extremos no cuentan para el límite
    expect(validarNuevaTarea({ titulo: '  ' + t100 + '  ' }).titulo).toBe(t100);
  });

  test('CN-09 rechaza estado o prioridad fuera del catálogo', () => {
    expect(() => validarEstado('terminada')).toThrow(ErrorValidacion);
    expect(() => validarEstado('')).toThrow(ErrorValidacion);
    expect(() => validarEstado(undefined)).toThrow(ErrorValidacion);
    expect(validarEstado('en_progreso')).toBe('en_progreso');
    expect(() => validarPrioridad('urgente')).toThrow(ErrorValidacion);
    expect(() => validarNuevaTarea({ titulo: 'x', prioridad: 'urgente' })).toThrow(ErrorValidacion);
    expect(validarPrioridad(undefined)).toBe('media');
  });

  test('CN-12 rechaza ids inválidos: texto, cero, negativo y decimal', () => {
    for (const id of ['1', 'abc', 0, -1, 1.5, NaN, Infinity, null, undefined]) {
      expect(() => validarId(id)).toThrow(ErrorValidacion);
    }
    expect(validarId(1)).toBe(1);
    expect(validarId(250)).toBe(250);
  });
});
