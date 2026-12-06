// Ejecuta Jest con cobertura, guarda los resultados en evidencias/ y calcula las métricas.
// Se escribe con Node (en UTF-8) para que funcione igual en PowerShell, cmd, Linux y macOS.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const raiz = path.join(__dirname, '..');
const carpeta = path.join(raiz, 'evidencias');
fs.mkdirSync(carpeta, { recursive: true });

const jestBin = require.resolve('jest/bin/jest');
const args = [
  jestBin,
  '--runInBand',
  '--verbose',
  '--reporters=default',
  '--coverage',
  '--coverageReporters=text',
  '--coverageReporters=json-summary',
  '--coverageDirectory=' + path.join(carpeta, 'cobertura'),
  '--collectCoverageFrom=src/**/*.js',
  '--json',
  '--outputFile=' + path.join(carpeta, 'resultados-jest.json'),
];

const ejecucion = spawnSync(process.execPath, args, { cwd: raiz, encoding: 'utf8' });
const encabezado = '# Ejecución de las pruebas automatizadas - ' + new Date().toISOString() + '\n' +
  '# Node ' + process.version + ' en ' + process.platform + '\n\n';
fs.writeFileSync(path.join(carpeta, 'pruebas-ejecucion.txt'), encabezado + ejecucion.stdout + ejecucion.stderr, 'utf8');
process.stdout.write(ejecucion.stdout + ejecucion.stderr);

// Las pruebas fallidas no impiden calcular las métricas (justamente se quieren ver)
const metricas = spawnSync(process.execPath, [path.join(__dirname, 'metricas.js')], { cwd: raiz, encoding: 'utf8' });
process.stdout.write(metricas.stdout + metricas.stderr);
process.exitCode = ejecucion.status === 0 && metricas.status === 0 ? 0 : 1;
