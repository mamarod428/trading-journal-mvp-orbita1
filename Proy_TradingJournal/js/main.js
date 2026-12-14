import {
  obtenerTodos,
  obtenerDatosDemo,
  obtenerSesionActiva,
  esSesionDemo
} from './almacen.js';
import {
  pintarResumenDashboard,
  pintarCalendario,
  obtenerMesInicialCalendario,
  pintarRendimiento,
  pintarListadoSesiones,
  pintarSesionesFueraPlan,
  configurarDialogo,
  mostrarVista
} from './ui.js';
import { Enrutador } from './enrutador.js';
import {
  pintarUsuarios,
  configurarFormularioRegistro,
  configurarSesionUsuario,
  pintarMensajes,
  configurarFormularioContacto,
  configurarPlanEstrategia,
  cargarPlanEstrategia
} from './formularios.js';

let cuentasCargadas = [];
let temporizadorBusqueda = null;
let claveSesionCargada = null;
let datosPrivadosCargados = false;

let calendarioAnio = null;
let calendarioMes = null;
let sesionesCalendario = [];
let calendarioConfigurado = false;

function mostrarEstadoContenedor(selector, texto, esError = false) {
  const contenedor = document.querySelector(selector);
  if (!contenedor) {
    return;
  }
  contenedor.textContent = '';
  const aviso = document.createElement('li');
  aviso.classList.add('card__meta');
  if (esError) {
    aviso.setAttribute('role', 'alert');
  }
  aviso.textContent = texto;
  contenedor.appendChild(aviso);
}

/* Selecciona la API REST real o los datos locales del modo demostración */
async function obtenerDatos(coleccion, parametros = null) {
  if (esSesionDemo()) {
    return obtenerDatosDemo(coleccion, parametros);
  }
  return obtenerTodos(coleccion, parametros);
}

function haySesionActiva() {
  return Boolean(obtenerSesionActiva());
}

const RUTAS = [
  { ruta: '#/panel', vista: 'view-dashboard', privada: true },
  { ruta: '#/diario', vista: 'view-diary', privada: true },
  { ruta: '#/historico', vista: 'view-history', privada: true },
  { ruta: '#/contacto', vista: 'view-contact', privada: true },
  { ruta: '#/acceso', vista: 'view-account', privada: false }
];

const enrutador = new Enrutador({
  rutas: RUTAS,
  rutaPorDefecto: '#/panel',
  rutaFallback: '#/panel',
  rutaAcceso: '#/acceso',
  tieneSesion: haySesionActiva,
  alCambiar: mostrarVista
});

function configurarCalendario() {
  if (calendarioConfigurado) {
    return;
  }

  const btnAnterior = document.querySelector('#previous-month-button');
  const btnSiguiente = document.querySelector('#next-month-button');
  if (!btnAnterior || !btnSiguiente) {
    return;
  }

  btnAnterior.addEventListener('click', function () {
    cambiarMesCalendario(-1);
  });
  btnSiguiente.addEventListener('click', function () {
    cambiarMesCalendario(1);
  });

  calendarioConfigurado = true;
}

function cambiarMesCalendario(delta) {
  if (calendarioAnio === null || calendarioMes === null) {
    return;
  }

  const fecha = new Date(calendarioAnio, calendarioMes + delta, 1);
  calendarioAnio = fecha.getFullYear();
  calendarioMes = fecha.getMonth();
  pintarCalendario(sesionesCalendario, cuentasCargadas, calendarioAnio, calendarioMes);
}

async function filtrarYOrdenarSesiones() {
  if (!haySesionActiva()) {
    return;
  }

  const texto = document.querySelector('#session-search').value.trim();
  const plan = document.querySelector('#plan-filter').value;
  const orden = document.querySelector('#session-sort').value;

  const parametros = new URLSearchParams();

  if (texto !== '') {
    parametros.set('q', texto);
  }
  if (plan !== '') {
    parametros.set('dentroPlan', plan);
  }

  const partesOrden = orden.split('-');
  parametros.set('_sort', partesOrden[0]);
  parametros.set('_order', partesOrden[1]);

  mostrarEstadoContenedor('#session-list', 'Buscando jornadas...');

  try {
    const sesionesFiltradas = await obtenerDatos('sesiones', parametros);
    if (!haySesionActiva()) {
      return;
    }
    pintarListadoSesiones(sesionesFiltradas, cuentasCargadas);
  } catch (error) {
    mostrarEstadoContenedor(
      '#session-list',
      'Error al filtrar jornadas: ' + error.message,
      true
    );
  }
}

function configurarFiltrosHistorico() {
  const inputBusqueda = document.querySelector('#session-search');
  const selectPlan = document.querySelector('#plan-filter');
  const selectOrden = document.querySelector('#session-sort');

  inputBusqueda.addEventListener('input', function () {
    clearTimeout(temporizadorBusqueda);
    temporizadorBusqueda = setTimeout(filtrarYOrdenarSesiones, 300);
  });

  selectPlan.addEventListener('change', filtrarYOrdenarSesiones);
  selectOrden.addEventListener('change', filtrarYOrdenarSesiones);
}

async function cargarAyuda() {
  const contenedorAyuda = document.querySelector('#help-text');
  if (!contenedorAyuda) {
    return;
  }
  contenedorAyuda.textContent = 'Cargando guía de ayuda...';
  try {
    const respuesta = await fetch('./ayuda.txt');
    if (!respuesta.ok) {
      throw new Error('Error ' + respuesta.status + ' al cargar ayuda.txt');
    }
    const texto = await respuesta.text();
    contenedorAyuda.textContent = texto;
  } catch (error) {
    contenedorAyuda.textContent = 'No se pudo cargar la ayuda: ' + error.message;
  }
}

function limpiarDatosPrivados() {
  cuentasCargadas = [];
  datosPrivadosCargados = false;
  claveSesionCargada = null;

  sesionesCalendario = [];
  calendarioAnio = null;
  calendarioMes = null;

  [
    '#metrics-summary',
    '#calendar-days-grid',
    '#performance-summary',
    '#session-list',
    '#out-of-plan-list',
    '#out-of-plan-count',
    '#accounts-list',
    '#sent-messages-list',
    '#assistant-drawer-context',
    '#help-text',
    '#dashboard-subtitle',
    '#active-session-description'
  ].forEach(function (selector) {
    const contenedor = document.querySelector(selector);
    if (contenedor) {
      contenedor.textContent = '';
    }
  });
}

async function cargarDatosPrivados(claveSesion) {
  if (!haySesionActiva()) {
    return;
  }

  mostrarEstadoContenedor('#metrics-summary', 'Cargando métricas...');
  mostrarEstadoContenedor('#session-list', 'Cargando jornadas...');
  mostrarEstadoContenedor('#out-of-plan-list', 'Cargando jornadas...');

  try {
    const cuentas = await obtenerDatos('cuentas');
    const sesiones = await obtenerDatos('sesiones');

    if (!haySesionActiva()) {
      return;
    }

    cuentasCargadas = cuentas;
    sesionesCalendario = sesiones;

    const mesInicial = obtenerMesInicialCalendario(sesiones);
    calendarioAnio = mesInicial.anio;
    calendarioMes = mesInicial.mes;

    pintarResumenDashboard(sesiones, cuentas);
    pintarCalendario(sesiones, cuentas, calendarioAnio, calendarioMes);
    pintarRendimiento(sesiones);
    await filtrarYOrdenarSesiones();
    pintarSesionesFueraPlan(sesiones, cuentas);
    await pintarUsuarios();
    await pintarMensajes();
    await cargarAyuda();

    datosPrivadosCargados = true;
    claveSesionCargada = claveSesion;
  } catch (error) {
    const msgError = 'No se pudo conectar con el servidor (' + error.message + ').';
    mostrarEstadoContenedor('#metrics-summary', msgError, true);
    mostrarEstadoContenedor('#session-list', msgError, true);
    mostrarEstadoContenedor('#out-of-plan-list', msgError, true);
    datosPrivadosCargados = false;
    claveSesionCargada = null;
  }
}

/* La visibilidad la decide el enrutador; aquí solo se sincroniza la sesión */
async function sincronizarAcceso(accion = null) {
  const sesion = obtenerSesionActiva();
  const autenticado = Boolean(sesion);

  cargarPlanEstrategia();

  document.querySelectorAll('[data-requires-session]').forEach(function (elemento) {
    elemento.hidden = !autenticado;
  });

  if (!autenticado) {
    limpiarDatosPrivados();
    if (accion !== null) {
      enrutador.reevaluar(accion);
    }
    return;
  }

  if (accion !== null) {
    enrutador.reevaluar(accion);
  }

  const claveSesion = String(sesion.id) + (sesion.demo ? ':demo' : '');
  if (datosPrivadosCargados && claveSesionCargada === claveSesion) {
    return;
  }

  await cargarDatosPrivados(claveSesion);
}

function configurarNavegacionMetricas() {
  const contenedor = document.querySelector('#metrics-summary');
  if (!contenedor) {
    return;
  }

  contenedor.addEventListener('keydown', function (evento) {
    if (
      evento.target !== contenedor ||
      (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight') ||
      contenedor.scrollWidth <= contenedor.clientWidth
    ) {
      return;
    }

    const primeraTarjeta = contenedor.firstElementChild;
    const anchoTarjeta = primeraTarjeta ? primeraTarjeta.getBoundingClientRect().width : contenedor.clientWidth;
    const espacio = Number.parseFloat(window.getComputedStyle(contenedor).columnGap) || 0;
    const direccion = evento.key === 'ArrowRight' ? 1 : -1;
    const limite = contenedor.scrollWidth - contenedor.clientWidth;
    const destino = Math.max(0, Math.min(limite, contenedor.scrollLeft + direccion * (anchoTarjeta + espacio)));
    evento.preventDefault();

    contenedor.scrollLeft = destino;
  });
}

async function recargarDatosPrivados() {
  const sesion = obtenerSesionActiva();
  if (!sesion) {
    return;
  }
  const claveSesion = String(sesion.id) + (sesion.demo ? ':demo' : '');
  datosPrivadosCargados = false;
  claveSesionCargada = null;
  await cargarDatosPrivados(claveSesion);
}

async function iniciarAplicacion() {
  configurarDialogo();
  configurarCalendario();
  configurarNavegacionMetricas();
  configurarSesionUsuario();
  configurarPlanEstrategia();
  configurarFormularioRegistro();
  configurarFormularioContacto();
  configurarFiltrosHistorico();
  iniciarSelectorTema();

  document.addEventListener('tj:sesion-cambiada', function (evento) {
    const accion = (evento.detail && evento.detail.accion) || 'cambio';
    sincronizarAcceso(accion);
  });
  document.addEventListener('tj:sesiones-cambiadas', function () {
    recargarDatosPrivados();
  });
  enrutador.iniciar();
  await sincronizarAcceso();
}

document.addEventListener('DOMContentLoaded', iniciarAplicacion);

function iniciarSelectorTema() {
  const btnTema = document.getElementById('theme-toggle');
  if (!btnTema) return;
  const textoTema = document.getElementById('theme-toggle-label');
  const iconoTema = btnTema.querySelector('.icon');

  const CLAVE_TEMA = 'tj_tema';
  const raiz = document.documentElement;
  const mediaOscuro = window.matchMedia('(prefers-color-scheme: dark)');

  function aplicarTema(tema) {
    raiz.dataset.theme = tema;
    const esOscuro = tema === 'dark';
    btnTema.setAttribute('aria-pressed', String(esOscuro));
    if (textoTema) {
      textoTema.textContent = esOscuro ? 'Modo claro' : 'Modo oscuro';
    }
    if (iconoTema) {
      iconoTema.classList.toggle('icon--sun', esOscuro);
      iconoTema.classList.toggle('icon--moon', !esOscuro);
    }
  }

  const temaGuardado = localStorage.getItem(CLAVE_TEMA);
  const temaInicial = temaGuardado || (mediaOscuro.matches ? 'dark' : 'light');
  aplicarTema(temaInicial);

  btnTema.addEventListener('click', () => {
    const siguiente = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(CLAVE_TEMA, siguiente);
    aplicarTema(siguiente);
  });
}
