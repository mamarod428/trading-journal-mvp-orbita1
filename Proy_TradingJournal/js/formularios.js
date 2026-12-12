/* Conecta el DOM con la capa de validación (validacion.js)
 * y la capa de persistencia REST / almacenamiento web (almacen.js).
 */
import {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  borrar,
  guardarRecuerdoContacto,
  obtenerRecuerdoContacto,
  iniciarSesionActiva,
  iniciarSesionDemo,
  obtenerSesionActiva,
  esSesionDemo,
  obtenerDatosDemo,
  cerrarSesionActiva,
  obtenerPlanEstrategia,
  guardarPlanEstrategia
} from './almacen.js';
import {
  validarObligatorio,
  validarCasilla,
  validarEmail,
  validarContrasena,
  validarRepetirContrasena,
  validarFechaNacimiento,
  validarTelefono,
  validarLongitudTexto
} from './validacion.js';
import { pedirConfirmacion } from './ui.js';

const COLECCION_USUARIOS = 'usuarios';
const COLECCION_MENSAJES = 'mensajes';

/* Lee de la API real o de los datos locales según la sesión activa */
async function obtenerListado(coleccion) {
  if (esSesionDemo()) {
    return obtenerDatosDemo(coleccion);
  }
  return obtenerTodos(coleccion);
}

/* Bloquea las escrituras de red en modo demostración sin romper la interfaz */
function avisarModoDemo(idEstado) {
  if (!esSesionDemo()) {
    return false;
  }
  mostrarEstadoFormulario(
    idEstado,
    'Modo demostración: los cambios no se guardan en la API.',
    'warning'
  );
  return true;
}

function notificarCambioSesion() {
  document.dispatchEvent(new window.CustomEvent('tj:sesion-cambiada'));
}

function mostrarEstadoFormulario(idParrafo, mensaje, tipoAlerta = null) {
  const parrafo = document.querySelector(idParrafo);
  if (parrafo) {
    parrafo.classList.add('alert');
    parrafo.classList.remove('alert--success', 'alert--warning', 'alert--error');
    if (tipoAlerta) {
      parrafo.classList.add('alert--' + tipoAlerta);
    }
    parrafo.textContent = mensaje;
  }
}

/* Muestra u oculta el mensaje de error y sincroniza aria-invalid para accesibilidad */
function mostrarError(campo, idParrafoError, mensaje) {
  const parrafo = document.querySelector(idParrafoError);

  if (mensaje) {
    campo.setAttribute('aria-invalid', 'true');
    parrafo.textContent = mensaje;
  } else {
    campo.removeAttribute('aria-invalid');
    parrafo.textContent = '';
  }
}

/* 0. INICIO DE SESIÓN SIMULADO (sessionStorage + json-server) */

function validarNombreLogin() {
  const campo = document.querySelector('#login-nombre');
  const error = validarLongitudTexto(campo.value, 3, 40, true);
  mostrarError(campo, '#err-login-nombre', error);
  return error === null;
}

function validarCorreoLogin() {
  const campo = document.querySelector('#login-correo');
  const error = validarEmail(campo.value, true);
  mostrarError(campo, '#err-login-correo', error);
  return error === null;
}

function limpiarErroresLogin() {
  mostrarError(document.querySelector('#login-nombre'), '#err-login-nombre', null);
  mostrarError(document.querySelector('#login-correo'), '#err-login-correo', null);
}

function sincronizarInterfazSesion() {
  const sesion = obtenerSesionActiva();
  const btnPerfil = document.querySelector('#btn-perfil');
  const nombreEl = document.querySelector('#usuario-activo-nombre');
  const cuentaEl = document.querySelector('#usuario-activo-cuenta');
  const btnCerrar = document.querySelector('#btn-cerrar-sesion');
  const formLogin = document.querySelector('#form-login');
  const infoSesion = document.querySelector('#info-sesion-activa');
  const textoSesion = document.querySelector('#texto-sesion-activa');
  const badgeSesion = document.querySelector('#badge-sesion-activa');
  const panelRegistro = document.querySelector('#panel-registro');
  const ayudaAcceso = document.querySelector('#ayuda-acceso');
  const tituloLogin = document.querySelector('#title-login');
  const textoPerfil = document.querySelector('#btn-perfil-texto');

  if (sesion) {
    if (textoPerfil) {
      textoPerfil.textContent = sesion.nombre;
    } else if (btnPerfil) {
      const textoSuplementario = btnPerfil.querySelector('span:not(.icon)');
      if (textoSuplementario) {
        textoSuplementario.textContent = sesion.nombre;
      }
    }
    if (nombreEl) { nombreEl.textContent = sesion.nombre; }
    if (cuentaEl) { cuentaEl.textContent = sesion.cuentaLabel; }
    if (btnCerrar) { btnCerrar.hidden = false; }
    if (formLogin) { formLogin.hidden = true; }
    if (infoSesion) { infoSesion.hidden = false; }
    if (badgeSesion) { badgeSesion.hidden = false; }
    if (panelRegistro) { panelRegistro.hidden = true; }
    if (tituloLogin) { tituloLogin.textContent = sesion.demo ? 'Sesión de demostración' : 'Cuenta activa'; }
    if (ayudaAcceso) {
      ayudaAcceso.textContent = sesion.demo
        ? 'Estás en modo demostración: los datos son locales y los cambios no se envían a la API.'
        : 'Sesión iniciada. Puedes gestionar tu cuenta o cerrar sesión cuando termines.';
    }
    if (textoSesion) {
      if (sesion.demo) {
        textoSesion.textContent = 'Modo demostración activo como ' + sesion.nombre + '. Los cambios no se guardan en la API.';
      } else {
        textoSesion.textContent = 'Sesión iniciada como ' + sesion.nombre + ' (' + sesion.correo + '). Puedes editar y borrar registros.';
      }
    }
  } else {
    if (textoPerfil) {
      textoPerfil.textContent = 'Cuenta';
    } else if (btnPerfil) {
      const textoSuplementario = btnPerfil.querySelector('span:not(.icon)');
      if (textoSuplementario) {
        textoSuplementario.textContent = 'Cuenta';
      }
    }
    if (nombreEl) { nombreEl.textContent = 'Invitado'; }
    if (cuentaEl) { cuentaEl.textContent = 'Sin sesión activa'; }
    if (btnCerrar) { btnCerrar.hidden = true; }
    if (formLogin) { formLogin.hidden = false; }
    if (infoSesion) { infoSesion.hidden = true; }
    if (badgeSesion) { badgeSesion.hidden = true; }
    if (panelRegistro) { panelRegistro.hidden = true; }
    if (tituloLogin) { tituloLogin.textContent = 'Iniciar sesión'; }
    if (ayudaAcceso) {
      ayudaAcceso.textContent = 'Inicia sesión para ver tu diario de trading. Si aún no tienes cuenta, puedes crearla aquí.';
    }
    if (textoSesion) { textoSesion.textContent = ''; }
  }
}

export function configurarSesionUsuario() {
  const formLogin = document.querySelector('#form-login');
  const inputNombre = document.querySelector('#login-nombre');
  const inputCorreo = document.querySelector('#login-correo');
  const btnCerrar = document.querySelector('#btn-cerrar-sesion');
  const btnDemo = document.querySelector('#btn-demo');

  if (inputNombre) {
    inputNombre.addEventListener('blur', validarNombreLogin);
    inputNombre.addEventListener('input', function () {
      if (inputNombre.getAttribute('aria-invalid') === 'true') {
        validarNombreLogin();
      }
    });
  }

  if (inputCorreo) {
    inputCorreo.addEventListener('blur', validarCorreoLogin);
    inputCorreo.addEventListener('input', function () {
      if (inputCorreo.getAttribute('aria-invalid') === 'true') {
        validarCorreoLogin();
      }
    });
  }

  if (formLogin) {
    formLogin.addEventListener('submit', async function (evento) {
      evento.preventDefault();
      mostrarEstadoFormulario('#estado-login', '');

      const nombreOk = validarNombreLogin();
      const correoOk = validarCorreoLogin();

      if (!nombreOk) { inputNombre.focus(); return; }
      if (!correoOk) { inputCorreo.focus(); return; }

      const parametros = new URLSearchParams();
      parametros.set('nombre', inputNombre.value.trim());
      parametros.set('correo', inputCorreo.value.trim());

      try {
        mostrarEstadoFormulario('#estado-login', 'Comprobando credenciales...');
        const encontrados = await obtenerTodos(COLECCION_USUARIOS, parametros);

        if (encontrados.length === 0) {
          mostrarEstadoFormulario('#estado-login', 'Acceso denegado: no existe ningún usuario con ese nombre y correo.', 'error');
          return;
        }

        iniciarSesionActiva(encontrados[0]);
        formLogin.reset();
        limpiarErroresLogin();
        mostrarEstadoFormulario('#estado-login', '');
        sincronizarInterfazSesion();
        notificarCambioSesion();
      } catch (error) {
        mostrarEstadoFormulario(
          '#estado-login',
          'No se pudo conectar con la API (' + error.message + '). Revisa que json-server esté levantado o entra en modo demostración.',
          'error'
        );
      }
    });
  }

  if (btnDemo) {
    btnDemo.addEventListener('click', function () {
      iniciarSesionDemo();
      limpiarErroresLogin();
      if (formLogin) { formLogin.reset(); }
      sincronizarInterfazSesion();
      notificarCambioSesion();
    });
  }

  if (btnCerrar) {
    btnCerrar.addEventListener('click', async function () {
      const confirmar = await pedirConfirmacion({
        titulo: '¿Cerrar sesión actual?',
        mensaje: 'Volverás al modo invitado y tendrás que iniciar sesión de nuevo para editar o eliminar registros.',
        textoConfirmar: 'Cerrar sesión',
        textoCancelar: 'Mantener sesión',
        peligrosa: false
      });
      if (!confirmar) return;

      cerrarSesionActiva();
      sincronizarInterfazSesion();
      cancelarEdicionUsuario();
      mostrarEstadoFormulario('#estado-login', 'Sesión cerrada correctamente.', 'success');
      notificarCambioSesion();
    });
  }

  sincronizarInterfazSesion();
}

/* 0.b PLAN DE ESTRATEGIA (localStorage por perfil) */

const CAMPOS_PLAN_ESTRATEGIA = [
  { vista: '#est-ver-entrada', campo: '#est-entrada', clave: 'entrada' },
  { vista: '#est-ver-salida', campo: '#est-salida', clave: 'salida' },
  { vista: '#est-ver-invalidacion', campo: '#est-invalidacion', clave: 'invalidacion' }
];

let planEstrategiaPorDefecto = null;

/* Guarda los textos iniciales del HTML para poder restaurarlos al cerrar sesión */
function capturarPlanEstrategiaPorDefecto() {
  if (planEstrategiaPorDefecto) {
    return;
  }

  planEstrategiaPorDefecto = {};
  CAMPOS_PLAN_ESTRATEGIA.forEach(function (item) {
    const elemento = document.querySelector(item.vista);
    planEstrategiaPorDefecto[item.clave] = elemento ? elemento.textContent.trim() : '';
  });
}

function aplicarPlanEstrategiaLectura(plan) {
  const valores = plan || planEstrategiaPorDefecto || {};
  CAMPOS_PLAN_ESTRATEGIA.forEach(function (item) {
    const elemento = document.querySelector(item.vista);
    if (elemento) {
      elemento.textContent = valores[item.clave] || '';
    }
  });
}

function limpiarErroresPlanEstrategia() {
  CAMPOS_PLAN_ESTRATEGIA.forEach(function (item) {
    const campo = document.querySelector(item.campo);
    if (campo) {
      campo.removeAttribute('aria-invalid');
    }
  });
  mostrarEstadoFormulario('#estado-estrategia', '');
}

function mostrarLecturaPlanEstrategia() {
  const lectura = document.querySelector('#estrategia-lectura');
  const formulario = document.querySelector('#form-estrategia');
  const btnEditar = document.querySelector('#btn-editar-estrategia');

  if (formulario) { formulario.hidden = true; }
  if (lectura) { lectura.hidden = false; }
  if (btnEditar) { btnEditar.hidden = false; }
}

function abrirEdicionPlanEstrategia() {
  const lectura = document.querySelector('#estrategia-lectura');
  const formulario = document.querySelector('#form-estrategia');
  const btnEditar = document.querySelector('#btn-editar-estrategia');

  CAMPOS_PLAN_ESTRATEGIA.forEach(function (item) {
    const campo = document.querySelector(item.campo);
    const vista = document.querySelector(item.vista);
    if (campo) {
      campo.value = vista ? vista.textContent.trim() : '';
      campo.removeAttribute('aria-invalid');
    }
  });

  mostrarEstadoFormulario('#estado-estrategia', '');
  if (lectura) { lectura.hidden = true; }
  if (btnEditar) { btnEditar.hidden = true; }
  if (formulario) { formulario.hidden = false; }

  const primeraRegla = document.querySelector('#est-entrada');
  if (primeraRegla) { primeraRegla.focus(); }
}

function cancelarEdicionPlanEstrategia() {
  limpiarErroresPlanEstrategia();
  mostrarLecturaPlanEstrategia();

  const btnEditar = document.querySelector('#btn-editar-estrategia');
  if (btnEditar) { btnEditar.focus(); }
}

function validarReglasPlanEstrategia() {
  const plan = {};
  let primerVacio = null;

  CAMPOS_PLAN_ESTRATEGIA.forEach(function (item) {
    const campo = document.querySelector(item.campo);
    const valor = campo ? campo.value.trim() : '';
    plan[item.clave] = valor;

    if (!campo) {
      return;
    }
    if (valor === '') {
      campo.setAttribute('aria-invalid', 'true');
      if (!primerVacio) { primerVacio = campo; }
    } else {
      campo.removeAttribute('aria-invalid');
    }
  });

  return { plan: plan, primerVacio: primerVacio };
}

function manejarEnvioPlanEstrategia(evento) {
  evento.preventDefault();

  const resultado = validarReglasPlanEstrategia();
  if (resultado.primerVacio) {
    mostrarEstadoFormulario(
      '#estado-estrategia',
      'Completa las tres reglas del plan antes de guardar.',
      'error'
    );
    resultado.primerVacio.focus();
    return;
  }

  if (!guardarPlanEstrategia(resultado.plan)) {
    mostrarEstadoFormulario(
      '#estado-estrategia',
      'No se pudo guardar el plan en este navegador. Revisa el almacenamiento local.',
      'error'
    );
    return;
  }

  aplicarPlanEstrategiaLectura(resultado.plan);
  limpiarErroresPlanEstrategia();
  mostrarEstadoFormulario('#estado-estrategia', 'Plan de estrategia guardado.', 'success');
  mostrarLecturaPlanEstrategia();

  const btnEditar = document.querySelector('#btn-editar-estrategia');
  if (btnEditar) { btnEditar.focus(); }
}

/* Carga el plan del perfil activo; sin sesión, restaura los textos del HTML */
export function cargarPlanEstrategia() {
  const formulario = document.querySelector('#form-estrategia');
  if (!formulario) {
    return;
  }

  capturarPlanEstrategiaPorDefecto();
  limpiarErroresPlanEstrategia();
  mostrarLecturaPlanEstrategia();

  const sesion = obtenerSesionActiva();
  aplicarPlanEstrategiaLectura(sesion ? obtenerPlanEstrategia() : null);
}

export function configurarPlanEstrategia() {
  const formulario = document.querySelector('#form-estrategia');
  const btnEditar = document.querySelector('#btn-editar-estrategia');
  const btnCancelar = document.querySelector('#btn-cancelar-estrategia');
  if (!formulario || !btnEditar || !btnCancelar) {
    return;
  }

  capturarPlanEstrategiaPorDefecto();
  btnEditar.addEventListener('click', abrirEdicionPlanEstrategia);
  btnCancelar.addEventListener('click', cancelarEdicionPlanEstrategia);
  formulario.addEventListener('submit', manejarEnvioPlanEstrategia);
  cargarPlanEstrategia();
}

/* 1. REGISTRO Y CRUD DE USUARIOS */

function esModoEdicionUsuario() {
  const campoId = document.querySelector('#reg-id');
  return campoId && campoId.value.trim() !== '';
}

function validarNombreUsuario() {
  const campo = document.querySelector('#reg-nombre');
  const error = validarLongitudTexto(campo.value, 3, 40, true);
  mostrarError(campo, '#err-reg-nombre', error);
  return error === null;
}

function validarCorreoUsuario() {
  const campo = document.querySelector('#reg-correo');
  const error = validarEmail(campo.value, true);
  mostrarError(campo, '#err-reg-correo', error);
  return error === null;
}

function validarPasswordUsuario() {
  const campo = document.querySelector('#reg-password');
  const obligatoria = !esModoEdicionUsuario();
  const error = validarContrasena(campo.value, 8, obligatoria);
  mostrarError(campo, '#err-reg-password', error);
  return error === null;
}

function validarPassword2Usuario() {
  const campo = document.querySelector('#reg-password2');
  const pass1 = document.querySelector('#reg-password').value;
  const obligatoria = !esModoEdicionUsuario();
  const error = validarRepetirContrasena(campo.value, pass1, obligatoria);
  mostrarError(campo, '#err-reg-password2', error);
  return error === null;
}

function validarFechaUsuario() {
  const campo = document.querySelector('#reg-fecha');
  const error = validarFechaNacimiento(campo.value, 18);
  mostrarError(campo, '#err-reg-fecha', error);
  return error === null;
}

function validarCondicionesUsuario() {
  const campo = document.querySelector('#reg-condiciones');
  const error = validarCasilla(campo.checked, 'Debes aceptar las condiciones de uso.');
  mostrarError(campo, '#err-reg-condiciones', error);
  return error === null;
}

function limpiarErroresUsuario() {
  mostrarError(document.querySelector('#reg-nombre'), '#err-reg-nombre', null);
  mostrarError(document.querySelector('#reg-correo'), '#err-reg-correo', null);
  mostrarError(document.querySelector('#reg-password'), '#err-reg-password', null);
  mostrarError(document.querySelector('#reg-password2'), '#err-reg-password2', null);
  mostrarError(document.querySelector('#reg-fecha'), '#err-reg-fecha', null);
  mostrarError(document.querySelector('#reg-condiciones'), '#err-reg-condiciones', null);
}

/* Restaura el formulario de usuarios al estado inicial de alta */
function cancelarEdicionUsuario() {
  const formulario = document.querySelector('#form-registro');
  formulario.reset();
  document.querySelector('#reg-id').value = '';
  document.querySelector('#titulo-form-usuario').textContent = 'Crear cuenta';
  document.querySelector('#btn-guardar-usuario').textContent = 'Crear cuenta';
  document.querySelector('#btn-cancelar-edicion').hidden = true;
  const panelRegistro = document.querySelector('#panel-registro');
  if (panelRegistro && obtenerSesionActiva()) {
    panelRegistro.hidden = true;
  }
  limpiarErroresUsuario();
}

/* Rellena el formulario con un usuario existente para actualizarlo (contraseña opcional) */
function cargarUsuarioParaEditar(usuario) {
  limpiarErroresUsuario();
  document.querySelector('#reg-id').value = String(usuario.id);
  document.querySelector('#reg-nombre').value = usuario.nombre;
  document.querySelector('#reg-correo').value = usuario.correo;
  document.querySelector('#reg-password').value = '';
  document.querySelector('#reg-password2').value = '';
  document.querySelector('#reg-fecha').value = usuario.fechaNacimiento;
  document.querySelector('#reg-condiciones').checked = usuario.aceptaCondiciones;

  document.querySelector('#titulo-form-usuario').textContent = 'Editar cuenta: ' + usuario.nombre;
  document.querySelector('#btn-guardar-usuario').textContent = 'Guardar cambios de cuenta';
  document.querySelector('#btn-cancelar-edicion').hidden = false;
  const panelRegistro = document.querySelector('#panel-registro');
  if (panelRegistro) {
    panelRegistro.hidden = false;
  }
  document.querySelector('#reg-nombre').focus();
}

/* Lee las cuentas del servidor REST (o del modo demo) y construye sus tarjetas */
export async function pintarUsuarios() {
  const contenedor = document.querySelector('#listado-usuarios');
  contenedor.textContent = '';

  const liCargando = document.createElement('li');
  liCargando.classList.add('card__meta');
  liCargando.textContent = 'Cargando cuentas...';
  contenedor.appendChild(liCargando);

  try {
    const usuarios = await obtenerListado(COLECCION_USUARIOS);
    contenedor.textContent = '';

    if (usuarios.length === 0) {
      const liVacio = document.createElement('li');
      liVacio.classList.add('card__meta');
      liVacio.textContent = 'Todavía no hay cuentas registradas.';
      contenedor.appendChild(liVacio);
      return;
    }

    const sesionActual = obtenerSesionActiva();

    usuarios.forEach(function (usuario) {
      const esActivo = sesionActual && String(sesionActual.id) === String(usuario.id);
      const li = document.createElement('li');
      const article = document.createElement('article');
      article.classList.add('card', 'o-stack');

      const header = document.createElement('header');
      header.classList.add('card__header');

      const titulo = document.createElement('h4');
      titulo.classList.add('card__title');
      titulo.textContent = usuario.nombre;

      const badge = document.createElement('span');
      badge.classList.add('badge', 'badge--success');
      badge.textContent = esActivo ? 'Cuenta actual' : 'Activa';

      header.appendChild(titulo);
      header.appendChild(badge);

      const pCorreo = document.createElement('p');
      pCorreo.classList.add('card__meta');
      pCorreo.textContent = usuario.correo;

      const pFecha = document.createElement('p');
      pFecha.classList.add('card__meta');
      pFecha.textContent = 'Nacimiento: ' + usuario.fechaNacimiento;

      article.appendChild(header);
      article.appendChild(pCorreo);
      article.appendChild(pFecha);

      if (sesionActual) {
        const grupoBotones = document.createElement('div');
        grupoBotones.classList.add('o-cluster');

        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.classList.add('button', 'button--secondary');
        const iconoEditar = document.createElement('span');
        iconoEditar.classList.add('icon', 'icon--pencil', 'icon--sm');
        iconoEditar.setAttribute('aria-hidden', 'true');
        const textoEditar = document.createElement('span');
        textoEditar.textContent = 'Editar';
        btnEditar.appendChild(iconoEditar);
        btnEditar.appendChild(textoEditar);
        btnEditar.addEventListener('click', async function () {
          try {
            const encontrado = esSesionDemo()
              ? obtenerDatosDemo(COLECCION_USUARIOS).find(function (item) { return item.id === usuario.id; })
              : await obtenerPorId(COLECCION_USUARIOS, usuario.id);
            if (encontrado) {
              cargarUsuarioParaEditar(encontrado);
            }
          } catch (error) {
            mostrarEstadoFormulario('#estado-registro', 'Error al cargar la cuenta: ' + error.message, 'error');
          }
        });

        const btnBorrar = document.createElement('button');
        btnBorrar.type = 'button';
        btnBorrar.classList.add('button', 'button--danger');
        btnBorrar.textContent = 'Borrar';
        btnBorrar.addEventListener('click', async function () {
          if (avisarModoDemo('#estado-registro')) {
            return;
          }
          const confirmar = await pedirConfirmacion({
            titulo: '¿Eliminar cuenta?',
            mensaje: 'Vas a eliminar la cuenta de «' + usuario.nombre + '». Esta acción es permanente y no se puede deshacer.',
            textoConfirmar: 'Eliminar cuenta',
            textoCancelar: 'Cancelar',
            peligrosa: true
          });
          if (!confirmar) {
            return;
          }
          try {
            await borrar(COLECCION_USUARIOS, usuario.id);
            if (String(document.querySelector('#reg-id').value) === String(usuario.id)) {
              cancelarEdicionUsuario();
            }
            if (String(sesionActual.id) === String(usuario.id)) {
              cerrarSesionActiva();
              sincronizarInterfazSesion();
              notificarCambioSesion();
            }
            mostrarEstadoFormulario('#estado-registro', 'Cuenta eliminada correctamente.', 'success');
            await pintarUsuarios();
            await pintarMensajes();
          } catch (error) {
            mostrarEstadoFormulario('#estado-registro', 'Error al borrar la cuenta: ' + error.message, 'error');
          }
        });

        grupoBotones.appendChild(btnEditar);
        grupoBotones.appendChild(btnBorrar);
        article.appendChild(grupoBotones);
      } else {
        const aviso = document.createElement('p');
        aviso.classList.add('card__meta');
        aviso.textContent = 'Inicia sesión para editar o eliminar cuentas.';
        article.appendChild(aviso);
      }

      li.appendChild(article);
      contenedor.appendChild(li);
    });
  } catch (error) {
    contenedor.textContent = '';
    const liError = document.createElement('li');
    liError.classList.add('alert', 'alert--error');
    liError.setAttribute('role', 'alert');
    liError.textContent = 'Error al cargar cuentas: ' + error.message;
    contenedor.appendChild(liError);
  }
}

export function configurarFormularioRegistro() {
  const formulario = document.querySelector('#form-registro');
  const inputNombre = document.querySelector('#reg-nombre');
  const inputCorreo = document.querySelector('#reg-correo');
  const inputPassword = document.querySelector('#reg-password');
  const inputPassword2 = document.querySelector('#reg-password2');
  const inputFecha = document.querySelector('#reg-fecha');
  const inputCondiciones = document.querySelector('#reg-condiciones');
  const btnCancelar = document.querySelector('#btn-cancelar-edicion');
  const btnMostrarRegistro = document.querySelector('#btn-mostrar-registro');
  const btnMostrarLogin = document.querySelector('#btn-mostrar-login');
  const panelRegistro = document.querySelector('#panel-registro');

  if (btnMostrarRegistro && panelRegistro) {
    btnMostrarRegistro.addEventListener('click', function () {
      panelRegistro.hidden = false;
      mostrarEstadoFormulario('#estado-registro', '');
      inputNombre.focus();
    });
  }

  if (btnMostrarLogin && panelRegistro) {
    btnMostrarLogin.addEventListener('click', function () {
      if (esModoEdicionUsuario()) {
        cancelarEdicionUsuario();
      }
      panelRegistro.hidden = true;
      mostrarEstadoFormulario('#estado-registro', '');
      const inputLogin = document.querySelector('#login-nombre');
      if (inputLogin) {
        inputLogin.focus();
      }
    });
  }

  inputNombre.addEventListener('blur', validarNombreUsuario);
  inputNombre.addEventListener('input', function () {
    if (inputNombre.getAttribute('aria-invalid') === 'true') {
      validarNombreUsuario();
    }
  });

  inputCorreo.addEventListener('blur', validarCorreoUsuario);
  inputCorreo.addEventListener('input', function () {
    if (inputCorreo.getAttribute('aria-invalid') === 'true') {
      validarCorreoUsuario();
    }
  });

  /* Validación cruzada: al cambiar la contraseña se revalida la confirmación
   * si ya tiene valor o si ya mostraba un error previo. */
  inputPassword.addEventListener('blur', function () {
    validarPasswordUsuario();
    if (inputPassword2.value !== '' || inputPassword2.getAttribute('aria-invalid') === 'true') {
      validarPassword2Usuario();
    }
  });
  inputPassword.addEventListener('input', function () {
    if (inputPassword.getAttribute('aria-invalid') === 'true') {
      validarPasswordUsuario();
    }
    if (inputPassword2.value !== '' || inputPassword2.getAttribute('aria-invalid') === 'true') {
      validarPassword2Usuario();
    }
  });

  inputPassword2.addEventListener('blur', validarPassword2Usuario);
  inputPassword2.addEventListener('input', function () {
    if (inputPassword2.getAttribute('aria-invalid') === 'true') {
      validarPassword2Usuario();
    }
  });

  inputFecha.addEventListener('blur', validarFechaUsuario);
  inputFecha.addEventListener('change', function () {
    if (inputFecha.getAttribute('aria-invalid') === 'true') {
      validarFechaUsuario();
    }
  });

  inputCondiciones.addEventListener('change', validarCondicionesUsuario);

  btnCancelar.addEventListener('click', cancelarEdicionUsuario);

  formulario.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    mostrarEstadoFormulario('#estado-registro', '');

    const nombreOk = validarNombreUsuario();
    const correoOk = validarCorreoUsuario();
    const passOk = validarPasswordUsuario();
    const pass2Ok = validarPassword2Usuario();
    const fechaOk = validarFechaUsuario();
    const condOk = validarCondicionesUsuario();

    if (!nombreOk) { inputNombre.focus(); return; }
    if (!correoOk) { inputCorreo.focus(); return; }
    if (!passOk) { inputPassword.focus(); return; }
    if (!pass2Ok) { inputPassword2.focus(); return; }
    if (!fechaOk) { inputFecha.focus(); return; }
    if (!condOk) { inputCondiciones.focus(); return; }

    if (avisarModoDemo('#estado-registro')) {
      return;
    }

    const idEdicion = document.querySelector('#reg-id').value.trim();
    const datosUsuario = {
      nombre: inputNombre.value.trim(),
      correo: inputCorreo.value.trim(),
      fechaNacimiento: inputFecha.value,
      aceptaCondiciones: inputCondiciones.checked
    };

    try {
      mostrarEstadoFormulario('#estado-registro', idEdicion !== '' ? 'Guardando cambios...' : 'Creando cuenta...');
      if (idEdicion !== '') {
        const actualizado = await actualizar(COLECCION_USUARIOS, idEdicion, datosUsuario, true);
        const sesion = obtenerSesionActiva();
        if (sesion && String(sesion.id) === String(idEdicion)) {
          iniciarSesionActiva(actualizado);
          sincronizarInterfazSesion();
        }
      } else {
        await crear(COLECCION_USUARIOS, datosUsuario);
      }

      cancelarEdicionUsuario();
      mostrarEstadoFormulario(
        '#estado-registro',
        idEdicion !== '' ? 'Cuenta actualizada correctamente.' : 'Cuenta creada correctamente.',
        'success'
      );
      if (obtenerSesionActiva()) {
        await pintarUsuarios();
      }
    } catch (error) {
      /* Si falla el servidor, NO llamamos a cancelarEdicionUsuario() para conservar lo escrito */
      mostrarEstadoFormulario('#estado-registro', 'No se pudo guardar la cuenta: ' + error.message, 'error');
    }
  });
}

/* 2. CONTACTO Y MENSAJES ENVIADOS */

function validarNombreContacto() {
  const campo = document.querySelector('#con-nombre');
  const error = validarLongitudTexto(campo.value, 2, 50, true);
  mostrarError(campo, '#err-con-nombre', error);
  return error === null;
}

function validarCorreoContacto() {
  const campo = document.querySelector('#con-correo');
  const error = validarEmail(campo.value, true);
  mostrarError(campo, '#err-con-correo', error);
  return error === null;
}

/* Validación condicional: el teléfono solo es obligatorio si se marca la casilla de llamada */
function validarTelefonoContacto() {
  const campo = document.querySelector('#con-telefono');
  const prefiereLlamada = document.querySelector('#con-llamar').checked;
  const error = validarTelefono(campo.value, prefiereLlamada);
  mostrarError(campo, '#err-con-telefono', error);
  return error === null;
}

function validarMotivoContacto() {
  const campo = document.querySelector('#con-motivo');
  const error = validarObligatorio(campo.value, 'motivo');
  mostrarError(campo, '#err-con-motivo', error);
  return error === null;
}

function validarMensajeContacto() {
  const campo = document.querySelector('#con-mensaje');
  const error = validarLongitudTexto(campo.value, 10, 300, true);
  mostrarError(campo, '#err-con-mensaje', error);
  return error === null;
}

function actualizarContadorMensaje() {
  const textarea = document.querySelector('#con-mensaje');
  const contador = document.querySelector('#contador-mensaje');
  contador.textContent = textarea.value.length + ' / 300';
}

function limpiarErroresContacto() {
  mostrarError(document.querySelector('#con-nombre'), '#err-con-nombre', null);
  mostrarError(document.querySelector('#con-correo'), '#err-con-correo', null);
  mostrarError(document.querySelector('#con-telefono'), '#err-con-telefono', null);
  mostrarError(document.querySelector('#con-motivo'), '#err-con-motivo', null);
  mostrarError(document.querySelector('#con-mensaje'), '#err-con-mensaje', null);
}

/* Lee los mensajes del servidor y construye las tarjetas con borrado condicional según sesión */
export async function pintarMensajes() {
  const contenedor = document.querySelector('#listado-mensajes');
  contenedor.textContent = '';

  const liCargando = document.createElement('li');
  liCargando.classList.add('card__meta');
  liCargando.textContent = 'Cargando mensajes...';
  contenedor.appendChild(liCargando);

  try {
    const mensajes = await obtenerListado(COLECCION_MENSAJES);
    contenedor.textContent = '';

    if (mensajes.length === 0) {
      const liVacio = document.createElement('li');
      liVacio.classList.add('card__meta');
      liVacio.textContent = 'No hay mensajes enviados.';
      contenedor.appendChild(liVacio);
      return;
    }

    const sesionActual = obtenerSesionActiva();

    mensajes.forEach(function (msg) {
      const li = document.createElement('li');
      const article = document.createElement('article');
      article.classList.add('card', 'o-stack');

      const header = document.createElement('header');
      header.classList.add('card__header');

      const titulo = document.createElement('h4');
      titulo.classList.add('card__title');
      titulo.textContent = msg.motivo;

      const fecha = document.createElement('span');
      fecha.classList.add('card__account');
      fecha.textContent = msg.fechaEnvio;

      header.appendChild(titulo);
      header.appendChild(fecha);

      const pRemitente = document.createElement('p');
      pRemitente.classList.add('card__meta');
      let infoContacto = msg.nombre + ' (' + msg.correo + ')';
      if (msg.prefiereLlamada) {
        infoContacto = infoContacto + ' · Llamada solicitada (' + msg.telefono + ')';
      } else if (msg.telefono !== '') {
        infoContacto = infoContacto + ' · Tel: ' + msg.telefono;
      }
      pRemitente.textContent = infoContacto;

      const pMensaje = document.createElement('p');
      pMensaje.textContent = msg.mensaje;

      article.appendChild(header);
      article.appendChild(pRemitente);
      article.appendChild(pMensaje);

      if (sesionActual) {
        const grupoBotones = document.createElement('div');
        grupoBotones.classList.add('o-cluster');

        const btnBorrar = document.createElement('button');
        btnBorrar.type = 'button';
        btnBorrar.classList.add('button', 'button--danger');
        btnBorrar.textContent = 'Borrar';
        btnBorrar.addEventListener('click', async function () {
          if (avisarModoDemo('#estado-contacto')) {
            return;
          }
          const confirmar = await pedirConfirmacion({
            titulo: '¿Eliminar mensaje?',
            mensaje: 'Se borrará definitivamente la consulta sobre «' + msg.motivo + '».',
            textoConfirmar: 'Eliminar mensaje',
            textoCancelar: 'Cancelar',
            peligrosa: true
          });
          if (!confirmar) {
            return;
          }
          try {
            await borrar(COLECCION_MENSAJES, msg.id);
            mostrarEstadoFormulario('#estado-contacto', 'Mensaje eliminado correctamente.', 'success');
            await pintarMensajes();
          } catch (error) {
            mostrarEstadoFormulario('#estado-contacto', 'Error al borrar mensaje: ' + error.message, 'error');
          }
        });

        grupoBotones.appendChild(btnBorrar);
        article.appendChild(grupoBotones);
      } else {
        const aviso = document.createElement('p');
        aviso.classList.add('card__meta');
        aviso.textContent = 'Inicia sesión para borrar mensajes.';
        article.appendChild(aviso);
      }

      li.appendChild(article);
      contenedor.appendChild(li);
    });
  } catch (error) {
    contenedor.textContent = '';
    const liError = document.createElement('li');
    liError.classList.add('alert', 'alert--error');
    liError.setAttribute('role', 'alert');
    liError.textContent = 'Error al cargar mensajes: ' + error.message;
    contenedor.appendChild(liError);
  }
}

export function configurarFormularioContacto() {
  const formulario = document.querySelector('#form-contacto');
  const inputNombre = document.querySelector('#con-nombre');
  const inputCorreo = document.querySelector('#con-correo');
  const inputTelefono = document.querySelector('#con-telefono');
  const checkLlamar = document.querySelector('#con-llamar');
  const selectMotivo = document.querySelector('#con-motivo');
  const inputMensaje = document.querySelector('#con-mensaje');

  inputNombre.addEventListener('blur', validarNombreContacto);
  inputNombre.addEventListener('input', function () {
    if (inputNombre.getAttribute('aria-invalid') === 'true') {
      validarNombreContacto();
    }
  });

  inputCorreo.addEventListener('blur', validarCorreoContacto);
  inputCorreo.addEventListener('input', function () {
    if (inputCorreo.getAttribute('aria-invalid') === 'true') {
      validarCorreoContacto();
    }
  });

  inputTelefono.addEventListener('blur', validarTelefonoContacto);
  inputTelefono.addEventListener('input', function () {
    if (inputTelefono.getAttribute('aria-invalid') === 'true') {
      validarTelefonoContacto();
    }
  });

  /* Validación cruzada: al marcar o desmarcar la llamada se revalida el teléfono al instante */
  checkLlamar.addEventListener('change', function () {
    if (checkLlamar.checked || inputTelefono.getAttribute('aria-invalid') === 'true') {
      validarTelefonoContacto();
    }
  });

  selectMotivo.addEventListener('blur', validarMotivoContacto);
  selectMotivo.addEventListener('change', validarMotivoContacto);

  inputMensaje.addEventListener('blur', validarMensajeContacto);
  inputMensaje.addEventListener('input', function () {
    actualizarContadorMensaje();
    if (inputMensaje.getAttribute('aria-invalid') === 'true') {
      validarMensajeContacto();
    }
  });

  actualizarContadorMensaje();

  /* Precarga el nombre y correo del último envío si no han caducado */
  const recuerdo = obtenerRecuerdoContacto();
  if (recuerdo) {
    inputNombre.value = recuerdo.nombre;
    inputCorreo.value = recuerdo.correo;
    inputTelefono.value = recuerdo.telefono;
    checkLlamar.checked = recuerdo.prefiereLlamada;
  }

  formulario.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    mostrarEstadoFormulario('#estado-contacto', '');

    const nombreOk = validarNombreContacto();
    const correoOk = validarCorreoContacto();
    const telOk = validarTelefonoContacto();
    const motivoOk = validarMotivoContacto();
    const msgOk = validarMensajeContacto();

    if (!nombreOk) {
      inputNombre.focus();
      return;
    }
    if (!correoOk) {
      inputCorreo.focus();
      return;
    }
    if (!telOk) {
      inputTelefono.focus();
      return;
    }
    if (!motivoOk) {
      selectMotivo.focus();
      return;
    }
    if (!msgOk) {
      inputMensaje.focus();
      return;
    }

    if (avisarModoDemo('#estado-contacto')) {
      return;
    }

    /* Guarda la fecha en formato ISO (AAAA-MM-DD), recuerda nombre/correo y mantiene ambos tras reset() */
    const hoy = new Date().toISOString().slice(0, 10);
    const nuevoMensaje = {
      nombre: inputNombre.value.trim(),
      correo: inputCorreo.value.trim(),
      telefono: inputTelefono.value.trim(),
      motivo: selectMotivo.value,
      prefiereLlamada: checkLlamar.checked,
      mensaje: inputMensaje.value.trim(),
      fechaEnvio: hoy
    };

    try {
      mostrarEstadoFormulario('#estado-contacto', 'Enviando mensaje...');
      await crear(COLECCION_MENSAJES, nuevoMensaje);

      guardarRecuerdoContacto(
        nuevoMensaje.nombre,
        nuevoMensaje.correo,
        nuevoMensaje.telefono,
        nuevoMensaje.prefiereLlamada
      );
      formulario.reset();
      inputNombre.value = nuevoMensaje.nombre;
      inputCorreo.value = nuevoMensaje.correo;
      inputTelefono.value = nuevoMensaje.telefono;
      checkLlamar.checked = nuevoMensaje.prefiereLlamada;
      limpiarErroresContacto();
      actualizarContadorMensaje();
      mostrarEstadoFormulario('#estado-contacto', 'Mensaje enviado correctamente.', 'success');
      await pintarMensajes();
    } catch (error) {
      /* Si falla el servidor, NO reseteamos el formulario para conservar lo escrito */
      mostrarEstadoFormulario('#estado-contacto', 'No se pudo enviar el mensaje: ' + error.message, 'error');
    }
  });
}
