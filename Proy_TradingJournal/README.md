# Diario de Trading

## Puesta en marcha del proyecto

1. Entra en la carpeta del proyecto e instala las dependencias de desarrollo (`json-server` y `eslint`):
   ```bash
   cd Proy_TradingJournal
   npm install
   ```
2. Arranca la API REST local en una terminal (escucha en `http://localhost:3000` sobre `db.json`):
   ```bash
   npm run api
   ```
3. En otra terminal (o mediante Live Server en VS Code, ignorando `db.json` en `.vscode/settings.json`), sirve `Proy_TradingJournal/index.html` para cargar la aplicación en el navegador.
4. Para comprobar la calidad del código con ESLint:
   ```bash
   npx eslint js/
   ```

---

## Hito 1

Primera entrega del proyecto: estructura modular en JavaScript (`datos.js`, `ui.js`, `main.js`), validación con ESLint sin errores, arquitectura CSS inicial por capas (`@layer`) y primera pieza funcional (menú, listado y detalle).

### 1. Backlog (ordenado por prioridad)
- [x] **Preparación del proyecto:** Estructura de carpetas (`css/`, `js/`), `index.html` semántico, configuración de ESLint (`eslint.config.mjs`) sin errores y documentación inicial.
- [x] **Entidades de ejemplo (`js/datos.js`):** Definición y exportación de `cuentas`, `sesiones` (10 registros relacionados mediante `cuentaId`) y `diasCalendario`.
- [x] **Menú de navegación:** Navegación funcional entre las vistas `Dashboard`, `Diario` e `Histórico` gestionando `aria-current="page"` y el atributo `hidden`.
- [x] **Indicadores, calendario y listado (`js/ui.js`):** Generación dinámica desde JavaScript de las tarjetas de métricas (a partir de `cuentas` y `sesiones`), el calendario de jornadas operadas y el listado de sesiones en `Histórico`.
- [x] **Detalle de sesión (`<dialog>`):** Apertura de ficha modal con los datos completos de la sesión y su cuenta asociada al pulsar sobre un día operado o una tarjeta del histórico.
- [x] **Capa de datos y validación (`js/almacen.js`, `js/validacion.js`):** Persistencia CRUD en `localStorage` y funciones puras de validación reutilizables.
- [x] **Formulario de registro y CRUD de usuarios (`js/formularios.js`):** Alta, edición, listado y borrado con confirmación sin guardar contraseñas en claro.
- [x] **Formulario de contacto y mensajes enviados (`js/formularios.js`):** Validación condicional de teléfono, contador de caracteres, historial con borrado y recuerdo de datos con caducidad.
- [x] **Migración a API REST (`json-server`), búsqueda remota y sesión simulada (`sessionStorage`):** Sustitución de `datos.js` y `localStorage` de datos por `fetch` con `async/await` en `almacen.js`, filtrado/ordenación mediante `URLSearchParams`, lectura de `ayuda.txt` y control de acceso en cabecera.
- [x] **Registro operativo en `Diario`:** Alta y edición de sesiones desde el modal (`POST`/`PATCH /sesiones`), con refresco de métricas, calendario, alertas e histórico sin recargar.

### 2. Mapa de pantallas
- **Dashboard:** Muestra los 3 indicadores principales de riesgo y disciplina (drawdown máximo restante, límite de pérdida diaria y estado disciplinar), el calendario interactivo con acceso directo al detalle de cada día operado y el resumen de rendimiento acumulado.
- **Diario:** Muestra el listado dinámico de sesiones fuera de plan con su contador y queda preparada para incorporar el formulario de registro de nuevas sesiones.
- **Histórico:** Listado de tarjetas de sesiones generado desde `ui.js` y `almacen.js`, con buscador, filtro por disciplina, ordenación remota y botón para abrir la ficha completa en el diálogo de detalle.
- **Usuarios:** Accesible desde el menú de «Usuario» de la cabecera; incluye formulario de inicio de sesión simulado (`#form-login`), formulario de alta/edición y listado de usuarios registrados.
- **Contacto:** Accesible desde el pie de página y desde el menú de usuario; incluye formulario de consulta, guía de ayuda cargada desde `ayuda.txt` y listado de mensajes enviados.

---

## Hito 2

Ampliación de la aplicación SPA con formularios accesibles, validación en vivo sin recargar la página y persistencia real en el navegador mediante `localStorage`.

### Ejecución y comprobación
1. Abrir `Proy_TradingJournal/index.html` con un servidor local (por ejemplo, Live Server) para cargar los módulos ES (`type="module"`).
2. Comprobar calidad de código con ESLint:
   ```bash
   cd Proy_TradingJournal
   npx eslint js/
   ```

### Mapa de validación

#### Formulario de registro y edición de usuarios (`#form-registro`)

| Campo | Regla | Mensaje de error |
| :--- | :--- | :--- |
| Nombre de usuario (`#reg-nombre`) | Obligatorio; entre 3 y 40 caracteres tras recortar espacios. | `Este campo es obligatorio.` / `Debe tener al menos 3 caracteres.` / `No puede superar los 40 caracteres.` |
| Correo electrónico (`#reg-correo`) | Obligatorio; formato válido mediante expresión regular. | `El correo electrónico es obligatorio.` / `Introduce un correo electrónico válido (ejemplo@dominio.com).` |
| Contraseña (`#reg-password`) | Obligatorio en alta (opcional al editar); mínimo 8 caracteres, al menos 1 mayúscula y 1 número (no se guarda en servidor). | `La contraseña es obligatoria.` / `La contraseña debe tener al menos 8 caracteres.` / `La contraseña debe incluir al menos una letra mayúscula.` / `La contraseña debe incluir al menos un número.` |
| Repetir contraseña (`#reg-password2`) | Obligatorio si se indica contraseña; debe coincidir exactamente con `#reg-password`. | `Debes repetir la contraseña.` / `Las contraseñas no coinciden.` |
| Fecha de nacimiento (`#reg-fecha`) | Obligatorio; fecha válida no futura y edad mínima de 18 años. | `La fecha de nacimiento es obligatoria.` / `La fecha introducida no es válida.` / `La fecha de nacimiento no puede ser futura.` / `Debes tener al menos 18 años para registrarte.` |
| Condiciones de uso (`#reg-condiciones`) | Casilla obligatoria marcada antes de enviar. | `Debes aceptar las condiciones de uso.` |

#### Formulario de contacto y soporte (`#form-contacto`)

| Campo | Regla | Mensaje de error |
| :--- | :--- | :--- |
| Nombre (`#con-nombre`) | Obligatorio; entre 2 y 50 caracteres. | `Este campo es obligatorio.` / `Debe tener al menos 2 caracteres.` / `No puede superar los 50 caracteres.` |
| Correo electrónico (`#con-correo`) | Obligatorio; formato válido mediante expresión regular. | `El correo electrónico es obligatorio.` / `Introduce un correo electrónico válido (ejemplo@dominio.com).` |
| Teléfono (`#con-telefono`) | Opcional por defecto; pasa a ser obligatorio si se marca «Prefiero que me llaméis». 9 dígitos empezando por 6, 7, 8 o 9. | `El teléfono es obligatorio si prefieres que te llamemos.` / `Introduce un teléfono válido de 9 dígitos (empezando por 6, 7, 8 o 9).` |
| Motivo (`#con-motivo`) | Selección obligatoria de una opción válida. | `El campo motivo es obligatorio.` |
| Mensaje (`#con-mensaje`) | Obligatorio; entre 10 y 300 caracteres con contador en vivo (`0 / 300`). | `Este campo es obligatorio.` / `Debe tener al menos 10 caracteres.` / `No puede superar los 300 caracteres.` |

### Qué se ha hecho
- **Capa de datos (`js/almacen.js`):** Implementadas las 5 operaciones CRUD (`obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar`) sobre `localStorage` y las funciones de recuerdo de contacto (`guardarRecuerdoContacto` y `obtenerRecuerdoContacto`) con caducidad de 7 días en `localStorage`.
- **Capa de validación (`js/validacion.js`):** Funciones puras separadas del DOM que devuelven el mensaje de error o `null`.
- **Formularios y CRUD (`js/formularios.js`):** Validación progresiva (`blur` e `input` solo tras error), sincronización de `aria-invalid` y `aria-describedby`, foco automático al primer campo con error, conversión de tipos al guardar (booleano en casillas, fecha en formato ISO `AAAA-MM-DD`), borrado con `confirm()` y actualización del DOM sin recargar.

### Qué falta
- Implementar el formulario interactivo de la vista **Diario** para registrar nuevas sesiones operativas y conectarlas con el Dashboard y el Histórico en el siguiente hito.
- Sustituir el botón de texto «Usuario» de la cabecera por un icono de perfil cuando se integre el sistema de iconos.

### Qué ha costado más
- Coordinar las validaciones cruzadas (la coincidencia de contraseñas al modificar la primera y la obligatoriedad condicional del teléfono al marcar o desmarcar la casilla de llamada) sin mostrar errores antes de tiempo.

---

## Hito 3

Migración de la capa de persistencia a una API REST falsa (`json-server` sobre `db.json`), gestión de asincronía con `fetch` y `async/await`, búsqueda/filtrado/ordenación delegados al servidor mediante `URLSearchParams` e inicio de sesión simulado con `sessionStorage`.

### Distribución del almacenamiento
- **API REST (`db.json` vía `json-server`):** Almacena todas las entidades CRUD de la aplicación (`cuentas`, `sesiones`, `usuarios` y `mensajes`).
- **`sessionStorage`:** Guarda únicamente la sesión simulada del trader activo (`orbita_sesion_activa`), manteniéndose al recargar la pestaña y eliminándose al cerrarla.
- **`localStorage`:** Conserva solo el recuerdo temporal de nombre y correo del formulario de contacto con caducidad de 7 días (`orbita_recuerdo_contacto`).

### Mapa de recursos de `db.json` y métodos HTTP (`http://localhost:3000`)

| Colección | Métodos usados en la app | Uso principal |
| :--- | :--- | :--- |
| `/cuentas` | `GET` | Carga de cuentas de trading para KPIs del Dashboard y etiquetas de sesiones. |
| `/sesiones` | `GET` (con `q`, `dentroPlan`, `_sort`, `_order`) | Dashboard, calendario, sesiones fuera de plan y búsqueda/filtrado en Histórico. |
| `/usuarios` | `GET`, `POST`, `PATCH`, `DELETE` | Validación de login simulado (`GET` filtrado) y CRUD completo en la vista Usuarios. |
| `/mensajes` | `GET`, `POST`, `DELETE` | Envío, listado y borrado de mensajes en la vista Contacto. |

### Mapa de validación del formulario de acceso (`#form-login`)

| Campo | Regla | Mensaje de error |
| :--- | :--- | :--- |
| Nombre de usuario (`#login-nombre`) | Obligatorio; entre 3 y 40 caracteres tras recortar espacios. | `Este campo es obligatorio.` / `Debe tener al menos 3 caracteres.` / `No puede superar los 40 caracteres.` |
| Correo electrónico (`#login-correo`) | Obligatorio; formato válido mediante expresión regular. | `El correo electrónico es obligatorio.` / `Introduce un correo electrónico válido (ejemplo@dominio.com).` |
| Comprobación contra API | Debe coincidir con un registro existente en `/usuarios` (`nombre` y `correo`). | `Acceso denegado: no existe ningún usuario con ese nombre y correo.` |

### Guía rápida de comprobación del Hito 3
1. **Errores de red y conservación de formularios:** Detén `npm run api` y recarga la página o intenta enviar un usuario/mensaje. Deben aparecer avisos con `role="alert"` en los listados y el formulario no debe vaciar los campos escritos al fallar el servidor.
2. **Búsqueda sin resultados:** En **Histórico**, escribe un texto inexistente en el buscador para comprobar que el servidor responde `[]` y la interfaz muestra el estado de lista vacía.
3. **Ciclo de vida de `sessionStorage`:** Inicia sesión en **Usuarios** con un registro real de `db.json`, comprueba que aparecen los botones *Editar* y *Borrar* y tu nombre en la cabecera, pulsa `F5` (la sesión se mantiene) y abre la app en una pestaña nueva o pulsa *Cerrar sesión* (vuelve al estado *Invitado* y se ocultan las acciones de gestión).

### 1. Ventajas e inconvenientes de la carga asíncrona frente a tener los datos en el código
* **Ventajas:** Desacopla los datos del código fuente (eliminando `datos.js`), permite persistir cambios entre sesiones y delegar búsquedas, filtros y ordenaciones al servidor sin procesar todos los registros en memoria desde el arranque.
* **Inconvenientes:** Introduce latencia de red y posibles fallos de conexión o respuestas HTTP de error (`404`, `500`), lo que obliga a manejar estados intermedios y errores de forma explícita.
* **Cambios realizados en la app:** Todas las funciones de `almacen.js`, `formularios.js` y `main.js` pasaron a ser `async`, esperando las respuestas con `await` dentro de bloques `try/catch`. Además, se incorporaron estados visibles de *«Cargando...»*, avisos de lista vacía y mensajes de error accesibles (`role="alert"`), conservando los datos escritos en los formularios cuando falla el servidor.

### 2. Por qué `fetch` con `async/await` frente a `XMLHttpRequest` o `.then()`
* Frente a `XMLHttpRequest` (basado en eventos y *callbacks* mucho más verbosos), `fetch` ofrece una API moderna basada en Promesas.
* Frente a encadenar `.then()`, `async/await` permite escribir la lógica asíncrona de forma secuencial y legible, centralizando tanto los fallos de red como las comprobaciones de `!respuesta.ok` en un único bloque `try/catch`.

Fragmento de `js/almacen.js`:

```javascript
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
```

### 3. Qué protege y qué no el inicio de sesión simulado, y qué haría falta en una app real
* **Qué protege y qué no:** Guardar el trader conectado en `sessionStorage` mantiene la sesión activa solo durante la pestaña abierta y adapta la interfaz sin recargar (muestra el nombre en la cabecera y habilita los botones *Editar* y *Borrar* en usuarios y mensajes). Sin embargo, **no aporta seguridad real**: no valida contraseñas, cualquier usuario puede inspeccionar o alterar `sessionStorage` desde DevTools y ocultar botones en el cliente no impide lanzar peticiones `DELETE` o `PATCH` directamente contra `http://localhost:3000`.
* **Qué haría falta en una app real:** Un backend sobre HTTPS que almacene las contraseñas **hasheadas** (`bcrypt` o `Argon2`), emita tokens de sesión firmados (por ejemplo, JWT en cookies `HttpOnly` y `Secure`) tras autenticar en el servidor y verifique permisos mediante *middleware* antes de ejecutar cualquier operación de escritura o borrado.

### 4. Peticiones reales de la app comparadas con la carga del fichero de texto
* **Peticiones REST con parámetros en URL (`GET`):** Tanto al validar el acceso en `#form-login` como al filtrar y ordenar en **Histórico**, los criterios viajan codificados en la *query string* mediante `URLSearchParams`, sin cuerpo (`body` vacío):
  * **Login:** `GET http://localhost:3000/usuarios?nombre=Manuel&correo=manuel%40dominio.com`
  * **Filtrado y ordenación en Histórico:** `GET http://localhost:3000/sesiones?q=overtrading&dentroPlan=false&_sort=fecha&_order=desc`
  * **Formato de respuesta:** Llegan con cabecera `Content-Type: application/json; charset=utf-8` y se parsean con `respuesta.json()` obteniendo un array de objetos JavaScript (o `[]` si no hay coincidencias). En `POST` y `PATCH`, los datos viajan en el `body` serializados con `JSON.stringify()` y cabecera `Content-Type: application/json`.
* **Petición de texto plano (`ayuda.txt`):** En `cargarAyuda()` se lanza `GET ./ayuda.txt` sin parámetros en la URL ni cuerpo; la respuesta llega como `text/plain` y se lee directamente como cadena mediante `respuesta.text()` para insertarla con `textContent`.

### Qué se ha hecho
- **Capa asíncrona (`js/almacen.js`):** Sustituidas las operaciones síncronas por peticiones `fetch` (`GET`, `POST`, `PATCH`, `DELETE`) sobre `json-server`, manteniendo en `localStorage` únicamente el recuerdo temporal del formulario de contacto (7 días) y delegando la sesión activa a `sessionStorage`.
- **Filtrado y ordenación en servidor:** Construidos dinámicamente con `URLSearchParams` desde la vista `Histórico`, con *debounce* en el buscador de texto.
- **Gestión de estados y errores:** Indicadores de carga, mensajes de lista vacía y alertas accesibles (`role="alert"`) sin perder los datos introducidos en los formularios ante fallos de red.
- **Inicio de sesión simulado (`#form-login`):** Validación accesible, comprobación remota contra `/usuarios`, actualización en vivo de la cabecera y control condicional de botones de edición y borrado.

### Qué ha costado más
- Coordinar el renderizado inicial y los refrescos tras cada operación CRUD (`crear`, `actualizar`, `borrar`) para esperar siempre la confirmación de la API antes de actualizar el DOM y el estado de sesión en `sessionStorage`, además de hacer la contraseña opcional únicamente en modo edición.

### Qué falta
- Añadir validación de negocio adicional al guardar jornadas (por ejemplo, límites por cuenta) y sincronizar el alta/edición con el servidor remoto cuando la app deje de usar `localhost`.

---

## Hito 4

La aplicación pasa a ser una SPA real: todo sigue viviendo en un único `index.html`, pero las vistas se alternan sin recargar la página. El `hash` de la URL (`#/panel`, `#/diario`, …) es ahora la fuente de verdad: si se pulsa F5, se pega el enlace en otra pestaña o se usa el botón de atrás del navegador, la vista se recupera sola. La clase `Enrutador` aplica además una guardia de sesión: sin trader conectado, cualquier ruta privada redirige a `#/acceso`, y cerrar sesión desde una ruta protegida hace lo mismo.

### Backlog (cerrado)

- [x] Auditoría previa de navegación, vistas públicas/privadas, enlaces internos y botones sin manejador en `index.html`, `main.js`, `ui.js`, `formularios.js` y `almacen.js`.
- [x] Clase `Enrutador` en `js/enrutador.js` con `constructor`, campos y métodos privados (`#`), `Map` de rutas, ruta por defecto y *fallback*.
- [x] Sustitución de `data-section`/`configurarMenu()` por enlaces `data-ruta` gestionados por el enrutador, con `aria-current="page"` sincronizado.
- [x] Sincronización con `location.hash` y `hashchange`: F5, URL pegada y navegación del navegador conservan la vista.
- [x] Guardia de sesión: `#/panel`, `#/diario`, `#/historico` y `#/contacto` exigen sesión y redirigen a `#/acceso`; el cierre de sesión desde una ruta protegida también redirige.
- [x] Guarda inicial `if (!this.#iniciado) { return; }` en `reevaluar()` para que el arranque de `sincronizarAcceso()` no choque con `enrutador.iniciar()`.
- [x] `window.scrollTo(0, 0)` al cambiar de vista, también al entrar desde el enlace «Contacto» del pie.
- [x] Cierre de `#session-dialog` por instantánea del formulario (incluidos los `.chip` con `aria-pressed`) y limpieza del listener `cancel` en `pedirConfirmacion()`.
- [x] Persistencia del plan de estrategia por perfil y recarga al sincronizar la sesión.
- [x] Guardado real de jornadas: alta (`POST /sesiones`) y edición (`PATCH /sesiones/:id`) desde el modal, con bloqueo del botón durante la petición, refresco de panel/métricas/calendario/alertas/histórico y error visible sin cerrar el modal.
- [x] Limpieza de `console.log` de pruebas y sustitución de los mensajes de prueba de `db.json` por un único mensaje de ejemplo.

### Mapa de rutas

| Ruta | Vista (`id` del `section`) | Sesión | Uso en la interfaz |
| :--- | :--- | :--- | :--- |
| `#/acceso` | `#view-account` | Pública | «Acceso y cuenta» del menú y destino de la guardia de sesión. |
| `#/panel` | `#view-dashboard` | Requiere sesión | Marca de la cabecera y «Panel diario». Es la ruta por defecto y el *fallback*. |
| `#/diario` | `#view-diary` | Requiere sesión | Enlace «Diario» de la navegación principal. |
| `#/historico` | `#view-history` | Requiere sesión | Enlace «Histórico» de la navegación principal. |
| `#/contacto` | `#view-contact` | Requiere sesión | «Soporte y límites de riesgo» del menú de cuenta y «Contacto» del pie. |

### Comportamiento de la URL

- Al arrancar sin hash, el enrutador normaliza a `#/panel`; si no hay sesión, la guardia sustituye ese destino por `#/acceso` con `history.replaceState`, sin añadir una entrada inútil al historial.
- Una ruta desconocida cae al *fallback* (`#/panel` con sesión, `#/acceso` sin ella).
- Los fragments que no empiezan por `#/` —como `#main-content` del enlace de salto— no se tratan como rutas, para no romper la accesibilidad del skip-link.
- El inicio de sesión o el modo demo desde `#/acceso` lleva a `#/panel`; el cierre de sesión desde cualquier ruta privada vuelve a `#/acceso`.
- Las decisiones personales detrás de estos cambios están recogidas en `DECISIONES.md`.

### Comprobación

Desde `Proy_TradingJournal/`:

```bash
npx eslint js/
```

Además se ejecutaron los arneses temporales con jsdom: 19/19 comprobaciones del enrutador y 150/150 de las comprobaciones previas (interfaz, renderizado, calendario, plan de estrategia y cierre de diálogos).