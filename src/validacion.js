// Reglas de validación de los datos de una tarea.
const { ErrorValidacion } = require('./errores');

const ESTADOS = ['pendiente', 'en_progreso', 'completada'];
const PRIORIDADES = ['baja', 'media', 'alta'];
const MAX_TITULO = 100;
const MAX_DESCRIPCION = 500;

// Para cada estado, a cuáles se puede pasar
const TRANSICIONES = {
  pendiente: ['en_progreso', 'completada'],
  en_progreso: ['pendiente', 'completada'],
  completada: ['pendiente'],
};

function validarTitulo(titulo) {
  if (typeof titulo !== 'string') {
    throw new ErrorValidacion('El título debe ser un texto');
  }
  const limpio = titulo.trim();
  if (limpio === '') {
    throw new ErrorValidacion('El título no puede estar vacío');
  }
  if (limpio.length > MAX_TITULO) {
    throw new ErrorValidacion('El título no puede tener más de ' + MAX_TITULO + ' caracteres');
  }
  return limpio;
}

function validarDescripcion(descripcion) {
  if (descripcion === undefined || descripcion === null) {
    return '';
  }
  if (typeof descripcion !== 'string') {
    throw new ErrorValidacion('La descripción debe ser un texto');
  }
  const limpia = descripcion.trim();
  if (limpia.length > MAX_DESCRIPCION) {
    throw new ErrorValidacion('La descripción no puede tener más de ' + MAX_DESCRIPCION + ' caracteres');
  }
  return limpia;
}

function validarPrioridad(prioridad) {
  if (prioridad === undefined) {
    return 'media';
  }
  if (!PRIORIDADES.includes(prioridad)) {
    throw new ErrorValidacion('La prioridad debe ser una de: ' + PRIORIDADES.join(', '));
  }
  return prioridad;
}

function validarId(id) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErrorValidacion('El id debe ser un número entero positivo');
  }
  return id;
}

function validarEstado(estado) {
  if (!ESTADOS.includes(estado)) {
    throw new ErrorValidacion('El estado debe ser uno de: ' + ESTADOS.join(', '));
  }
  return estado;
}

function validarTransicion(actual, nuevo) {
  if (!TRANSICIONES[actual].includes(nuevo)) {
    throw new ErrorValidacion('No se puede pasar de "' + actual + '" a "' + nuevo + '"');
  }
}

function validarNuevaTarea(datos) {
  if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new ErrorValidacion('Los datos de la tarea deben ser un objeto');
  }
  return {
    titulo: validarTitulo(datos.titulo),
    descripcion: validarDescripcion(datos.descripcion),
    prioridad: validarPrioridad(datos.prioridad),
  };
}

module.exports = {
  ESTADOS,
  PRIORIDADES,
  MAX_TITULO,
  MAX_DESCRIPCION,
  TRANSICIONES,
  validarTitulo,
  validarDescripcion,
  validarPrioridad,
  validarId,
  validarEstado,
  validarTransicion,
  validarNuevaTarea,
};
