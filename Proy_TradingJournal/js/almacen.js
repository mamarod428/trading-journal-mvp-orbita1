const URL_API = 'http://localhost:3000';
const CLAVE_RECUERDO_CONTACTO = 'orbita_recuerdo_contacto';
const DIAS_CADUCIDAD_CONTACTO = 7;
const CLAVE_SESION_USUARIO = 'orbita_sesion_activa';
const CLAVE_PLAN_ESTRATEGIA = 'tj_plan_estrategia';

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
  if (esSesionDemo()) {
    const lista = Array.isArray(DATOS_DEMO[coleccion]) ? DATOS_DEMO[coleccion] : [];
    const maxId = lista.reduce(function (max, item) {
      const numero = Number(item.id);
      if (Number.isFinite(numero) && numero > max) {
        return numero;
      }
      return max;
    }, 0);
    const registro = Object.assign({}, dato, { id: maxId + 1 });
    if (Array.isArray(DATOS_DEMO[coleccion])) {
      DATOS_DEMO[coleccion].push(registro);
    }
    return registro;
  }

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
  if (esSesionDemo()) {
    const lista = Array.isArray(DATOS_DEMO[coleccion]) ? DATOS_DEMO[coleccion] : null;
    if (!lista) {
      throw new Error('Colección demo no disponible: ' + coleccion);
    }
    const indice = lista.findIndex(function (item) {
      return String(item.id) === String(id);
    });
    if (indice === -1) {
      throw new Error('No se encontró ' + coleccion + '/' + id + ' en modo demo');
    }
    const actual = lista[indice];
    const actualizado = parcial
      ? Object.assign({}, actual, dato, { id: actual.id })
      : Object.assign({}, dato, { id: actual.id });
    lista[indice] = actualizado;
    return actualizado;
  }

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

/* Guarda los datos de contacto del último envío con fecha de caducidad en milisegundos */
export function guardarRecuerdoContacto(nombre, correo, telefono = '', prefiereLlamada = false) {
  const milisegundosCaducidad = DIAS_CADUCIDAD_CONTACTO * 24 * 60 * 60 * 1000;
  const registro = {
    nombre: nombre,
    correo: correo,
    telefono: telefono,
    prefiereLlamada: Boolean(prefiereLlamada),
    expiraEn: Date.now() + milisegundosCaducidad
  };
  localStorage.setItem(CLAVE_RECUERDO_CONTACTO, JSON.stringify(registro));
}

/* Recupera los datos de contacto recordados; si han caducado, los elimina y devuelve null */
export function obtenerRecuerdoContacto() {
  const texto = localStorage.getItem(CLAVE_RECUERDO_CONTACTO);
  if (!texto) {
    return null;
  }

  try {
    const registro = JSON.parse(texto);
    if (
      !registro ||
      typeof registro !== 'object' ||
      typeof registro.expiraEn !== 'number' ||
      Number.isNaN(registro.expiraEn) ||
      Date.now() > registro.expiraEn
    ) {
      localStorage.removeItem(CLAVE_RECUERDO_CONTACTO);
      return null;
    }

    return {
      nombre: typeof registro.nombre === 'string' ? registro.nombre : '',
      correo: typeof registro.correo === 'string' ? registro.correo : '',
      telefono: typeof registro.telefono === 'string' ? registro.telefono : '',
      prefiereLlamada: registro.prefiereLlamada === true,
      expiraEn: registro.expiraEn
    };
  } catch {
    localStorage.removeItem(CLAVE_RECUERDO_CONTACTO);
    return null;
  }
}

export function iniciarSesionActiva(usuario) {
  const sesion = {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    cuentaLabel: 'Axi Select · Fase Incubation',
    demo: false
  };
  sessionStorage.setItem(CLAVE_SESION_USUARIO, JSON.stringify(sesion));
  return sesion;
}

export function iniciarSesionDemo() {
  const sesion = {
    id: 'demo',
    nombre: 'Trader Demo',
    correo: 'demo@trading.local',
    cuentaLabel: 'Datos de ejemplo · sin sincronización con el servidor',
    demo: true
  };
  sessionStorage.setItem(CLAVE_SESION_USUARIO, JSON.stringify(sesion));
  return sesion;
}

export function obtenerSesionActiva() {
  const texto = sessionStorage.getItem(CLAVE_SESION_USUARIO);
  return texto ? JSON.parse(texto) : null;
}

export function esSesionDemo() {
  const sesion = obtenerSesionActiva();
  return Boolean(sesion && sesion.demo);
}

export function cerrarSesionActiva() {
  sessionStorage.removeItem(CLAVE_SESION_USUARIO);
}

/* El plan se aísla por perfil: cada usuario y la demo tienen su propia clave */
function obtenerClavePlanEstrategia() {
  const sesion = obtenerSesionActiva();
  if (!sesion || sesion.id === undefined || sesion.id === null) {
    return CLAVE_PLAN_ESTRATEGIA;
  }
  return CLAVE_PLAN_ESTRATEGIA + ':' + String(sesion.id) + (sesion.demo ? ':demo' : '');
}

/* Devuelve null si no hay plan, el JSON está corrupto o falta alguna regla,
 * para que la interfaz conserve los textos iniciales del HTML. */
export function obtenerPlanEstrategia() {
  try {
    const texto = localStorage.getItem(obtenerClavePlanEstrategia());
    if (!texto) {
      return null;
    }

    const registro = JSON.parse(texto);
    if (!registro || typeof registro !== 'object') {
      return null;
    }

    const plan = {
      entrada: typeof registro.entrada === 'string' ? registro.entrada.trim() : '',
      salida: typeof registro.salida === 'string' ? registro.salida.trim() : '',
      invalidacion: typeof registro.invalidacion === 'string' ? registro.invalidacion.trim() : ''
    };
    if (!plan.entrada || !plan.salida || !plan.invalidacion) {
      return null;
    }
    return plan;
  } catch {
    return null;
  }
}

/* Guarda las tres reglas del plan del perfil activo; false si no se pudo escribir */
export function guardarPlanEstrategia(plan) {
  const registro = {
    entrada: String((plan && plan.entrada) || '').trim(),
    salida: String((plan && plan.salida) || '').trim(),
    invalidacion: String((plan && plan.invalidacion) || '').trim()
  };

  if (!registro.entrada || !registro.salida || !registro.invalidacion) {
    return false;
  }

  try {
    localStorage.setItem(obtenerClavePlanEstrategia(), JSON.stringify(registro));
    return true;
  } catch {
    return false;
  }
}

const DATOS_DEMO = {
  cuentas: [
    { id: 1, nombre: 'Cuenta Principal', limiteDiario: 500, drawdownMax: 10 },
    { id: 2, nombre: 'Cuenta Prácticas', limiteDiario: 300, drawdownMax: 8 }
  ],
  sesiones: [
    { id: 1, fecha: '2026-10-01', dia: 1, cuentaId: 1, resultado: '+1.5R', resultadoR: 1.5, dentroPlan: true, infracciones: 0, resumen: 'Apertura limpia respetando el stop.' },
    { id: 2, fecha: '2026-10-02', dia: 2, cuentaId: 1, resultado: '+2.0R', resultadoR: 2, dentroPlan: true, infracciones: 0, resumen: 'Buena gestión del objetivo.' },
    { id: 3, fecha: '2026-10-05', dia: 5, cuentaId: 1, resultado: '-1.0R', resultadoR: -1, dentroPlan: true, infracciones: 0, resumen: 'Pérdida controlada dentro del riesgo.' },
    { id: 4, fecha: '2026-10-07', dia: 7, cuentaId: 1, resultado: '+1.8R', resultadoR: 1.8, dentroPlan: true, infracciones: 0, resumen: 'Jornada constante en la sesión de Londres.' },
    { id: 5, fecha: '2026-10-09', dia: 9, cuentaId: 1, resultado: '+0.8R', resultadoR: 0.8, dentroPlan: false, infracciones: 1, motivos: ['Cierre anticipado'], resumen: 'Cierre anticipado tras volatilidad inicial.' },
    { id: 6, fecha: '2026-10-12', dia: 12, cuentaId: 1, resultado: '+2.2R', resultadoR: 2.2, dentroPlan: true, infracciones: 0, resumen: 'Jornada excelente dentro del plan.' },
    { id: 7, fecha: '2026-10-14', dia: 14, cuentaId: 2, resultado: '-0.5R', resultadoR: -0.5, dentroPlan: true, infracciones: 0, resumen: 'Pocas entradas y disciplina correcta.' },
    { id: 8, fecha: '2026-10-16', dia: 16, cuentaId: 2, resultado: '+1.2R', resultadoR: 1.2, dentroPlan: true, infracciones: 0, resumen: 'Ejecución calmada sin sobreoperar.' },
    { id: 9, fecha: '2026-10-19', dia: 19, cuentaId: 1, resultado: '+1.0R', resultadoR: 1, dentroPlan: true, infracciones: 0, resumen: 'Buen control emocional en la jornada.' },
    { id: 10, fecha: '2026-10-21', dia: 21, cuentaId: 2, resultado: '-1.0R', resultadoR: -1, dentroPlan: false, infracciones: 1, motivos: ['Entrada anticipada'], resumen: 'Entrada impulsiva tras noticia.' }
  ],
  usuarios: [
    { id: 1, nombre: 'demo', correo: 'demo@trading.local', fechaNacimiento: '2000-01-01', aceptaCondiciones: true }
  ],
  mensajes: [
    { id: 1, nombre: 'demo', correo: 'demo@trading.local', telefono: '', motivo: 'Consulta general', prefiereLlamada: false, mensaje: 'Mensaje de ejemplo en modo demostración.', fechaEnvio: '2026-10-21' }
  ]
};

export function obtenerDatosDemo(coleccion, parametros = null) {
  const base = Array.isArray(DATOS_DEMO[coleccion]) ? DATOS_DEMO[coleccion].slice() : [];
  if (!parametros) {
    return base;
  }

  let resultado = base;
  const texto = (parametros.get('q') || '').trim().toLowerCase();
  if (texto) {
    resultado = resultado.filter(function (item) {
      return Object.values(item).some(function (valor) {
        return String(valor).toLowerCase().includes(texto);
      });
    });
  }

  const dentroPlan = parametros.get('dentroPlan');
  if (dentroPlan === 'true' || dentroPlan === 'false') {
    const esperado = dentroPlan === 'true';
    resultado = resultado.filter(function (item) {
      return item.dentroPlan === esperado;
    });
  }

  const sort = parametros.get('_sort');
  const order = parametros.get('_order') === 'asc' ? 'asc' : 'desc';
  if (sort) {
    resultado.sort(function (a, b) {
      const va = a[sort];
      const vb = b[sort];
      if (va === vb) return 0;
      if (va > vb) return order === 'asc' ? 1 : -1;
      return order === 'asc' ? -1 : 1;
    });
  }

  return resultado;
}
