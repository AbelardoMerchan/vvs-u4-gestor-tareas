// Calcula las métricas de calidad a partir de:
//   - docs/casos.json (casos planificados y estado de los manuales)
//   - evidencias/resultados-jest.json (resultados de las pruebas automatizadas)
//   - evidencias/cobertura/coverage-summary.json (cobertura de código)
//   - docs/defectos.json (defectos registrados)
// Uso: node scripts/metricas.js
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const leerJSON = (ruta) => JSON.parse(fs.readFileSync(path.join(raiz, ruta), 'utf8'));

function estadoCasos(casos, resultadosJest) {
  // Una prueba de Jest cuyo nombre empieza con un id de caso cuenta para ese caso.
  // El caso se aprueba solo si todas sus pruebas pasan.
  const porId = {};
  for (const suite of resultadosJest.testResults) {
    for (const prueba of suite.assertionResults) {
      const m = /^(C[PNRM]-\d+)/.exec(prueba.title);
      if (!m) continue;
      porId[m[1]] = porId[m[1]] || [];
      porId[m[1]].push(prueba.status);
    }
  }
  const estados = {};
  for (const caso of casos) {
    if (caso.automatizado) {
      const lista = porId[caso.id];
      if (!lista) estados[caso.id] = 'no_ejecutado';
      else estados[caso.id] = lista.every((s) => s === 'passed') ? 'aprobado' : 'fallido';
    } else {
      estados[caso.id] = caso.estado === 'pendiente' ? 'no_ejecutado' : caso.estado;
    }
  }
  return estados;
}

function calcular() {
  const casos = leerJSON('docs/casos.json');
  const jest = leerJSON('evidencias/resultados-jest.json');
  const defectos = leerJSON('docs/defectos.json');
  const cobertura = leerJSON('evidencias/cobertura/coverage-summary.json').total;
  const estados = estadoCasos(casos, jest);

  const contar = (e) => Object.values(estados).filter((x) => x === e).length;
  const planificados = casos.length;
  const aprobados = contar('aprobado');
  const fallidos = contar('fallido');
  const noEjecutados = contar('no_ejecutado');
  const ejecutados = aprobados + fallidos;

  const operaciones = ['crear', 'consultar', 'actualizar', 'eliminar'];
  const operacionesCubiertas = operaciones.filter((op) =>
    casos.some((c) => c.operacion === op && estados[c.id] === 'aprobado')
  );

  // Cobertura de requisitos: requisitos con evidencia aprobada / requisitos aplicables (RQ-01 a RQ-10).
  // RQ-10 (mantenibilidad) se evidencia con la cobertura de código, no con un caso.
  const requisitos = Array.from({ length: 10 }, (_, i) => 'RQ-' + String(i + 1).padStart(2, '0'));
  const expandir = (texto) => {
    const m = /^RQ-(\d+) a RQ-(\d+)$/.exec(texto);
    if (!m) return [texto];
    const lista = [];
    for (let i = Number(m[1]); i <= Number(m[2]); i++) lista.push('RQ-' + String(i).padStart(2, '0'));
    return lista;
  };
  const conEvidencia = new Set();
  for (const c of casos) {
    if (estados[c.id] === 'aprobado') expandir(c.requisito).forEach((r) => conEvidencia.add(r));
  }
  if (cobertura.statements.pct >= 80 && cobertura.lines.pct >= 80) conEvidencia.add('RQ-10');
  const requisitosSinEvidencia = requisitos.filter((r) => !conEvidencia.has(r));

  const severidades = ['crítica', 'alta', 'media', 'baja'];
  const abiertosPorSeveridad = {};
  for (const s of severidades) {
    abiertosPorSeveridad[s] = defectos.filter((d) => d.estado !== 'cerrado' && d.severidad === s).length;
  }

  const pct = (a, b) => (b === 0 ? 0 : Math.round((a / b) * 1000) / 10);
  const resultado = {
    estados,
    planificados,
    automatizados: casos.filter((c) => c.automatizado).length,
    ejecutados,
    aprobados,
    fallidos,
    noEjecutados,
    porcentajeAprobadosSobreEjecutados: pct(aprobados, ejecutados),
    porcentajeAprobadosSobrePlanificados: pct(aprobados, planificados),
    tasaEjecucion: pct(ejecutados, planificados), // en la Unidad 4 se llama "avance de ejecución"
    requisitosAplicables: requisitos.length,
    requisitosConEvidencia: requisitos.length - requisitosSinEvidencia.length,
    requisitosSinEvidencia,
    coberturaRequisitos: pct(requisitos.length - requisitosSinEvidencia.length, requisitos.length),
    operacionesCubiertas: operacionesCubiertas.length,
    porcentajeOperacionesCubiertas: pct(operacionesCubiertas.length, operaciones.length),
    defectosRegistrados: defectos.length,
    defectosCerrados: defectos.filter((d) => d.estado === 'cerrado').length,
    tasaResolucion: pct(defectos.filter((d) => d.estado === 'cerrado').length, defectos.length),
    defectosAbiertosPorSeveridad: abiertosPorSeveridad,
    cobertura: {
      sentencias: cobertura.statements.pct,
      ramas: cobertura.branches.pct,
      funciones: cobertura.functions.pct,
      lineas: cobertura.lines.pct,
    },
  };

  const abiertosCriticos = abiertosPorSeveridad['crítica'];
  resultado.criterios = [
    { id: 'CA-1', texto: 'Operaciones básicas cubiertas = 100 %', valor: resultado.porcentajeOperacionesCubiertas + ' %', cumple: resultado.porcentajeOperacionesCubiertas === 100 },
    { id: 'CA-2', texto: 'Defectos críticos abiertos = 0', valor: String(abiertosCriticos), cumple: abiertosCriticos === 0 },
    { id: 'CA-3', texto: 'Casos aprobados >= 80 % de los ejecutados', valor: resultado.porcentajeAprobadosSobreEjecutados + ' %', cumple: resultado.porcentajeAprobadosSobreEjecutados >= 80 },
    { id: 'CA-4', texto: 'Tasa de ejecución >= 90 %', valor: resultado.tasaEjecucion + ' %', cumple: resultado.tasaEjecucion >= 90 },
    { id: 'CA-5', texto: 'Cobertura de sentencias y líneas >= 80 %', valor: resultado.cobertura.sentencias + ' % / ' + resultado.cobertura.lineas + ' %', cumple: resultado.cobertura.sentencias >= 80 && resultado.cobertura.lineas >= 80 },
  ];
  const cumplidos = resultado.criterios.filter((c) => c.cumple).length;
  resultado.cumplimiento = pct(cumplidos, resultado.criterios.length);
  resultado.criteriosCumplidos = cumplidos;
  return resultado;
}

function texto(r) {
  const l = [];
  l.push('MÉTRICAS DE CALIDAD - Gestor de tareas');
  l.push('');
  l.push('Casos planificados: ' + r.planificados + ' (automatizados: ' + r.automatizados + ')');
  l.push('Casos ejecutados: ' + r.ejecutados + ' | aprobados: ' + r.aprobados + ' | fallidos: ' + r.fallidos + ' | no ejecutados: ' + r.noEjecutados);
  l.push('Porcentaje de casos aprobados (sobre ejecutados): ' + r.porcentajeAprobadosSobreEjecutados + ' %');
  l.push('Porcentaje de casos aprobados (sobre planificados): ' + r.porcentajeAprobadosSobrePlanificados + ' %');
  l.push('Tasa o avance de ejecución (ejecutados / planificados): ' + r.tasaEjecucion + ' %');
  l.push('Cobertura de requisitos (requisitos con evidencia / aplicables): ' + r.requisitosConEvidencia + ' de ' + r.requisitosAplicables + ' (' + r.coberturaRequisitos + ' %)');
  l.push('Cumplimiento (criterios satisfechos / aplicables): ' + r.criteriosCumplidos + ' de ' + r.criterios.length + ' (' + r.cumplimiento + ' %)');
  l.push('Operaciones básicas cubiertas: ' + r.operacionesCubiertas + ' de 4 (' + r.porcentajeOperacionesCubiertas + ' %)');
  l.push('');
  const d = r.defectosAbiertosPorSeveridad;
  l.push('Defectos registrados: ' + r.defectosRegistrados + ' | cerrados: ' + r.defectosCerrados);
  l.push('Tasa de resolución (cerrados / registrados): ' + r.tasaResolucion + ' %');
  l.push('Defectos abiertos por severidad: crítica ' + d['crítica'] + ', alta ' + d.alta + ', media ' + d.media + ', baja ' + d.baja);
  l.push('');
  l.push('Cobertura de código (src/): sentencias ' + r.cobertura.sentencias + ' %, ramas ' + r.cobertura.ramas + ' %, funciones ' + r.cobertura.funciones + ' %, líneas ' + r.cobertura.lineas + ' %');
  l.push('');
  l.push('Criterios de aceptación:');
  for (const c of r.criterios) {
    l.push('  ' + c.id + ' ' + c.texto + ' -> ' + c.valor + ' -> ' + (c.cumple ? 'CUMPLE' : 'NO CUMPLE'));
  }
  l.push('');
  l.push('Estado por caso:');
  for (const [id, e] of Object.entries(r.estados)) l.push('  ' + id + ': ' + e);
  return l.join('\n') + '\n';
}

if (require.main === module) {
  const r = calcular();
  const salida = texto(r);
  process.stdout.write(salida);
  fs.writeFileSync(path.join(raiz, 'evidencias', 'metricas.txt'), salida, 'utf8');
  fs.writeFileSync(path.join(raiz, 'evidencias', 'metricas.json'), JSON.stringify(r, null, 2), 'utf8');
}

module.exports = { calcular, texto };
