// Interfaz de línea de comandos del gestor de tareas.
const path = require('path');
const { AlmacenJSON } = require('./almacen');
const { GestorTareas } = require('./gestor');
const { ErrorValidacion, ErrorNoEncontrado, ErrorPersistencia } = require('./errores');

const AYUDA = [
  'Uso: node src/cli.js <comando> [argumentos]',
  '',
  'Comandos:',
  '  crear "<título>" [--descripcion "<texto>"] [--prioridad baja|media|alta]',
  '  listar [pendiente|en_progreso|completada]',
  '  ver <id>',
  '  estado <id> <pendiente|en_progreso|completada>',
  '  eliminar <id>',
  '',
  'El archivo de datos es ./datos/tareas.json o el que indique la variable TAREAS_ARCHIVO.',
].join('\n');

function formatear(tarea) {
  return '#' + tarea.id + ' [' + tarea.estado + '] (' + tarea.prioridad + ') ' + tarea.titulo;
}

function leerOpciones(args) {
  const posicionales = [];
  const opciones = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const nombre = args[i].slice(2);
      if (nombre !== 'descripcion' && nombre !== 'prioridad') {
        throw new ErrorValidacion('Opción desconocida: ' + args[i]);
      }
      if (i + 1 >= args.length) {
        throw new ErrorValidacion('Falta el valor de ' + args[i]);
      }
      opciones[nombre] = args[i + 1];
      i++;
    } else {
      posicionales.push(args[i]);
    }
  }
  return { posicionales, opciones };
}

function leerId(texto) {
  if (texto === undefined) {
    throw new ErrorValidacion('Falta el id de la tarea');
  }
  return /^\d+$/.test(texto) ? Number(texto) : NaN;
}

// Devuelve el texto que se debe mostrar. Si hay un error, lo lanza.
function ejecutar(argumentos, gestor) {
  const [comando, ...resto] = argumentos;
  switch (comando) {
    case 'crear': {
      const { posicionales, opciones } = leerOpciones(resto);
      if (posicionales.length !== 1) {
        throw new ErrorValidacion('Indica el título entre comillas');
      }
      const tarea = gestor.crear({
        titulo: posicionales[0],
        descripcion: opciones.descripcion,
        prioridad: opciones.prioridad,
      });
      return 'Tarea creada: ' + formatear(tarea);
    }
    case 'listar': {
      const tareas = gestor.listar(resto[0] === undefined ? {} : { estado: resto[0] });
      return tareas.length === 0 ? 'No hay tareas' : tareas.map(formatear).join('\n');
    }
    case 'ver': {
      const t = gestor.obtener(leerId(resto[0]));
      return [
        formatear(t),
        'Descripción: ' + (t.descripcion || '(sin descripción)'),
        'Creada: ' + t.creada,
        'Actualizada: ' + t.actualizada,
      ].join('\n');
    }
    case 'estado': {
      if (resto.length !== 2) {
        throw new ErrorValidacion('Uso: estado <id> <nuevo estado>');
      }
      return 'Estado actualizado: ' + formatear(gestor.actualizarEstado(leerId(resto[0]), resto[1]));
    }
    case 'eliminar':
      return 'Tarea eliminada: ' + formatear(gestor.eliminar(leerId(resto[0])));
    default:
      throw new ErrorValidacion(
        comando === undefined ? 'Falta el comando\n\n' + AYUDA : 'Comando desconocido: ' + comando + '\n\n' + AYUDA
      );
  }
}

function principal() {
  const ruta = process.env.TAREAS_ARCHIVO || path.join(process.cwd(), 'datos', 'tareas.json');
  const gestor = new GestorTareas(new AlmacenJSON(ruta));
  try {
    console.log(ejecutar(process.argv.slice(2), gestor));
  } catch (error) {
    const esperado =
      error instanceof ErrorValidacion || error instanceof ErrorNoEncontrado || error instanceof ErrorPersistencia;
    console.error('Error: ' + error.message);
    process.exitCode = esperado ? 1 : 2;
  }
}

if (require.main === module) {
  principal();
}

module.exports = { ejecutar, formatear };
