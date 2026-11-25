const CLAVE_RECUERDO_CONTACTO = 'orbita_recuerdo_contacto';
const DIAS_CADUCIDAD_CONTACTO = 7;

function guardarColeccion(coleccion, datos) {
  localStorage.setItem(coleccion, JSON.stringify(datos));
}

export function obtenerTodos(coleccion) {
  const texto = localStorage.getItem(coleccion);
  if (!texto) {
    return [];
  }
  return JSON.parse(texto);
}

export function obtenerPorId(coleccion, id) {
  const lista = obtenerTodos(coleccion);
  const idBuscado = Number(id);
  const encontrado = lista.find(function (item) {
    return item.id === idBuscado;
  });
  return encontrado || null;
}

export function crear(coleccion, dato) {
  const lista = obtenerTodos(coleccion);
  const nuevoRegistro = Object.assign({ id: Date.now() }, dato);
  lista.push(nuevoRegistro);
  guardarColeccion(coleccion, lista);
  return nuevoRegistro;
}

export function actualizar(coleccion, id, dato) {
  const lista = obtenerTodos(coleccion);
  const idBuscado = Number(id);
  let actualizado = null;

  const nuevaLista = lista.map(function (item) {
    if (item.id === idBuscado) {
      actualizado = Object.assign({}, item, dato, { id: item.id });
      return actualizado;
    }
    return item;
  });

  if (actualizado) {
    guardarColeccion(coleccion, nuevaLista);
  }
  return actualizado;
}

export function borrar(coleccion, id) {
  const lista = obtenerTodos(coleccion);
  const idBuscado = Number(id);
  const nuevaLista = lista.filter(function (item) {
    return item.id !== idBuscado;
  });

  if (nuevaLista.length === lista.length) {
    return false;
  }

  guardarColeccion(coleccion, nuevaLista);
  return true;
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