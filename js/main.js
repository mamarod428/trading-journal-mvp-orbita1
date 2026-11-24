import { cuentas, sesiones, diasCalendario } from './datos.js';
import {
  pintarResumenDashboard,
  pintarCalendario,
  pintarRendimiento,
  pintarListadoSesiones,
  configurarMenu,
  configurarDialogo
} from './ui.js';
import {
  pintarUsuarios,
  configurarFormularioRegistro,
  pintarMensajes,
  configurarFormularioContacto
} from './formularios.js';

function iniciarAplicacion() {
  pintarResumenDashboard(sesiones, cuentas);
  pintarCalendario(diasCalendario, sesiones, cuentas);
  pintarRendimiento(sesiones);
  pintarListadoSesiones(sesiones, cuentas);
  configurarMenu();
  configurarDialogo();

  configurarFormularioRegistro();
  pintarUsuarios();

  configurarFormularioContacto();
  pintarMensajes();
}

document.addEventListener('DOMContentLoaded', iniciarAplicacion);