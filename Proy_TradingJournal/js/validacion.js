const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONO = /^(?:\+34)?[6789]\d{8}$/;
const REGEX_MAYUSCULA = /[A-Z]/;
const REGEX_NUMERO = /[0-9]/;


export function normalizarTelefono(valor) {
  return String(valor || '').trim().replace(/[\s-]+/g, '');
}

export function validarObligatorio(valor, nombreCampo) {
  const limpio = String(valor || '').trim();
  if (limpio.length === 0) {
    return 'El campo ' + nombreCampo + ' es obligatorio.';
  }
  return null;
}

export function validarCasilla(marcado, mensaje) {
  if (!marcado) {
    return mensaje;
  }
  return null;
}

export function validarEmail(valor, esObligatorio) {
  const limpio = String(valor || '').trim();
  if (limpio.length === 0) {
    return esObligatorio ? 'El correo electrónico es obligatorio.' : null;
  }
  if (!REGEX_EMAIL.test(limpio)) {
    return 'Introduce un correo electrónico válido (ejemplo@dominio.com).';
  }
  return null;
}

export function validarContrasena(valor, minLongitud, esObligatorio = true) {
  const texto = String(valor || '');
  const minimo = minLongitud || 8;

  if (texto.length === 0) {
    return esObligatorio ? 'La contraseña es obligatoria.' : null;
  }
  if (texto.length < minimo) {
    return 'La contraseña debe tener al menos ' + minimo + ' caracteres.';
  }
  if (!REGEX_MAYUSCULA.test(texto)) {
    return 'La contraseña debe incluir al menos una letra mayúscula.';
  }
  if (!REGEX_NUMERO.test(texto)) {
    return 'La contraseña debe incluir al menos un número.';
  }
  return null;
}

export function validarRepetirContrasena(valor, contrasenaOriginal, esObligatorio = true) {
  const texto = String(valor || '');
  const original = String(contrasenaOriginal || '');

  if (texto.length === 0 && original.length === 0 && !esObligatorio) {
    return null;
  }
  if (texto.length === 0) {
    return 'Debes repetir la contraseña.';
  }
  if (texto !== original) {
    return 'Las contraseñas no coinciden.';
  }
  return null;
}

export function validarFechaNacimiento(valor, edadMinima) {
  const texto = String(valor || '').trim();
  const minima = edadMinima || 18;

  if (texto.length === 0) {
    return 'La fecha de nacimiento es obligatoria.';
  }

  const fecha = new Date(texto + 'T00:00:00');
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (Number.isNaN(fecha.getTime())) {
    return 'La fecha introducida no es válida.';
  }
  if (fecha > hoy) {
    return 'La fecha de nacimiento no puede ser futura.';
  }

  let edad = hoy.getFullYear() - fecha.getFullYear();
  const mesDiferencia = hoy.getMonth() - fecha.getMonth();
  if (mesDiferencia < 0 || (mesDiferencia === 0 && hoy.getDate() < fecha.getDate())) {
    edad = edad - 1;
  }

  if (edad < minima) {
    return 'Debes tener al menos ' + minima + ' años para registrarte.';
  }
  return null;
}

export function validarTelefono(valor, esObligatorio) {
  const sinExtremos = String(valor || '').trim();
  if (sinExtremos.length === 0) {
    return esObligatorio ? 'El teléfono es obligatorio si prefieres que te llamemos.' : null;
  }

  const limpio = normalizarTelefono(sinExtremos);
  if (!REGEX_TELEFONO.test(limpio)) {
    return 'Introduce un teléfono válido de 9 dígitos (empezando por 6, 7, 8 o 9).';
  }
  return null;
}

export function validarLongitudTexto(valor, min, max, esObligatorio) {
  const limpio = String(valor || '').trim();
  if (limpio.length === 0) {
    return esObligatorio ? 'Este campo es obligatorio.' : null;
  }
  if (min && limpio.length < min) {
    return 'Debe tener al menos ' + min + ' caracteres.';
  }
  if (max && limpio.length > max) {
    return 'No puede superar los ' + max + ' caracteres.';
  }
  return null;
}