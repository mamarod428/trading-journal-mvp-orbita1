import { obtenerTodos } from './almacen.js';
import {
  pintarResumenDashboard,
  pintarCalendario,
  pintarRendimiento,
  pintarListadoSesiones,
  pintarSesionesFueraPlan,
  configurarMenu,
  configurarDialogo
} from './ui.js';
import {
  pintarUsuarios,
  configurarFormularioRegistro,
  configurarSesionUsuario,
  pintarMensajes,
  configurarFormularioContacto
} from './formularios.js';

let cuentasCargadas = [];
let temporizadorBusqueda = null;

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

async function filtrarYOrdenarSesiones() {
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

  mostrarEstadoContenedor('#listado-sesiones', 'Buscando sesiones...');

  try {
    const sesionesFiltradas = await obtenerTodos('sesiones', parametros);
    pintarListadoSesiones(sesionesFiltradas, cuentasCargadas);
  } catch (error) {
    mostrarEstadoContenedor(
      '#listado-sesiones',
      'Error al filtrar sesiones: ' + error.message,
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

async function iniciarAplicacion() {
  configurarMenu();
  configurarDialogo();
  configurarSesionUsuario();
  configurarFormularioRegistro();
  configurarFormularioContacto();
  configurarFiltrosHistorico();

  mostrarEstadoContenedor('#resumen-metricas', 'Cargando métricas...');
  mostrarEstadoContenedor('#listado-sesiones', 'Cargando sesiones...');
  mostrarEstadoContenedor('#listado-fuera-plan', 'Cargando sesiones...');

  try {
    const cuentas = await obtenerTodos('cuentas');
    const sesiones = await obtenerTodos('sesiones');
    cuentasCargadas = cuentas;

    pintarResumenDashboard(sesiones, cuentas);
    pintarCalendario(sesiones, cuentas);
    pintarRendimiento(sesiones);
    await filtrarYOrdenarSesiones();
    pintarSesionesFueraPlan(sesiones, cuentas);
  } catch (error) {
    const msgError = 'No se pudo conectar con el servidor (' + error.message + ').';
    mostrarEstadoContenedor('#resumen-metricas', msgError, true);
    mostrarEstadoContenedor('#listado-sesiones', msgError, true);
    mostrarEstadoContenedor('#listado-fuera-plan', msgError, true);
  }

  await pintarUsuarios();
  await pintarMensajes();
  await cargarAyuda();
}

document.addEventListener('DOMContentLoaded', iniciarAplicacion);