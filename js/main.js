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
  pintarMensajes,
  configurarFormularioContacto
} from './formularios.js';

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
  configurarFormularioRegistro();
  configurarFormularioContacto();

  mostrarEstadoContenedor('#resumen-metricas', 'Cargando métricas...');
  mostrarEstadoContenedor('#listado-sesiones', 'Cargando sesiones...');
  mostrarEstadoContenedor('#listado-fuera-plan', 'Cargando sesiones...');

  try {
    const cuentas = await obtenerTodos('cuentas');
    const sesiones = await obtenerTodos('sesiones');

    pintarResumenDashboard(sesiones, cuentas);
    pintarCalendario(sesiones, cuentas);
    pintarRendimiento(sesiones);
    pintarListadoSesiones(sesiones, cuentas);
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