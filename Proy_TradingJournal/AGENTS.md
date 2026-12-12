# AGENTS.md — Trading Journal

## Reglas obligatorias
- Lee y aplica siempre la skill `metodo-dawfs` (`.opencode/skills/metodo-dawfs/SKILL.md`).
- Propón siempre un `[PLAN]` antes de modificar archivos (justificando decisiones de diseño, arquitectura CSS/JS, accesibilidad o persistencia) y entrega una `[COMPROBACIÓN]` al terminar cada bloque.
- No modifiques archivos sin aprobación explícita del plan cuando la tarea requiera revisión previa.

## Arquitectura y estructura del proyecto
Estructura de archivos de la aplicación en este directorio (`Proy_TradingJournal/`):

- `index.html`: SPA multipantalla (`#sec-dashboard`, `#sec-diario`, `#sec-historico`, `#sec-usuarios`, `#sec-contacto`). Usa HTML5 semántico, `<dialog>` nativo (`#detail-dialog`), Popover API (`#menu-usuario`) y atributos ARIA (`aria-current`, `aria-invalid`, `aria-live`, `role="list"`).
- `css/main.css`: Arquitectura ITCSS organizada estrictamente con `@layer settings, generic, elements, objects, components, utilities;`. Emplea tokens CSS (`:root`) para colores, espaciados, radios, tipografía y elevaciones. Ninguna regla de componente debe quedar fuera de `@layer`.
- `js/main.js`: Punto de entrada ES Module, navegación entre vistas SPA y gestión del tema claro/oscuro (`tj_tema`).
- `js/almacen.js`: Capa de persistencia. Cliente REST (`fetch` contra `http://localhost:3000` para `usuarios` y `mensajes`), recuerdo de contacto en `localStorage` (`orbita_recuerdo_contacto` con caducidad de 7 días) y sesión simulada en `sessionStorage` (`orbita_sesion_activa`).
- `js/validacion.js`: Funciones puras de validación y expresiones regulares (`REGEX_EMAIL`, `REGEX_TELEFONO`, etc.), desacopladas del DOM.
- `js/formularios.js`: Enlace DOM-validación-persistencia, manejo de eventos (`blur`, `input`, `change`, `submit`), feedback accesible (`aria-invalid`) y CRUD de usuarios/mensajes.
- `js/ui.js`: Utilidades de interfaz y diálogos modales de confirmación (`pedirConfirmacion`).
- `db.json` y `package.json`: API REST simulada con `json-server` en el puerto `3000` y configuración de ESLint (`eslint.config.mjs`).

## Convenciones técnicas y comprobación
- **JavaScript:** ES Modules nativos sin frameworks externos, sin manipulación insegura de `innerHTML` con datos de usuario (usar `textContent` y `createElement`).
- **CSS:** Respetar el orden de capas ITCSS y los tokens definidos en `@layer settings`.
- **Comandos de verificación (ejecutar desde este directorio):**
  - API local: `npm run api` (levanta `json-server` en `http://localhost:3000`).
  - Linter: `npx eslint js/`.