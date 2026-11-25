# Diario de Trading

## Hito 1

Primera entrega del proyecto: estructura modular en JavaScript (`datos.js`, `ui.js`, `main.js`), validación con ESLint sin errores, arquitectura CSS por capas (`@layer`) y primera pieza funcional (menú, listado y detalle).

### 1. Backlog (ordenado por prioridad)
- [x] **Preparación del proyecto:** Estructura de carpetas (`css/`, `js/`), `index.html` semántico, configuración de ESLint (`eslint.config.mjs`) sin errores y documentación inicial.
- [x] **Entidades de ejemplo (`js/datos.js`):** Definición y exportación de `cuentas`, `sesiones` (10 registros relacionados mediante `cuentaId`) y `diasCalendario`.
- [x] **Menú de navegación:** Navegación funcional entre las vistas `Dashboard`, `Diario` e `Histórico` gestionando `aria-current="page"` y el atributo `hidden`.
- [x] **Indicadores, calendario y listado (`js/ui.js`):** Generación dinámica desde JavaScript de las tarjetas de métricas (a partir de `cuentas` y `sesiones`), el calendario de jornadas operadas y el listado de sesiones en `Histórico`.
- [x] **Detalle de sesión (`<dialog>`):** Apertura de ficha modal con los datos completos de la sesión y su cuenta asociada al pulsar sobre un día operado o una tarjeta del histórico.
- [x] **Capa de datos y validación (`js/almacen.js`, `js/validacion.js`):** Persistencia CRUD en `localStorage` y funciones puras de validación reutilizables.
- [x] **Formulario de registro y CRUD de usuarios (`js/formularios.js`):** Alta, edición, listado y borrado con confirmación sin guardar contraseñas en claro.
- [x] **Formulario de contacto y mensajes enviados (`js/formularios.js`):** Validación condicional de teléfono, contador de caracteres, historial con borrado y recuerdo de datos con caducidad.

### 2. Mapa de pantallas
- **Dashboard:** Muestra los 3 indicadores principales de riesgo y disciplina (drawdown máximo restante, límite de pérdida diaria y estado disciplinar), el calendario interactivo con acceso directo al detalle de cada día operado y el resumen de rendimiento acumulado.
- **Diario:** Vista enlazada en el menú principal, preparada para incorporar el formulario de registrar sesiones más adelante.
- **Histórico:** Listado de tarjetas de sesiones generado desde `datos.js` y `ui.js`, con botón para abrir la ficha completa en el diálogo de detalle.
- **Usuarios:** Accesible desde el botón «Usuario» de la cabecera; incluye formulario de alta/edición y listado de usuarios registrados.
- **Contacto:** Accesible desde el pie de página y desde el enlace de soporte en Usuarios; incluye formulario de consulta y listado de mensajes enviados.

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
| Contraseña (`#reg-password`) | Obligatorio; mínimo 8 caracteres, al menos 1 mayúscula y 1 número (no se guarda en `localStorage`). | `La contraseña es obligatoria.` / `La contraseña debe tener al menos 8 caracteres.` / `La contraseña debe incluir al menos una letra mayúscula.` / `La contraseña debe incluir al menos un número.` |
| Repetir contraseña (`#reg-password2`) | Obligatorio; debe coincidir exactamente con `#reg-password`. | `Debes repetir la contraseña.` / `Las contraseñas no coinciden.` |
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