// Guarda y lee los datos en un archivo JSON.
// Antes de reemplazar el archivo se guarda una copia de respaldo (.bak) para poder recuperarlo.
const fs = require('fs');
const path = require('path');
const { ErrorPersistencia } = require('./errores');

function datosVacios() {
  return { siguienteId: 1, tareas: [] };
}

function formatoValido(datos) {
  return datos !== null && typeof datos === 'object' && Number.isInteger(datos.siguienteId) && Array.isArray(datos.tareas);
}

class AlmacenJSON {
  constructor(ruta) {
    this.ruta = ruta;
    this.rutaRespaldo = ruta + '.bak';
    this.recuperado = false; // pasa a true cuando se restauró desde el respaldo
  }

  // Lee un archivo y comprueba que sea JSON con el formato esperado
  leerArchivo(ruta) {
    const datos = JSON.parse(fs.readFileSync(ruta, 'utf8'));
    if (!formatoValido(datos)) {
      throw new Error('El archivo no tiene el formato esperado');
    }
    return datos;
  }

  // Escribe en un archivo temporal y lo renombra, para no dejar el archivo a medias si algo falla
  escribirArchivo(ruta, datos) {
    const temporal = ruta + '.tmp';
    try {
      fs.mkdirSync(path.dirname(ruta), { recursive: true });
      fs.writeFileSync(temporal, JSON.stringify(datos, null, 2), 'utf8');
      fs.renameSync(temporal, ruta);
    } catch (error) {
      throw new ErrorPersistencia('No se pudo guardar el archivo de datos: ' + error.message, 'ERROR_ESCRITURA');
    }
  }

  cargar() {
    this.recuperado = false;
    if (!fs.existsSync(this.ruta)) {
      return datosVacios();
    }
    try {
      return this.leerArchivo(this.ruta);
    } catch (errorPrincipal) {
      if (fs.existsSync(this.rutaRespaldo)) {
        try {
          const respaldo = this.leerArchivo(this.rutaRespaldo);
          this.escribirArchivo(this.ruta, respaldo);
          this.recuperado = true;
          return respaldo;
        } catch (errorRespaldo) {
          // el respaldo tampoco sirve; se informa abajo
        }
      }
      throw new ErrorPersistencia(
        'El archivo de datos está dañado y no hay un respaldo válido: ' + this.ruta,
        'ARCHIVO_CORRUPTO'
      );
    }
  }

  guardar(datos) {
    // Solo se copia al respaldo si el archivo actual es válido; así un archivo dañado no pisa un buen respaldo
    if (fs.existsSync(this.ruta)) {
      try {
        this.leerArchivo(this.ruta);
        fs.copyFileSync(this.ruta, this.rutaRespaldo);
      } catch (error) {
        // archivo actual dañado: se conserva el respaldo anterior
      }
    }
    this.escribirArchivo(this.ruta, datos);
  }
}

module.exports = { AlmacenJSON };
