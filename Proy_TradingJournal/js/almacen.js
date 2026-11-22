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