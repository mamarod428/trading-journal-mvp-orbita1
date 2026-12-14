const formatoDecimal = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});

const formatoEntero = new Intl.NumberFormat('es-ES', {
  maximumFractionDigits: 0
});

const formatoFechaLarga = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
});

const formatoFechaCorta = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short'
});

import { crear, actualizar } from './almacen.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const COLECCION_SESIONES = 'sesiones';
let instantaneaFormularioSesion = null;
let disparadorModalSesion = null;
let disparadorDetalleSesion = null;

/* Serializa los controles con nombre y los chips con aria-pressed para
 * detectar cambios reales sin depender de eventos input/change. */
function serializarEstadoFormulario(form) {
  const partes = [];

  Array.from(form.elements).forEach(function (elemento) {
    if (!elemento.name) {
      return;
    }
    if (elemento.type === 'radio' || elemento.type === 'checkbox') {
      partes.push(elemento.name + '=' + elemento.value + ':' + (elemento.checked ? '1' : '0'));
      return;
    }
    partes.push(elemento.name + '=' + elemento.value);
  });

  form.querySelectorAll('.chip').forEach(function (chip) {
    if (chip.matches('input[type="checkbox"], input[type="radio"]')) {
      return;
    }
    if (chip.querySelector('input[type="checkbox"][name], input[type="radio"][name]')) {
      return;
    }
    if (!chip.hasAttribute('aria-pressed')) {
      return;
    }
    partes.push('chip=' + chip.getAttribute('aria-pressed') + ':' + chip.textContent.trim());
  });

  return partes.join('|');
}

function hayCambiosSesion() {
  const form = document.querySelector('#session-form');
  if (!form || instantaneaFormularioSesion === null) {
    return false;
  }
  return serializarEstadoFormulario(form) !== instantaneaFormularioSesion;
}

function enfocarDisparadorModalSesion() {
  const disparador = disparadorModalSesion;
  disparadorModalSesion = null;

  if (!disparador || typeof disparador.focus !== 'function' || disparador.isConnected === false) {
    return;
  }
  if (disparador.closest('[hidden]') || disparador.closest('dialog:not([open])')) {
    return;
  }
  disparador.focus();
}

function buscarCuenta(cuentas, cuentaId) {
  return cuentas.find(function (c) {
    return Number(c.id) === Number(cuentaId);
  });
}

function obtenerNumeroR(sesion) {
  if (typeof sesion.resultadoR === 'number' && !Number.isNaN(sesion.resultadoR)) {
    return sesion.resultadoR;
  }
  const valor = Number(String(sesion.resultado || '0').replace('R', '').replace(',', '.'));
  return Number.isNaN(valor) ? 0 : valor;
}

function formatearR(valor) {
  const signo = valor > 0 ? '+' : '';
  return signo + formatoDecimal.format(valor) + '\u00A0R';
}

function formatearPorcentaje(valor, conDecimal = true) {
  const texto = conDecimal ? formatoDecimal.format(valor) : formatoEntero.format(valor);
  return texto + ' %';
}

function formatearEuros(valor) {
  return formatoEntero.format(valor) + ' €';
}

function obtenerPartesFecha(fechaISO) {
  if (typeof fechaISO !== 'string' || fechaISO.trim() === '') {
    return null;
  }

  const limpia = fechaISO.split('T')[0].trim();
  const partes = limpia.split('-').map(Number);
  if (partes.length !== 3) {
    return null;
  }

  const [anio, mes, dia] = partes;
  if (!Number.isInteger(anio) || !Number.isInteger(mes) || !Number.isInteger(dia)) {
    return null;
  }
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return null;
  }

  return { anio, mes, dia };
}

function formatearFechaLarga(fechaISO) {
  const partes = obtenerPartesFecha(fechaISO);
  if (!partes) {
    return 'Sin fecha';
  }
  return formatoFechaLarga.format(new Date(partes.anio, partes.mes - 1, partes.dia));
}

function obtenerFechaHoyISO() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function obtenerMesInicialCalendario(listaSesiones) {
  const sesiones = Array.isArray(listaSesiones) ? listaSesiones : [];
  let ultima = null;

  sesiones.forEach(function (sesion) {
    const partes = obtenerPartesFecha(sesion?.fecha);
    if (!partes) {
      return;
    }
    if (!ultima || sesion.fecha > ultima.fecha) {
      ultima = {
        fecha: sesion.fecha,
        anio: partes.anio,
        mes: partes.mes - 1
      };
    }
  });

  if (ultima) {
    return { anio: ultima.anio, mes: ultima.mes };
  }

  const hoy = new Date();
  return { anio: hoy.getFullYear(), mes: hoy.getMonth() };
}

function obtenerEstadoDisciplinar(sesion) {
  if (sesion.dentroPlan === false || Number(sesion.infracciones) > 0) {
    return { clave: 'infraccion', etiqueta: 'Infracción', tag: 'status-tag--error', celda: 'day-cell--violation' };
  }
  return { clave: 'optimo', etiqueta: 'Plan cumplido', tag: 'status-tag--success', celda: 'day-cell--success' };
}

function sincronizarPanelInfraccion() {
  const seleccionado = document.querySelector('input[name="planCompliance"]:checked');
  const panel = document.querySelector('#violation-reasons');
  const inputInfracciones = document.querySelector('#session-violation-count');
  if (!seleccionado || !panel) return;

  const esInfraccion = seleccionado.value === 'infraccion';
  panel.hidden = !esInfraccion;

  if (inputInfracciones) {
    inputInfracciones.disabled = !esInfraccion;
    if (esInfraccion && Number(inputInfracciones.value) < 1) {
      inputInfracciones.value = '1';
    }
  }
}

function mostrarEstadoSesion(texto, tipo = '') {
  const estado = document.querySelector('#session-status');
  if (!estado) {
    return;
  }
  estado.className = tipo ? 'alert alert--' + tipo : 'alert';
  estado.textContent = texto;
}

function obtenerIdEdicionSesion() {
  const campo = document.querySelector('#session-record-id');
  if (!campo) {
    return '';
  }
  return String(campo.value || '').trim();
}

function leerMotivosSesion(form) {
  return Array.from(form.querySelectorAll('input[name="reasons"]:checked')).map(function (input) {
    return input.value;
  });
}

function formatearResultadoSesion(valor) {
  const signo = valor > 0 ? '+' : '';
  return signo + String(valor) + 'R';
}

function construirPayloadSesion(form) {
  const fecha = form.querySelector('#session-date').value;
  const cuentaValor = form.querySelector('#session-account').value;
  const resultadoTexto = String(form.querySelector('#session-risk-result').value || '').trim().replace(',', '.');
  const resultadoR = Number(resultadoTexto);
  const dentroPlan = form.querySelector('input[name="planCompliance"]:checked')?.value !== 'infraccion';
  const notas = form.querySelector('#session-notes').value.trim();
  const cuentaIdNumero = Number(cuentaValor);
  const cuentaId = Number.isFinite(cuentaIdNumero) && cuentaValor !== '' ? cuentaIdNumero : cuentaValor;
  const dia = Number(fecha.split('-')[2]);

  const payload = {
    fecha: fecha,
    dia: Number.isFinite(dia) ? dia : null,
    cuentaId: cuentaId,
    resultado: formatearResultadoSesion(resultadoR),
    resultadoR: resultadoR,
    dentroPlan: dentroPlan,
    infracciones: 0,
    motivos: [],
    resumen: notas
  };

  if (!dentroPlan) {
    const motivos = leerMotivosSesion(form);
    const infraccionesValor = Number(form.querySelector('#session-violation-count').value);
    const infracciones = Number.isFinite(infraccionesValor) && infraccionesValor > 0
      ? Math.floor(infraccionesValor)
      : 1;
    payload.infracciones = infracciones;
    payload.motivos = motivos;
  }

  return payload;
}

function validarFormularioSesion(form) {
  const fecha = form.querySelector('#session-date').value;
  const cuenta = form.querySelector('#session-account').value;
  const resultadoTexto = String(form.querySelector('#session-risk-result').value || '').trim();

  if (!fecha) {
    mostrarEstadoSesion('Selecciona la fecha de la jornada.', 'error');
    form.querySelector('#session-date').focus();
    return false;
  }
  if (!cuenta) {
    mostrarEstadoSesion('Selecciona la cuenta operada.', 'error');
    form.querySelector('#session-account').focus();
    return false;
  }
  if (resultadoTexto === '' || Number.isNaN(Number(resultadoTexto.replace(',', '.')))) {
    mostrarEstadoSesion('Indica un resultado neto válido en R.', 'error');
    form.querySelector('#session-risk-result').focus();
    return false;
  }
  return true;
}

function abrirModalSesion(fechaISO = null, sesion = null, disparador = null) {
  const dialog = document.querySelector('#session-dialog');
  const form = document.querySelector('#session-form');
  const titulo = document.querySelector('#session-dialog-title');
  const subtitulo = document.querySelector('#session-dialog-subtitle');
  const campoId = document.querySelector('#session-record-id');
  if (!dialog || !form) return;

  form.reset();
  if (campoId) {
    campoId.value = '';
  }
  mostrarEstadoSesion('');

  if (sesion) {
    const est = obtenerEstadoDisciplinar(sesion);
    if (campoId) {
      campoId.value = String(sesion.id ?? '');
    }
    document.querySelector('#session-date').value = sesion.fecha;
    document.querySelector('#session-account').value = String(sesion.cuentaId);
    document.querySelector('#session-risk-result').value = String(obtenerNumeroR(sesion));
    document.querySelector('#session-violation-count').value = String(Math.max(1, Number(sesion.infracciones) || 1));
    document.querySelector('#session-notes').value = sesion.resumen || '';

    const radio = form.querySelector('input[name="planCompliance"][value="' + est.clave + '"]');
    if (radio) radio.checked = true;

    const motivos = Array.isArray(sesion.motivos) ? sesion.motivos : [];
    form.querySelectorAll('input[name="reasons"]').forEach(function (input) {
      input.checked = motivos.includes(input.value);
    });

    titulo.textContent = 'Editar jornada';
    subtitulo.textContent = formatearFechaLarga(sesion.fecha);
  } else {
    const fechaNueva = fechaISO || obtenerFechaHoyISO();
    document.querySelector('#session-date').value = fechaNueva;
    titulo.textContent = 'Registrar jornada';
    subtitulo.textContent = formatearFechaLarga(fechaNueva);
  }

  sincronizarPanelInfraccion();

  const activo = document.activeElement;
  disparadorModalSesion = disparador || (activo && activo !== document.body ? activo : null);
  instantaneaFormularioSesion = serializarEstadoFormulario(form);
  dialog.showModal();
}

function crearTarjetaSesion(sesion, listaCuentas) {
  const cuenta = buscarCuenta(listaCuentas, sesion.cuentaId);
  const estado = obtenerEstadoDisciplinar(sesion);
  const resultado = obtenerNumeroR(sesion);

  const li = document.createElement('li');
  const article = document.createElement('article');
  article.classList.add('card', 'session-card');

  const header = document.createElement('header');
  header.classList.add('session-card__header');

  const titulo = document.createElement('h3');
  titulo.classList.add('session-card__date');
  titulo.textContent = formatearFechaLarga(sesion.fecha);

  const etiqueta = document.createElement('span');
  etiqueta.classList.add('status-tag', estado.tag);
  etiqueta.textContent = estado.etiqueta;

  header.appendChild(titulo);
  header.appendChild(etiqueta);

  const metricas = document.createElement('div');
  metricas.classList.add('session-card__metric');

  const pResultado = document.createElement('p');
  pResultado.classList.add(
    'session-card__result',
    resultado >= 0 ? 'session-card__result--positive' : 'session-card__result--negative'
  );
  pResultado.textContent = formatearR(resultado);

  metricas.appendChild(pResultado);

  article.appendChild(header);
  article.appendChild(metricas);

  if (sesion.resumen) {
    const nota = document.createElement('p');
    nota.classList.add('session-card__note');
    nota.textContent = sesion.resumen;
    article.appendChild(nota);
  }

  const footer = document.createElement('footer');
  footer.classList.add('session-card__footer');

  const pCuenta = document.createElement('p');
  pCuenta.classList.add('session-card__account');
  pCuenta.textContent = cuenta ? cuenta.nombre : 'Sin cuenta';

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.classList.add('button', 'button--ghost', 'session-card__action');
  boton.textContent = 'Ver ficha';

  boton.addEventListener('click', function () {
    abrirDetalleSesion(sesion, listaCuentas);
  });

  footer.appendChild(pCuenta);
  footer.appendChild(boton);
  article.appendChild(footer);
  li.appendChild(article);
  return li;
}

export function abrirDetalleSesion(sesion, cuentas, fechaVacia = null) {
  const dialog = document.querySelector('#detail-dialog');
  const titulo = document.querySelector('#dialog-title');
  const contenido = document.querySelector('#detail-dialog-content');
  if (!dialog || !contenido) return;

  const activo = document.activeElement;
  disparadorDetalleSesion = activo && activo !== document.body ? activo : null;
  contenido.textContent = '';

  if (!sesion) {
    titulo.textContent = formatearFechaLarga(fechaVacia);

    const cabecera = document.createElement('div');
    cabecera.classList.add('dialog__summary');
    const etiqueta = document.createElement('span');
    etiqueta.classList.add('status-tag', 'status-tag--neutral');
    etiqueta.textContent = 'Sin registro';
    cabecera.appendChild(etiqueta);

    const texto = document.createElement('p');
    texto.classList.add('card__meta');
    texto.textContent = 'No hay ninguna jornada anotada para este día.';

    const pie = document.createElement('div');
    pie.classList.add('dialog__actions');
    const btnRegistrar = document.createElement('button');
    btnRegistrar.type = 'button';
    btnRegistrar.classList.add('button');
    const iconoPlus = document.createElement('span');
    iconoPlus.classList.add('icon', 'icon--plus', 'icon--sm');
    iconoPlus.setAttribute('aria-hidden', 'true');
    const textoBtnRegistrar = document.createElement('span');
    textoBtnRegistrar.textContent = 'Registrar jornada';
    btnRegistrar.appendChild(iconoPlus);
    btnRegistrar.appendChild(textoBtnRegistrar);
    btnRegistrar.addEventListener('click', function () {
      dialog.close();
      abrirModalSesion(fechaVacia, null, disparadorDetalleSesion);
    });

    pie.appendChild(btnRegistrar);
    contenido.appendChild(cabecera);
    contenido.appendChild(texto);
    contenido.appendChild(pie);
    dialog.showModal();
    return;
  }

  const cuenta = buscarCuenta(cuentas, sesion.cuentaId);
  const estado = obtenerEstadoDisciplinar(sesion);
  titulo.textContent = formatearFechaLarga(sesion.fecha);

  const cabecera = document.createElement('div');
  cabecera.classList.add('dialog__summary');

  const bloqueResultado = document.createElement('div');
  bloqueResultado.classList.add('dialog__metric');
  const etiquetaResultado = document.createElement('span');
  etiquetaResultado.classList.add('dialog__metric-label');
  etiquetaResultado.textContent = 'Resultado neto';
  const resultado = document.createElement('strong');
  resultado.classList.add('dialog__result');
  resultado.textContent = formatearR(obtenerNumeroR(sesion));
  bloqueResultado.appendChild(etiquetaResultado);
  bloqueResultado.appendChild(resultado);

  const bloqueDisciplina = document.createElement('div');
  bloqueDisciplina.classList.add('dialog__metric');
  const etiquetaDisciplina = document.createElement('span');
  etiquetaDisciplina.classList.add('dialog__metric-label');
  etiquetaDisciplina.textContent = 'Disciplina';
  const estadoTag = document.createElement('span');
  estadoTag.classList.add('status-tag', estado.tag);
  estadoTag.textContent = estado.etiqueta;
  bloqueDisciplina.appendChild(etiquetaDisciplina);
  bloqueDisciplina.appendChild(estadoTag);

  cabecera.appendChild(bloqueResultado);
  cabecera.appendChild(bloqueDisciplina);
  contenido.appendChild(cabecera);

  const lista = document.createElement('dl');
  lista.classList.add('detail-grid');

  const campos = [
    {
      etiqueta: 'Cuenta operada',
      valor: cuenta ? cuenta.nombre : 'Sin cuenta'
    },
    {
      etiqueta: 'Reglas de cuenta',
      valor: cuenta
        ? formatoEntero.format(cuenta.limiteDiario) + '\u00A0€ / día · ' + formatoEntero.format(cuenta.drawdownMax) + '\u00A0% máx.'
        : 'Sin reglas definidas'
    }
  ];

  if (estado.clave === 'infraccion') {
    campos.push({
      etiqueta: 'Infracciones',
      valor: formatoEntero.format(Math.max(1, Number(sesion.infracciones) || 1))
    });
  }

  campos.forEach(function (campo) {
    const item = document.createElement('div');
    item.classList.add('detail-grid__item');
    const dt = document.createElement('dt');
    dt.textContent = campo.etiqueta;
    const dd = document.createElement('dd');
    dd.textContent = campo.valor;
    item.appendChild(dt);
    item.appendChild(dd);
    lista.appendChild(item);
  });

  contenido.appendChild(lista);

  if (sesion.resumen) {
    const notas = document.createElement('div');
    notas.classList.add('detail-notes');

    const etiquetaNotas = document.createElement('p');
    etiquetaNotas.classList.add('detail-notes__label');
    etiquetaNotas.textContent = 'Notas de la jornada';

    const cita = document.createElement('blockquote');
    cita.classList.add(
      'dialog__quote',
      estado.clave === 'optimo' ? 'dialog__quote--success' : 'dialog__quote--error'
    );
    cita.textContent = sesion.resumen;

    notas.appendChild(etiquetaNotas);
    notas.appendChild(cita);
    contenido.appendChild(notas);
  }

  const pie = document.createElement('div');
  pie.classList.add('dialog__actions');
  const btnEditar = document.createElement('button');
  btnEditar.type = 'button';
  btnEditar.classList.add('button');
  const iconoLapiz = document.createElement('span');
  iconoLapiz.classList.add('icon', 'icon--pencil', 'icon--sm');
  iconoLapiz.setAttribute('aria-hidden', 'true');
  const textoBtnEditar = document.createElement('span');
  textoBtnEditar.textContent = 'Editar jornada';
  btnEditar.appendChild(iconoLapiz);
  btnEditar.appendChild(textoBtnEditar);
  btnEditar.addEventListener('click', function () {
    dialog.close();
    abrirModalSesion(sesion.fecha, sesion, disparadorDetalleSesion);
  });

  pie.appendChild(btnEditar);
  contenido.appendChild(pie);
  dialog.showModal();
}

export function pintarResumenDashboard(listaSesiones, listaCuentas) {
  const contenedor = document.querySelector('#metrics-summary');
  const subtitulo = document.querySelector('#dashboard-subtitle');
  const contextoChat = document.querySelector('#assistant-drawer-context');
  contenedor.textContent = '';

  const cuentaPrincipal = listaCuentas[0];
  const ddConsumido = 2.7;
  const ddRestante = cuentaPrincipal.drawdownMax - ddConsumido;

  const totalSesiones = listaSesiones.length;
  const dentroPlan = listaSesiones.filter(function (s) {
    return obtenerEstadoDisciplinar(s).clave === 'optimo';
  }).length;
  const porcentajePlan = totalSesiones > 0 ? Math.round((dentroPlan / totalSesiones) * 100) : 100;
  const totalR = calcularRendimientoAcumulado(listaSesiones);

  if (subtitulo) {
    subtitulo.textContent =
      cuentaPrincipal.nombre +
      ' · ' +
      formatearEuros(cuentaPrincipal.limiteDiario) +
      ' de margen diario disponible · ' +
      dentroPlan +
      ' de ' +
      totalSesiones +
      ' jornadas cumpliendo el plan.';
  }

  if (contextoChat) {
    contextoChat.textContent =
      'Contexto cargado: ' +
      cuentaPrincipal.nombre +
      ' (' +
      formatearR(totalR) +
      ' · ' +
      dentroPlan +
      ' de ' +
      totalSesiones +
      ' dentro del plan)';
  }

  const colchonEnRiesgo = ddRestante <= 2;
  const sinJornadas = totalSesiones === 0;
  const disciplinaDebil = porcentajePlan < 70;

  let valorDisciplina = 'Estable';
  let ayudaDisciplina =
    dentroPlan + ' de ' + totalSesiones + ' jornadas dentro del plan (' + formatearPorcentaje(porcentajePlan, false) + ')';
  let modificadorDisciplina = 'metric-card--success';

  if (sinJornadas) {
    valorDisciplina = 'Sin datos';
    ayudaDisciplina = 'Aún no hay jornadas registradas';
    modificadorDisciplina = '';
  } else if (disciplinaDebil) {
    valorDisciplina = 'Revisar plan';
    modificadorDisciplina = 'metric-card--error';
  }

  const tarjetas = [
    {
      etiqueta: 'Colchón de pérdida total',
      valor: formatearPorcentaje(ddRestante),
      ayuda: 'Consumido ' + formatearPorcentaje(ddConsumido) + ' sobre el ' + formatearPorcentaje(cuentaPrincipal.drawdownMax, false) + ' máximo permitido',
      modificador: colchonEnRiesgo ? 'metric-card--error' : 'metric-card--primary'
    },
    {
      etiqueta: 'Límite de pérdida diaria',
      valor: formatearEuros(cuentaPrincipal.limiteDiario),
      ayuda: 'Tope diario operativo respetado hoy',
      modificador: 'metric-card--primary'
    },
    {
      etiqueta: 'Disciplina operativa',
      valor: valorDisciplina,
      ayuda: ayudaDisciplina,
      modificador: modificadorDisciplina
    }
  ];

  tarjetas.forEach(function (item) {
    const li = document.createElement('li');
    const article = document.createElement('article');
    article.classList.add('metric-card', 'o-stack');
    if (item.modificador) article.classList.add(item.modificador);

    const pEtiqueta = document.createElement('p');
    pEtiqueta.classList.add('metric-card__label');
    pEtiqueta.textContent = item.etiqueta;

    const pValor = document.createElement('p');
    pValor.classList.add('metric-card__value');
    pValor.textContent = item.valor;

    const pAyuda = document.createElement('p');
    pAyuda.classList.add('metric-card__meta');
    pAyuda.textContent = item.ayuda;

    article.appendChild(pEtiqueta);
    article.appendChild(pValor);
    article.appendChild(pAyuda);
    li.appendChild(article);
    contenedor.appendChild(li);
  });
}

export function pintarCalendario(listaSesiones, listaCuentas, anio, mes) {
  const contenedor = document.querySelector('#calendar-days-grid');
  const tituloMes = document.querySelector('#calendar-month-title');
  if (!contenedor) {
    return;
  }
  contenedor.textContent = '';

  const anioValido = Number.isInteger(anio) ? anio : null;
  const mesValido = Number.isInteger(mes) && mes >= 0 && mes <= 11 ? mes : null;
  if (anioValido === null || mesValido === null) {
    if (tituloMes) {
      tituloMes.textContent = 'Calendario de jornadas';
    }
    return;
  }

  const sesiones = Array.isArray(listaSesiones) ? listaSesiones : [];
  const cuentas = Array.isArray(listaCuentas) ? listaCuentas : [];
  const fechaMes = new Date(anioValido, mesValido, 1);
  if (tituloMes) {
    const nombreMes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(fechaMes);
    tituloMes.textContent = 'Calendario · ' + nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1);
  }

  const primerDiaSemana = (fechaMes.getDay() + 6) % 7;
  const diasMesAnterior = new Date(anioValido, mesValido, 0).getDate();
  const diasEnMes = new Date(anioValido, mesValido + 1, 0).getDate();
  const mesISO = String(mesValido + 1).padStart(2, '0');

  for (let i = primerDiaSemana - 1; i >= 0; i--) {
    const celdaFuera = document.createElement('span');
    celdaFuera.classList.add('day-cell', 'day-cell--outside');
    celdaFuera.setAttribute('aria-hidden', 'true');
    celdaFuera.textContent = String(diasMesAnterior - i);
    contenedor.appendChild(celdaFuera);
  }

  for (let dia = 1; dia <= diasEnMes; dia++) {
    const diaStr = String(dia).padStart(2, '0');
    const fechaISO = anioValido + '-' + mesISO + '-' + diaStr;

    const sesionDia = sesiones.find(function (s) {
      const partes = obtenerPartesFecha(s?.fecha);
      return Boolean(
        partes &&
          partes.anio === anioValido &&
          partes.mes === mesValido + 1 &&
          partes.dia === dia
      );
    });

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.classList.add('day-cell');

    const num = document.createElement('span');
    num.classList.add('day-cell__number');
    num.textContent = String(dia);
    boton.appendChild(num);

    if (sesionDia) {
      const estado = obtenerEstadoDisciplinar(sesionDia);
      const textoR = formatearR(obtenerNumeroR(sesionDia));

      boton.classList.add('day-cell--has-trade', estado.celda);
      boton.setAttribute('aria-label', 'Día ' + dia + ': ' + textoR + ', ' + estado.etiqueta + '. Ver resumen');

      const res = document.createElement('span');
      res.classList.add('day-cell__result');
      res.textContent = textoR;
      boton.appendChild(res);

      boton.addEventListener('click', function () {
        abrirDetalleSesion(sesionDia, cuentas);
      });
    } else {
      boton.classList.add('day-cell--empty');
      boton.setAttribute('aria-label', 'Día ' + dia + ': sin jornada registrada. Pulsar para registrar');
      boton.addEventListener('click', function () {
        abrirDetalleSesion(null, cuentas, fechaISO);
      });
    }

    contenedor.appendChild(boton);
  }

  const totalCeldas = primerDiaSemana + diasEnMes;
  const celdasSiguientes = (7 - (totalCeldas % 7)) % 7;
  for (let d = 1; d <= celdasSiguientes; d++) {
    const celdaFuera = document.createElement('span');
    celdaFuera.classList.add('day-cell', 'day-cell--outside');
    celdaFuera.setAttribute('aria-hidden', 'true');
    celdaFuera.textContent = String(d);
    contenedor.appendChild(celdaFuera);
  }
}

export function calcularRendimientoAcumulado(listaSesiones) {
  return listaSesiones.reduce(function (total, sesion) {
    return total + obtenerNumeroR(sesion);
  }, 0);
}

function crearElementoSvg(etiqueta, atributos = {}) {
  const el = document.createElementNS(SVG_NS, etiqueta);
  Object.entries(atributos).forEach(function ([clave, valor]) {
    el.setAttribute(clave, String(valor));
  });
  return el;
}

export function pintarRendimiento(listaSesiones) {
  const contenedor = document.querySelector('#performance-summary');
  contenedor.textContent = '';

  const ordenadas = listaSesiones.slice().sort(function (a, b) {
    return String(a.fecha).localeCompare(String(b.fecha));
  });
  const totalR = calcularRendimientoAcumulado(ordenadas);

  const figura = document.createElement('figure');
  figura.classList.add('equity-chart', 'o-stack');

  const resumen = document.createElement('p');
  resumen.classList.add('metric-card__value');
  resumen.textContent = formatearR(totalR);
  figura.appendChild(resumen);

  if (ordenadas.length === 0) {
    const vacio = document.createElement('p');
    vacio.classList.add('card__meta');
    vacio.textContent = 'Sin jornadas registradas todavía.';
    figura.appendChild(vacio);
    contenedor.appendChild(figura);
    return;
  }

  let acumulado = 0;
  const puntos = [{ etiqueta: 'Inicio', valor: 0, claveEstado: 'inicio' }];
  ordenadas.forEach(function (sesion) {
    acumulado += obtenerNumeroR(sesion);
    const partes = sesion.fecha.split('-').map(Number);
    puntos.push({
      etiqueta: formatoFechaCorta.format(new Date(partes[0], partes[1] - 1, partes[2])),
      valor: Number(acumulado.toFixed(2)),
      claveEstado: obtenerEstadoDisciplinar(sesion).clave
    });
  });

  const ancho = 420;
  const alto = 190;
  const padIzq = 64;
  const padDer = 16;
  const padArr = 16;
  const padAbj = 30;
  const anchoUtil = ancho - padIzq - padDer;
  const altoUtil = alto - padArr - padAbj;

  const valores = puntos.map(function (p) { return p.valor; });
  const minEje = Math.floor(Math.min(0, ...valores) - 0.5);
  const maxEje = Math.ceil(Math.max(0, ...valores) + 0.5);
  const rango = Math.max(1, maxEje - minEje);

  const posX = function (idx) { return padIzq + (idx / Math.max(1, puntos.length - 1)) * anchoUtil; };
  const posY = function (val) { return padArr + ((maxEje - val) / rango) * altoUtil; };

  const svg = crearElementoSvg('svg', {
    class: 'equity-chart__svg',
    viewBox: '0 0 ' + ancho + ' ' + alto,
    role: 'img',
    'aria-label': 'Curva de rendimiento acumulado: ' + formatearR(totalR) + ' en ' + ordenadas.length + ' jornadas'
  });

  for (let i = 0; i <= 4; i++) {
    const val = minEje + (rango / 4) * i;
    const y = posY(val);
    svg.appendChild(crearElementoSvg('line', {
      x1: padIzq, y1: y.toFixed(1), x2: ancho - padDer, y2: y.toFixed(1), class: 'equity-chart__grid'
    }));
    const textoY = crearElementoSvg('text', {
      x: padIzq - 8, y: (y + 4).toFixed(1), 'text-anchor': 'end', class: 'equity-chart__axis'
    });
    textoY.textContent = formatearR(val);
    svg.appendChild(textoY);
  }

  const yCero = posY(0);
  svg.appendChild(crearElementoSvg('line', {
    x1: padIzq, y1: yCero.toFixed(1), x2: ancho - padDer, y2: yCero.toFixed(1), class: 'equity-chart__zero'
  }));

  const coordsLinea = puntos.map(function (p, i) {
    return posX(i).toFixed(1) + ',' + posY(p.valor).toFixed(1);
  }).join(' ');

  const coordsArea =
    posX(0).toFixed(1) + ',' + yCero.toFixed(1) + ' ' +
    coordsLinea + ' ' +
    posX(puntos.length - 1).toFixed(1) + ',' + yCero.toFixed(1);

  svg.appendChild(crearElementoSvg('polygon', { points: coordsArea, class: 'equity-chart__area' }));
  svg.appendChild(crearElementoSvg('polyline', { points: coordsLinea, class: 'equity-chart__line' }));

  puntos.forEach(function (p, i) {
    if (i === 0) return;
    const estadoCss = p.claveEstado === 'infraccion' ? 'violation' : 'success';
    const circulo = crearElementoSvg('circle', {
      cx: posX(i).toFixed(1), cy: posY(p.valor).toFixed(1), r: '4',
      class: 'equity-chart__dot equity-chart__dot--' + estadoCss
    });
    const title = crearElementoSvg('title');
    title.textContent = p.etiqueta + ': ' + formatearR(p.valor);
    circulo.appendChild(title);
    svg.appendChild(circulo);
  });

  [0, Math.floor((puntos.length - 1) / 2), puntos.length - 1].forEach(function (idx, orden) {
    const ancla = orden === 0 ? 'start' : orden === 2 ? 'end' : 'middle';
    const textoX = crearElementoSvg('text', {
      x: posX(idx).toFixed(1), y: alto - 8, 'text-anchor': ancla, class: 'equity-chart__axis'
    });
    textoX.textContent = puntos[idx].etiqueta;
    svg.appendChild(textoX);
  });

  figura.appendChild(svg);

  const ganadoras = ordenadas.filter(function (s) { return obtenerNumeroR(s) > 0; }).length;
  const tasaAcierto = Math.round((ganadoras / ordenadas.length) * 100);
  const optimas = ordenadas.filter(function (s) { return obtenerEstadoDisciplinar(s).clave === 'optimo'; }).length;

  const leyenda = document.createElement('figcaption');
  leyenda.classList.add('equity-chart__stats');

  [
    { etiqueta: 'Tasa de acierto', valor: formatearPorcentaje(tasaAcierto, false) },
    { etiqueta: 'Jornadas', valor: formatoEntero.format(ordenadas.length) },
    { etiqueta: 'Media por jornada', valor: formatearR(totalR / ordenadas.length) },
    { etiqueta: 'Plan cumplido', valor: optimas + ' / ' + ordenadas.length }
  ].forEach(function (r) {
    const caja = document.createElement('div');
    caja.classList.add('equity-chart__stat');
    const lbl = document.createElement('span');
    lbl.classList.add('equity-chart__stat-label');
    lbl.textContent = r.etiqueta;
    const val = document.createElement('strong');
    val.classList.add('equity-chart__stat-value');
    val.textContent = r.valor;
    caja.appendChild(lbl);
    caja.appendChild(val);
    leyenda.appendChild(caja);
  });

  figura.appendChild(leyenda);
  contenedor.appendChild(figura);
}

export function pintarListadoSesiones(listaSesiones, listaCuentas) {
  const contenedor = document.querySelector('#session-list');
  contenedor.textContent = '';

  if (listaSesiones.length === 0) {
    const aviso = document.createElement('li');
    aviso.classList.add('card__meta');
    aviso.textContent = 'No se encontraron jornadas registradas.';
    contenedor.appendChild(aviso);
    return;
  }

  listaSesiones.forEach(function (sesion) {
    contenedor.appendChild(crearTarjetaSesion(sesion, listaCuentas));
  });
}

function crearItemInfraccion(sesion, listaCuentas) {
  const cuenta = buscarCuenta(listaCuentas, sesion.cuentaId);
  const motivos = Array.isArray(sesion.motivos)
    ? sesion.motivos
        .map(function (motivo) { return String(motivo).trim(); })
        .filter(function (motivo) { return motivo !== ''; })
    : [];
  const motivosVisibles = motivos.length > 0 ? motivos : ['Desvío del plan'];
  const infracciones = Number(sesion.infracciones);
  const total = infracciones > 0 ? infracciones : motivosVisibles.length;

  const li = document.createElement('li');

  const article = document.createElement('article');
  article.classList.add('infraction-item');

  const header = document.createElement('header');
  header.classList.add('infraction-item__header');

  const listaMotivos = document.createElement('ul');
  listaMotivos.classList.add('infraction-item__reasons');
  listaMotivos.setAttribute('aria-label', 'Motivos del desvío');
  motivosVisibles.forEach(function (motivo) {
    const itemMotivo = document.createElement('li');
    itemMotivo.textContent = motivo;
    listaMotivos.appendChild(itemMotivo);
  });

  const contador = document.createElement('span');
  contador.classList.add('infraction-item__count');
  contador.textContent = total === 1 ? '1 infracción' : total + ' infracciones';

  header.appendChild(listaMotivos);
  header.appendChild(contador);

  const nota = document.createElement('p');
  nota.classList.add('infraction-item__note');
  nota.textContent = sesion.resumen
    ? String(sesion.resumen)
    : 'Sin nota registrada para esta jornada.';

  const footer = document.createElement('footer');
  footer.classList.add('infraction-item__footer');

  const meta = document.createElement('div');
  meta.classList.add('infraction-item__meta');

  const fecha = document.createElement('time');
  if (typeof sesion.fecha === 'string' && sesion.fecha.trim() !== '') {
    fecha.setAttribute('datetime', sesion.fecha);
  }
  fecha.textContent = formatearFechaLarga(sesion.fecha);

  const nombreCuenta = document.createElement('span');
  nombreCuenta.textContent = cuenta ? cuenta.nombre : 'Sin cuenta';

  const resultado = document.createElement('span');
  resultado.classList.add('infraction-item__result');
  resultado.textContent = formatearR(obtenerNumeroR(sesion));

  meta.appendChild(fecha);
  meta.appendChild(nombreCuenta);
  meta.appendChild(resultado);

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.classList.add('button', 'button--ghost', 'session-card__action');
  boton.textContent = 'Ver ficha';
  boton.addEventListener('click', function () {
    abrirDetalleSesion(sesion, listaCuentas);
  });

  footer.appendChild(meta);
  footer.appendChild(boton);

  article.appendChild(header);
  article.appendChild(nota);
  article.appendChild(footer);
  li.appendChild(article);
  return li;
}

export function pintarSesionesFueraPlan(listaSesiones, listaCuentas) {
  const contenedor = document.querySelector('#out-of-plan-list');
  const contador = document.querySelector('#out-of-plan-count');
  const fueraDePlan = listaSesiones.filter(function (s) {
    return obtenerEstadoDisciplinar(s).clave === 'infraccion';
  });

  contador.textContent = fueraDePlan.length + ' de ' + listaSesiones.length + ' jornadas con infracción';
  contenedor.textContent = '';

  if (fueraDePlan.length === 0) {
    const aviso = document.createElement('li');
    aviso.classList.add('card__meta');
    aviso.textContent = 'No hay jornadas con infracción registradas.';
    contenedor.appendChild(aviso);
    return;
  }

  fueraDePlan.forEach(function (sesion) {
    contenedor.appendChild(crearItemInfraccion(sesion, listaCuentas));
  });
}

export function mostrarVista(destinoId) {
  document.querySelectorAll('.view').forEach(function (seccion) {
    seccion.hidden = seccion.id !== destinoId;
  });

  window.scrollTo(0, 0);
}

function agregarMensajeChat(texto, tipo) {
  const historial = document.querySelector('#chat-history');
  if (!historial) return;
  const burbuja = document.createElement('p');
  burbuja.classList.add('chat-bubble', tipo === 'user' ? 'chat-bubble--user' : 'chat-bubble--assistant');
  burbuja.textContent = texto;
  historial.appendChild(burbuja);
  historial.scrollTop = historial.scrollHeight;
}

export function pedirConfirmacion({
  titulo = 'Confirmar acción',
  mensaje = '¿Seguro que deseas continuar?',
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  peligrosa = true
} = {}) {
  const dialog = document.querySelector('#confirm-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') {
    throw new Error('No se encontró el diálogo de confirmación accesible.');
  }
  if (dialog.open) {
    throw new Error('Ya hay una confirmación abierta.');
  }

  const tituloEl = dialog.querySelector('#confirm-title');
  const mensajeEl = dialog.querySelector('#confirm-message');
  const badgeEl = dialog.querySelector('#confirm-badge');
  const btnConfirmar = dialog.querySelector('#confirm-accept');
  const btnCancelar = dialog.querySelector('#confirm-cancel');
  if (!tituloEl || !mensajeEl || !btnConfirmar || !btnCancelar) {
    throw new Error('El diálogo de confirmación no tiene todos sus controles.');
  }

  tituloEl.textContent = titulo;
  mensajeEl.textContent = mensaje;
  btnConfirmar.textContent = textoConfirmar;
  btnCancelar.textContent = textoCancelar;

  if (badgeEl) {
    badgeEl.remove();
  }

  btnConfirmar.classList.toggle('button--danger', peligrosa);

  return new Promise(function (resolve, reject) {
    function limpiarEventos() {
      dialog.removeEventListener('close', alCerrar);
      dialog.removeEventListener('click', alClickFondo);
      dialog.removeEventListener('cancel', alCancelar);
    }

    function alCerrar() {
      limpiarEventos();
      resolve(dialog.returnValue === 'confirm');
    }

    function alClickFondo(evento) {
      if (evento.target === dialog) {
        dialog.close('cancel');
      }
    }

    function alCancelar(evento) {
      evento.preventDefault();
      dialog.close('cancel');
    }

    dialog.addEventListener('close', alCerrar, { once: true });
    dialog.addEventListener('click', alClickFondo);
    dialog.addEventListener('cancel', alCancelar);
    dialog.returnValue = 'cancel';

    try {
      dialog.showModal();
      btnCancelar.focus();
    } catch (error) {
      limpiarEventos();
      reject(error);
    }
  });
}

export function configurarDialogo() {
  const detailDialog = document.querySelector('#detail-dialog');
  const btnCerrarDetail = document.querySelector('#close-detail-dialog-button');
  const sessionDialog = document.querySelector('#session-dialog');
  const btnCerrarSesion = document.querySelector('#close-session-dialog-button');
  const btnCancelarSesion = document.querySelector('#cancel-session-button');
  const formSesion = document.querySelector('#session-form');
  const formChat = document.querySelector('#assistant-chat-form');
  const inputChat = document.querySelector('#chat-input');
  const confirmDialog = document.querySelector('#confirm-dialog');
  const btnConfirmAccept = document.querySelector('#confirm-accept');
  const btnConfirmCancel = document.querySelector('#confirm-cancel');

  if (confirmDialog && btnConfirmAccept && btnConfirmCancel) {
    btnConfirmAccept.addEventListener('click', function () {
      confirmDialog.close('confirm');
    });
    btnConfirmCancel.addEventListener('click', function () {
      confirmDialog.close('cancel');
    });
  }

  if (btnCerrarDetail && detailDialog) {
    btnCerrarDetail.addEventListener('click', function () { detailDialog.close(); });
    detailDialog.addEventListener('click', function (evento) {
      if (evento.target === detailDialog) detailDialog.close();
    });
  }

  let confirmandoCierreSesion = false;

  async function intentarCerrarModalSesion() {
    if (!sessionDialog || !sessionDialog.open || confirmandoCierreSesion) return;

    if (!hayCambiosSesion()) {
      sessionDialog.close();
      return;
    }

    confirmandoCierreSesion = true;
    const focoPrevio = document.activeElement;
    try {
      const descartar = await pedirConfirmacion({
        titulo: '¿Salir sin guardar?',
        mensaje: 'Tienes cambios sin guardar en esta jornada. ¿Quieres salir igualmente?',
        textoConfirmar: 'Salir sin guardar',
        textoCancelar: 'Seguir editando',
        peligrosa: false
      });

      if (descartar) {
        sessionDialog.close();
      } else if (
        focoPrevio &&
        focoPrevio.isConnected &&
        sessionDialog.contains(focoPrevio) &&
        typeof focoPrevio.focus === 'function'
      ) {
        focoPrevio.focus();
      }
    } finally {
      confirmandoCierreSesion = false;
    }
  }

  if (sessionDialog) {
    if (btnCerrarSesion) {
      btnCerrarSesion.addEventListener('click', intentarCerrarModalSesion);
    }
    if (btnCancelarSesion) {
      btnCancelarSesion.addEventListener('click', intentarCerrarModalSesion);
    }
    sessionDialog.addEventListener('click', function (evento) {
      if (evento.target === sessionDialog) intentarCerrarModalSesion();
    });
    sessionDialog.addEventListener('cancel', function (evento) {
      evento.preventDefault();
      intentarCerrarModalSesion();
    });
    sessionDialog.addEventListener('close', function () {
      instantaneaFormularioSesion = null;
      enfocarDisparadorModalSesion();
    });
  }

  document.querySelectorAll('[data-open-registration]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      abrirModalSesion(obtenerFechaHoyISO(), null, btn);
    });
  });

  if (formSesion) {
    formSesion.querySelectorAll('input[name="planCompliance"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        sincronizarPanelInfraccion();
      });
    });

    formSesion.addEventListener('submit', async function (evento) {
      evento.preventDefault();
      if (!validarFormularioSesion(formSesion)) {
        return;
      }

      const fechaValor = formSesion.querySelector('#session-date')?.value;
      const idEdicion = obtenerIdEdicionSesion();
      const esEdicion = idEdicion !== '';
      const confirmado = await pedirConfirmacion({
        titulo: esEdicion ? '¿Guardar cambios en la jornada?' : '¿Guardar jornada?',
        mensaje: 'Se registrará la jornada del ' + formatearFechaLarga(fechaValor) + '.',
        textoConfirmar: 'Confirmar guardado',
        textoCancelar: 'Volver a revisar',
        peligrosa: false
      });
      if (!confirmado) {
        return;
      }

      const btnGuardar = document.querySelector('#save-session-button');
      const textoOriginal = btnGuardar ? btnGuardar.textContent : '';
      if (btnGuardar) {
        btnGuardar.disabled = true;
        btnGuardar.textContent = 'Guardando...';
      }
      mostrarEstadoSesion(esEdicion ? 'Guardando cambios...' : 'Guardando jornada...');

      try {
        const payload = construirPayloadSesion(formSesion);
        if (esEdicion) {
          await actualizar(COLECCION_SESIONES, idEdicion, payload, true);
        } else {
          await crear(COLECCION_SESIONES, payload);
        }

        instantaneaFormularioSesion = serializarEstadoFormulario(formSesion);
        if (sessionDialog) {
          sessionDialog.close();
        }
        mostrarEstadoSesion('');
        document.dispatchEvent(new window.CustomEvent('tj:sesiones-cambiadas'));

        const alertaDashboard = document.createElement('p');
        alertaDashboard.className = 'alert alert--success';
        alertaDashboard.setAttribute('role', 'status');
        alertaDashboard.textContent = esEdicion
          ? 'Jornada actualizada correctamente.'
          : 'Jornada guardada correctamente.';
        const main = document.querySelector('main');
        if (main) {
          main.prepend(alertaDashboard);
          setTimeout(function () { alertaDashboard.remove(); }, 4000);
        }
      } catch (error) {
        mostrarEstadoSesion('No se pudo guardar la jornada: ' + error.message, 'error');
      } finally {
        if (btnGuardar) {
          btnGuardar.disabled = false;
          btnGuardar.textContent = textoOriginal;
        }
      }
    });
  }

  if (formChat && inputChat) {
    const responderConsulta = function (consulta) {
      const limpia = consulta.trim();
      if (!limpia) return;
      agregarMensajeChat(limpia, 'user');
      inputChat.value = '';
      agregarMensajeChat(
        'Consulta registrada sobre tu jornada actual. Recuerda respetar el límite de 500 € diarios y no aumentar el tamaño de posición tras una pérdida.',
        'assistant'
      );
    };

    formChat.addEventListener('submit', function (evento) {
      evento.preventDefault();
      responderConsulta(inputChat.value);
    });

    document.querySelectorAll('[data-chat-prompt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        responderConsulta(btn.getAttribute('data-chat-prompt') || '');
      });
    });
  }
}
