// Operaciones del gestor de tareas: crear, consultar, actualizar estado y eliminar.
const { ErrorNoEncontrado } = require('./errores');
const {
  validarNuevaTarea,
  validarId,
  validarEstado,
  validarTransicion,
} = require('./validacion');

class GestorTareas {
  // El reloj se puede cambiar en las pruebas para tener fechas predecibles
  constructor(almacen, reloj = () => new Date()) {
    this.almacen = almacen;
    this.reloj = reloj;
  }

  crear(datos) {
    const validos = validarNuevaTarea(datos);
    const datosActuales = this.almacen.cargar();
    const ahora = this.reloj().toISOString();
    const tarea = {
      id: datosActuales.siguienteId,
      titulo: validos.titulo,
      descripcion: validos.descripcion,
      prioridad: validos.prioridad,
      estado: 'pendiente',
      creada: ahora,
      actualizada: ahora,
    };
    datosActuales.tareas.push(tarea);
    datosActuales.siguienteId += 1;
    this.almacen.guardar(datosActuales);
    return { ...tarea };
  }

  obtener(id) {
    validarId(id);
    const tarea = this.almacen.cargar().tareas.find((t) => t.id === id);
    if (!tarea) {
      throw new ErrorNoEncontrado('No existe una tarea con id ' + id);
    }
    return { ...tarea };
  }

  listar(filtro = {}) {
    let tareas = this.almacen.cargar().tareas;
    if (filtro.estado !== undefined) {
      validarEstado(filtro.estado);
      tareas = tareas.filter((t) => t.estado === filtro.estado);
    }
    return tareas.map((t) => ({ ...t }));
  }

  actualizarEstado(id, nuevoEstado) {
    validarId(id);
    validarEstado(nuevoEstado);
    const datosActuales = this.almacen.cargar();
    const tarea = datosActuales.tareas.find((t) => t.id === id);
    if (!tarea) {
      throw new ErrorNoEncontrado('No existe una tarea con id ' + id);
    }
    validarTransicion(tarea.estado, nuevoEstado);
    tarea.estado = nuevoEstado;
    tarea.actualizada = this.reloj().toISOString();
    this.almacen.guardar(datosActuales);
    return { ...tarea };
  }

  eliminar(id) {
    validarId(id);
    const datosActuales = this.almacen.cargar();
    const posicion = datosActuales.tareas.findIndex((t) => t.id === id);
    if (posicion === -1) {
      throw new ErrorNoEncontrado('No existe una tarea con id ' + id);
    }
    const [eliminada] = datosActuales.tareas.splice(posicion, 1);
    this.almacen.guardar(datosActuales);
    return { ...eliminada };
  }
}

module.exports = { GestorTareas };
