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
  configurarMenu,
  configurarDialogo,
  mostrarVista
} from './ui.js';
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

function configurarCalendario() {
  if (calendarioConfigurado) {
    return;
  }

  const btnAnterior = document.querySelector('#btn-mes-anterior');
  const btnSiguiente = document.querySelector('#btn-mes-siguiente');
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

  const texto = document.querySelector('#busqueda-sesiones').value.trim();
  const plan = document.querySelector('#filtro-plan').value;
  const orden = document.querySelector('#orden-sesiones').value;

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

  mostrarEstadoContenedor('#listado-sesiones', 'Buscando jornadas...');

  try {
    const sesionesFiltradas = await obtenerDatos('sesiones', parametros);
    if (!haySesionActiva()) {
      return;
    }
    pintarListadoSesiones(sesionesFiltradas, cuentasCargadas);
  } catch (error) {
    mostrarEstadoContenedor(
      '#listado-sesiones',
      'Error al filtrar jornadas: ' + error.message,
      true
    );
  }
}

function configurarFiltrosHistorico() {
  const inputBusqueda = document.querySelector('#busqueda-sesiones');
  const selectPlan = document.querySelector('#filtro-plan');
  const selectOrden = document.querySelector('#orden-sesiones');

  inputBusqueda.addEventListener('input', function () {
    clearTimeout(temporizadorBusqueda);
    temporizadorBusqueda = setTimeout(filtrarYOrdenarSesiones, 300);
  });

  selectPlan.addEventListener('change', filtrarYOrdenarSesiones);
  selectOrden.addEventListener('change', filtrarYOrdenarSesiones);
}

async function cargarAyuda() {
  const contenedorAyuda = document.querySelector('#texto-ayuda');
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
    '#resumen-metricas',
    '#calendario-dias',
    '#resumen-rendimiento',
    '#listado-sesiones',
    '#listado-fuera-plan',
    '#contador-fuera-plan',
    '#listado-usuarios',
    '#listado-mensajes',
    '#drawer-ia-contexto',
    '#texto-ayuda',
    '#dashboard-subtitulo',
    '#texto-sesion-activa'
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

  mostrarEstadoContenedor('#resumen-metricas', 'Cargando métricas...');
  mostrarEstadoContenedor('#listado-sesiones', 'Cargando jornadas...');
  mostrarEstadoContenedor('#listado-fuera-plan', 'Cargando jornadas...');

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
    mostrarEstadoContenedor('#resumen-metricas', msgError, true);
    mostrarEstadoContenedor('#listado-sesiones', msgError, true);
    mostrarEstadoContenedor('#listado-fuera-plan', msgError, true);
    datosPrivadosCargados = false;
    claveSesionCargada = null;
  }
}

/* Única fuente de verdad de visibilidad: no registra listeners adicionales */
async function sincronizarAcceso() {
  const sesion = obtenerSesionActiva();
  const autenticado = Boolean(sesion);

  cargarPlanEstrategia();

  document.querySelectorAll('[data-requiere-sesion]').forEach(function (elemento) {
    elemento.hidden = !autenticado;
  });

  if (!autenticado) {
    document.querySelectorAll('.view').forEach(function (vista) {
      vista.hidden = true;
    });
    const vistaAcceso = document.querySelector('#sec-usuarios');
    if (vistaAcceso) {
      vistaAcceso.hidden = false;
    }
    document.querySelectorAll('.main-nav__link').forEach(function (enlace) {
      enlace.removeAttribute('aria-current');
    });
    limpiarDatosPrivados();
    return;
  }

  const vistaActual = Array.from(document.querySelectorAll('.view')).find(function (vista) {
    return !vista.hidden;
  });

  if (!vistaActual || vistaActual.id === 'sec-usuarios') {
    mostrarVista('sec-dashboard');
  }

  const claveSesion = String(sesion.id) + (sesion.demo ? ':demo' : '');
  if (datosPrivadosCargados && claveSesionCargada === claveSesion) {
    return;
  }

  await cargarDatosPrivados(claveSesion);
}

async function iniciarAplicacion() {
  configurarMenu();
  configurarDialogo();
  configurarCalendario();
  configurarSesionUsuario();
  configurarPlanEstrategia();
  configurarFormularioRegistro();
  configurarFormularioContacto();
  configurarFiltrosHistorico();
  iniciarSelectorTema();

  document.addEventListener('tj:sesion-cambiada', sincronizarAcceso);
  await sincronizarAcceso();
}

document.addEventListener('DOMContentLoaded', iniciarAplicacion);

function iniciarSelectorTema() {
  const btnTema = document.getElementById('btn-tema');
  if (!btnTema) return;
  const textoTema = document.getElementById('btn-tema-texto');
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
