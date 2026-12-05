/* Conecta el DOM con la capa de validación (validacion.js)
 * y la capa de persistencia en localStorage (almacen.js).
 */
import {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  borrar,
  guardarRecuerdoContacto,
  obtenerRecuerdoContacto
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

/* Claves independientes en localStorage para cada colección de datos */
const COLECCION_USUARIOS = 'usuarios';
const COLECCION_MENSAJES = 'mensajes';

function mostrarEstadoFormulario(idParrafo, mensaje) {
  const parrafo = document.querySelector(idParrafo);
  if (parrafo) {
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

/* 1. REGISTRO Y CRUD DE USUARIOS */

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
  const error = validarContrasena(campo.value, 8);
  mostrarError(campo, '#err-reg-password', error);
  return error === null;
}

function validarPassword2Usuario() {
  const campo = document.querySelector('#reg-password2');
  const pass1 = document.querySelector('#reg-password').value;
  const error = validarRepetirContrasena(campo.value, pass1);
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
  document.querySelector('#titulo-form-usuario').textContent = 'Registrar nuevo usuario';
  document.querySelector('#btn-guardar-usuario').textContent = 'Guardar usuario';
  document.querySelector('#btn-cancelar-edicion').hidden = true;
  limpiarErroresUsuario();
}

/* Rellena el formulario con un usuario existente para actualizarlo (sin precargar contraseña) */
function cargarUsuarioParaEditar(usuario) {
  limpiarErroresUsuario();
  document.querySelector('#reg-id').value = String(usuario.id);
  document.querySelector('#reg-nombre').value = usuario.nombre;
  document.querySelector('#reg-correo').value = usuario.correo;
  document.querySelector('#reg-password').value = '';
  document.querySelector('#reg-password2').value = '';
  document.querySelector('#reg-fecha').value = usuario.fechaNacimiento;
  document.querySelector('#reg-condiciones').checked = usuario.aceptaCondiciones;

  document.querySelector('#titulo-form-usuario').textContent = 'Editar usuario: ' + usuario.nombre;
  document.querySelector('#btn-guardar-usuario').textContent = 'Actualizar usuario';
  document.querySelector('#btn-cancelar-edicion').hidden = false;
  document.querySelector('#reg-nombre').focus();
}

/* Lee los usuarios guardados en localStorage y construye sus tarjetas en el DOM */
export async function pintarUsuarios() {
  const contenedor = document.querySelector('#listado-usuarios');
  contenedor.textContent = '';

  const liCargando = document.createElement('li');
  liCargando.classList.add('card__meta');
  liCargando.textContent = 'Cargando usuarios...';
  contenedor.appendChild(liCargando);

  try {
    const usuarios = await obtenerTodos(COLECCION_USUARIOS);
    contenedor.textContent = '';

    if (usuarios.length === 0) {
      const liVacio = document.createElement('li');
      liVacio.classList.add('card__meta');
      liVacio.textContent = 'Todavía no hay usuarios registrados.';
      contenedor.appendChild(liVacio);
      return;
    }

    usuarios.forEach(function (usuario) {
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
      badge.textContent = 'Activo';

      header.appendChild(titulo);
      header.appendChild(badge);

      const pCorreo = document.createElement('p');
      pCorreo.classList.add('card__meta');
      pCorreo.textContent = usuario.correo;

      const pFecha = document.createElement('p');
      pFecha.classList.add('card__meta');
      pFecha.textContent = 'Nacimiento: ' + usuario.fechaNacimiento;

      const grupoBotones = document.createElement('div');
      grupoBotones.classList.add('o-cluster');

      const btnEditar = document.createElement('button');
      btnEditar.type = 'button';
      btnEditar.classList.add('button', 'button--secondary');
      btnEditar.textContent = 'Editar';
      btnEditar.addEventListener('click', async function () {
        try {
          const encontrado = await obtenerPorId(COLECCION_USUARIOS, usuario.id);
          if (encontrado) {
            cargarUsuarioParaEditar(encontrado);
          }
        } catch (error) {
          mostrarEstadoFormulario('#estado-registro', 'Error al cargar usuario: ' + error.message);
        }
      });

      const btnBorrar = document.createElement('button');
      btnBorrar.type = 'button';
      btnBorrar.classList.add('button', 'button--danger');
      btnBorrar.textContent = 'Borrar';
      btnBorrar.addEventListener('click', async function () {
        if (!confirm('¿Seguro que quieres eliminar este usuario?')) {
          return;
        }
        try {
          await borrar(COLECCION_USUARIOS, usuario.id);
          if (Number(document.querySelector('#reg-id').value) === usuario.id) {
            cancelarEdicionUsuario();
          }
          await pintarUsuarios();
        } catch (error) {
          mostrarEstadoFormulario('#estado-registro', 'Error al borrar usuario: ' + error.message);
        }
      });

      grupoBotones.appendChild(btnEditar);
      grupoBotones.appendChild(btnBorrar);

      article.appendChild(header);
      article.appendChild(pCorreo);
      article.appendChild(pFecha);
      article.appendChild(grupoBotones);
      li.appendChild(article);
      contenedor.appendChild(li);
    });
  } catch (error) {
    contenedor.textContent = '';
    const liError = document.createElement('li');
    liError.classList.add('card__meta');
    liError.setAttribute('role', 'alert');
    liError.textContent = 'Error al cargar usuarios: ' + error.message;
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

  inputPassword.addEventListener('blur', validarPasswordUsuario);
  inputPassword.addEventListener('input', function () {
    if (inputPassword.getAttribute('aria-invalid') === 'true') {
      validarPasswordUsuario();
    }
    if (inputPassword2.getAttribute('aria-invalid') === 'true') {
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

    const idEdicion = document.querySelector('#reg-id').value;
    const datosUsuario = {
      nombre: inputNombre.value.trim(),
      correo: inputCorreo.value.trim(),
      fechaNacimiento: inputFecha.value,
      aceptaCondiciones: inputCondiciones.checked
    };

    try {
      mostrarEstadoFormulario('#estado-registro', 'Guardando usuario...');
      if (idEdicion !== '') {
        await actualizar(COLECCION_USUARIOS, Number(idEdicion), datosUsuario);
      } else {
        await crear(COLECCION_USUARIOS, datosUsuario);
      }

      cancelarEdicionUsuario();
      mostrarEstadoFormulario('#estado-registro', 'Usuario guardado correctamente.');
      await pintarUsuarios();
    } catch (error) {
      /* Si falla el servidor, NO llamamos a cancelarEdicionUsuario() para conservar lo escrito */
      mostrarEstadoFormulario('#estado-registro', 'No se pudo guardar el usuario: ' + error.message);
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

/* Lee los mensajes del servidor y construye las tarjetas con su botón de borrado */
export async function pintarMensajes() {
  const contenedor = document.querySelector('#listado-mensajes');
  contenedor.textContent = '';

  const liCargando = document.createElement('li');
  liCargando.classList.add('card__meta');
  liCargando.textContent = 'Cargando mensajes...';
  contenedor.appendChild(liCargando);

  try {
    const mensajes = await obtenerTodos(COLECCION_MENSAJES);
    contenedor.textContent = '';

    if (mensajes.length === 0) {
      const liVacio = document.createElement('li');
      liVacio.classList.add('card__meta');
      liVacio.textContent = 'No hay mensajes enviados.';
      contenedor.appendChild(liVacio);
      return;
    }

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

      const grupoBotones = document.createElement('div');
      grupoBotones.classList.add('o-cluster');

      const btnBorrar = document.createElement('button');
      btnBorrar.type = 'button';
      btnBorrar.classList.add('button', 'button--danger');
      btnBorrar.textContent = 'Borrar';
      btnBorrar.addEventListener('click', async function () {
        if (!confirm('¿Seguro que quieres borrar este mensaje?')) {
          return;
        }
        try {
          await borrar(COLECCION_MENSAJES, msg.id);
          await pintarMensajes();
        } catch (error) {
          mostrarEstadoFormulario('#estado-contacto', 'Error al borrar mensaje: ' + error.message);
        }
      });

      grupoBotones.appendChild(btnBorrar);

      article.appendChild(header);
      article.appendChild(pRemitente);
      article.appendChild(pMensaje);
      article.appendChild(grupoBotones);
      li.appendChild(article);
      contenedor.appendChild(li);
    });
  } catch (error) {
    contenedor.textContent = '';
    const liError = document.createElement('li');
    liError.classList.add('card__meta');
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
      guardarRecuerdoContacto(nuevoMensaje.nombre, nuevoMensaje.correo);
      formulario.reset();
      inputNombre.value = nuevoMensaje.nombre;
      inputCorreo.value = nuevoMensaje.correo;
      limpiarErroresContacto();
      actualizarContadorMensaje();
      mostrarEstadoFormulario('#estado-contacto', 'Mensaje enviado correctamente.');
      await pintarMensajes();
    } catch (error) {
      /* Si falla el servidor, NO reseteamos el formulario para conservar lo escrito */
      mostrarEstadoFormulario('#estado-contacto', 'No se pudo enviar el mensaje: ' + error.message);
    }
  });
}