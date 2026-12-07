const URL_API = 'http://localhost:3000';
const CLAVE_RECUERDO_CONTACTO = 'orbita_recuerdo_contacto';
const DIAS_CADUCIDAD_CONTACTO = 7;

export async function obtenerTodos(coleccion, parametros = null) {
  const query = parametros && parametros.toString() ? '?' + parametros.toString() : '';
  const respuesta = await fetch(URL_API + '/' + coleccion + query);

  if (!respuesta.ok) {
    throw new Error('Error ' + respuesta.status + ' al obtener ' + coleccion);
  }
  return respuesta.json();
}

export async function obtenerPorId(coleccion, id) {
  const respuesta = await fetch(URL_API + '/' + coleccion + '/' + id);

  if (!respuesta.ok) {
    throw new Error('Error ' + respuesta.status + ' al obtener ' + coleccion + '/' + id);
  }
  return respuesta.json();
}

export async function crear(coleccion, dato) {
  const respuesta = await fetch(URL_API + '/' + coleccion, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato)
  });

  if (!respuesta.ok) {
    throw new Error('Error ' + respuesta.status + ' al crear en ' + coleccion);
  }
  return respuesta.json();
}

export async function actualizar(coleccion, id, dato, parcial = false) {
  const respuesta = await fetch(URL_API + '/' + coleccion + '/' + id, {
    method: parcial ? 'PATCH' : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato)
  });

  if (!respuesta.ok) {
    throw new Error('Error ' + respuesta.status + ' al actualizar ' + coleccion + '/' + id);
  }
  return respuesta.json();
}

export async function borrar(coleccion, id) {
  const respuesta = await fetch(URL_API + '/' + coleccion + '/' + id, {
    method: 'DELETE'
  });

  if (!respuesta.ok) {
    throw new Error('Error ' + respuesta.status + ' al borrar en ' + coleccion + '/' + id);
  }
  return respuesta.json();
}

/* Guarda el último nombre y correo de contacto con fecha de caducidad en milisegundos */
export function guardarRecuerdoContacto(nombre, correo) {
  const milisegundosCaducidad = DIAS_CADUCIDAD_CONTACTO * 24 * 60 * 60 * 1000;
  const registro = {
    nombre: nombre,
    correo: correo,
    expiraEn: Date.now() + milisegundosCaducidad
  };
  localStorage.setItem(CLAVE_RECUERDO_CONTACTO, JSON.stringify(registro));
}

/* Recupera el nombre y correo recordados; si ha caducado, lo elimina y devuelve null */
export function obtenerRecuerdoContacto() {
  const texto = localStorage.getItem(CLAVE_RECUERDO_CONTACTO);
  if (!texto) {
    return null;
  }

  const registro = JSON.parse(texto);
  if (Date.now() > registro.expiraEn) {
    localStorage.removeItem(CLAVE_RECUERDO_CONTACTO);
    return null;
  }

  return registro;
}

const CLAVE_SESION_USUARIO = 'orbita_sesion_activa';

export function iniciarSesionActiva(usuario) {
  const sesion = {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    cuentaLabel: 'Axi Select · Fase Incubation'
  };
  sessionStorage.setItem(CLAVE_SESION_USUARIO, JSON.stringify(sesion));
  return sesion;
}

export function obtenerSesionActiva() {
  const texto = sessionStorage.getItem(CLAVE_SESION_USUARIO);
  return texto ? JSON.parse(texto) : null;
}

export function cerrarSesionActiva() {
  sessionStorage.removeItem(CLAVE_SESION_USUARIO);
}