// Errores propios de la aplicación, para poder distinguirlos de errores inesperados.

class ErrorValidacion extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = 'ErrorValidacion';
  }
}

class ErrorNoEncontrado extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = 'ErrorNoEncontrado';
  }
}

class ErrorPersistencia extends Error {
  constructor(mensaje, codigo) {
    super(mensaje);
    this.name = 'ErrorPersistencia';
    this.codigo = codigo;
  }
}

module.exports = { ErrorValidacion, ErrorNoEncontrado, ErrorPersistencia };
