# Decisiones del Hito 4

Las escribo en primera persona para poder explicarlas en clase. Son decisiones que tomé yo a partir de lo que propuso la IA, no código que ella decidiera por mí.

## 1. Decisiones sobre el `Enrutador`

### Pedí primero la auditoría y después la clase

Antes de aceptar cambios pedí que se revisaran `index.html`, `main.js`, `ui.js`, `formularios.js` y `almacen.js`. Quería saber exactamente qué vistas existían, cuáles eran públicas, cuáles necesitaban sesión y qué enlaces o botones no llevaban a ningún sitio. Sin ese inventario no podía decidir el mapa de rutas con seguridad: por ejemplo, el enlace del pie de página a Contacto y el botón del menú de cuenta apuntaban a la misma vista, y el skip-link `#main-content` no debía ser capturado nunca por el enrutador.

Acepté la clase `Enrutador` en un fichero nuevo (`js/enrutador.js`) porque el cambio de vista ya no podía vivir dentro de `configurarMenu()`: necesitaba una pieza que escuchara `hashchange`, aplicara la guardia de sesión y mantuviera el `aria-current`. Decidí quitar `configurarMenu()` para no tener dos fuentes de verdad.

### Guarda inicial en `reevaluar()`

Sobre el plan añadí esta guarda:

```javascript
reevaluar(accion = null) {
  if (!this.#iniciado) {
    return;
  }
  // ...
}
```

La razón es el orden de arranque: `iniciarAplicacion()` llama a `sincronizarAcceso()` antes de `enrutador.iniciar()`. Si `reevaluar()` actuara en ese momento, el enrutador todavía no habría registrado el listener de `hashchange` ni aplicado la ruta inicial, y podríamos tener dos decisiones peleándose por la misma vista. Con la guarda, el arranque de `sincronizarAcceso()` no interfiere: el enrutador se inicializa una vez y a partir de ahí es el único que decide. `iniciar()` además es idempotente, así que llamarlo dos veces no duplica listeners.

### `window.scrollTo(0, 0)` al cambiar de vista

También pedí que `mostrarVista()` llamara a `window.scrollTo(0, 0)`. El motivo es concreto: si estoy abajo en el pie de página y pulso el enlace «Contacto», sin esto la nueva vista aparecía con el scroll todavía abajo y parecía que no había pasado nada. Al mover el scroll arriba en cada cambio de vista, la navegación se siente como una pantalla nueva, aunque no haya recarga.

## 2. Decisiones sobre `#session-dialog`

### Cambié la bandera por una instantánea del formulario

Antes había una bandera `sesionConCambios`. La cambié por una instantánea serializada del formulario tomada al abrir el diálogo y comparada al cerrar. Prefiero esto porque detecta cambios reales: si escribo algo y lo borro, vuelvo al valor inicial y no se me pide confirmar. La bandera, en cambio, podía quedar activa aunque el formulario estuviera igual.

En la comparación incluí también los `.chip` con `aria-pressed`, porque el selector de «Plan cumplido» / «Infracción» y los motivos no son campos de texto: si no los mirara, podría cerrar con una infracción recién marcada sin que saltara el aviso. Dejé fuera los checkboxes y radios normales, y también los chips que ya actualizan un campo serializado, para no contar el mismo cambio dos veces.

### Limpieza del listener `cancel`

Pedí que `pedirConfirmacion()` limpiara también el listener `cancel` al cerrar `#confirm-dialog`. Cada vez que abría y cancelaba la confirmación se añadía un manejador nuevo; con varias pruebas seguidas, un solo Escape podía ejecutar varias cancelaciones. Al limpiarlo, el diálogo queda sin estado atrapado.

Además quise que, al cancelar la confirmación de salida, el foco volviera al campo de la jornada que tenía antes de pulsar Escape, y que al cerrar `#session-dialog` el foco volviera al botón que lo abrió. Así el teclado no se pierde entre diálogos.

## 3. Características de POO en JavaScript aplicadas en `enrutador.js`

- **`class`:** definí `export class Enrutador`. Toda la lógica de rutas está agrupada en una clase, no repartida en funciones sueltas por `main.js` y `ui.js`.
- **`constructor`:** el constructor recibe un objeto con `rutas`, `rutaPorDefecto`, `rutaFallback`, `rutaAcceso`, `tieneSesion` y `alCambiar`. Ahí registro las rutas y guardo las dependencias. No hay que llamar a nada más para dejar el objeto listo.
- **Campos y métodos privados (`#`):** usé `#rutas`, `#rutaPorDefecto`, `#rutaFallback`, `#rutaAcceso`, `#tieneSesion`, `#alCambiar`, `#rutaActual` e `#iniciado`. También son privados `#leerRuta()`, `#normalizar()`, `#reemplazarHash()`, `#resolverGuardia()`, `#aplicarRutaActual()`, `#aplicar()`, `#sincronizarEnlaces()` y `#alPulsarEnlace()`. Desde fuera solo se pueden usar `registrarRuta()`, `iniciar()`, `ir()` y `reevaluar()`. Así nadie puede borrar una ruta o cambiar la ruta actual por accidente.
- **Estado propio de la instancia:** cada `Enrutador` tiene su propio `Map`, su propia ruta actual y su propia bandera `#iniciado`. Si en el futuro creara otro enrutador para otra zona de la app, no compartiría estado con este.
- **`Map` para guardar las rutas:** la clave es el hash (`#/panel`) y el valor es `{ vista, privada }`. Con `Map` compruebo rápido si una ruta existe, rechazo duplicados en `registrarRuta()` y consulto la guardia sin recorrer un array.
- **Inyección de callbacks:** `tieneSesion` y `alCambiar` me los pasa `main.js`. El enrutador no importa `almacen.js` ni `ui.js`: solo llama a las funciones que recibe. Eso es composición e inversión de control; hace que la clase se pueda probar con otras funciones y que no dependa de la API ni del DOM de una vista concreta.

## 4. Cómo lo defendería en clase

No usé una librería de enrutado porque la app es estática y se publica en GitHub Pages: con un hash no hace falta configurar redirecciones del servidor y `index.html#/diario` funciona igual al pegarlo, al recargar con F5 o al abrirlo en otra pestaña. La guardia de sesión vive en el enrutador, pero la decisión de qué es sesión la toma `obtenerSesionActiva()`; así la SPA no inventa su propia autenticación, solo refleja el estado que ya existía en `sessionStorage`.
