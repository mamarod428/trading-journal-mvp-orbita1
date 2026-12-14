/* SPA mínima: el hash es la única fuente de verdad de la vista activa. */
export class Enrutador {
  #rutas = new Map();
  #rutaPorDefecto = '';
  #rutaFallback = '';
  #rutaAcceso = '';
  #tieneSesion = null;
  #alCambiar = null;
  #rutaActual = null;
  #iniciado = false;

  constructor({ rutas = [], rutaPorDefecto, rutaFallback, rutaAcceso, tieneSesion, alCambiar } = {}) {
    this.#rutaPorDefecto = rutaPorDefecto;
    this.#rutaFallback = rutaFallback || rutaPorDefecto;
    this.#rutaAcceso = rutaAcceso;
    this.#tieneSesion = typeof tieneSesion === 'function' ? tieneSesion : function () { return false; };
    this.#alCambiar = typeof alCambiar === 'function' ? alCambiar : function () {};

    rutas.forEach((ruta) => {
      this.registrarRuta(ruta.ruta, ruta.vista, { privada: ruta.privada });
    });
  }

  registrarRuta(ruta, vista, { privada = false } = {}) {
    if (!ruta || !vista) {
      throw new Error('Toda ruta necesita un hash y una vista.');
    }
    if (this.#rutas.has(ruta)) {
      throw new Error('Ruta duplicada: ' + ruta);
    }
    this.#rutas.set(ruta, { vista: vista, privada: Boolean(privada) });
  }

  iniciar() {
    if (this.#iniciado) {
      return;
    }
    this.#iniciado = true;

    document.addEventListener('click', (evento) => this.#alPulsarEnlace(evento));
    window.addEventListener('hashchange', () => this.#aplicarRutaActual());
    this.#aplicarRutaActual();
  }

  ir(ruta, { reemplazar = false } = {}) {
    const destino = this.#normalizar(ruta);
    if (destino === null) {
      return;
    }

    if (reemplazar || destino === this.#leerRuta()) {
      this.#reemplazarHash(destino);
      this.#aplicar(destino);
      return;
    }

    window.location.hash = destino;
  }

  reevaluar(accion = null) {
    if (!this.#iniciado) {
      return;
    }

    const ruta = this.#normalizar(this.#leerRuta());
    if (ruta === null) {
      return;
    }

    const destino = this.#resolverGuardia(ruta);
    if (destino !== ruta) {
      this.ir(destino, { reemplazar: true });
      return;
    }

    if (accion === 'inicio' && ruta === this.#rutaAcceso) {
      this.ir(this.#rutaPorDefecto);
      return;
    }

    this.#aplicar(ruta);
  }

  #leerRuta() {
    return window.location.hash || '';
  }

  #normalizar(ruta) {
    if (!ruta || ruta === '#') {
      return this.#rutaPorDefecto;
    }
    if (!ruta.startsWith('#/')) {
      return null;
    }
    return this.#rutas.has(ruta) ? ruta : this.#rutaFallback;
  }

  #reemplazarHash(ruta) {
    if (this.#leerRuta() !== ruta) {
      window.history.replaceState(null, '', ruta);
    }
  }

  #resolverGuardia(ruta) {
    const configuracion = this.#rutas.get(ruta);
    if (configuracion && configuracion.privada && !this.#tieneSesion()) {
      return this.#rutaAcceso;
    }
    return ruta;
  }

  #aplicarRutaActual() {
    const leida = this.#leerRuta();
    const ruta = this.#normalizar(leida);
    if (ruta === null) {
      return;
    }
    if (ruta !== leida) {
      this.#reemplazarHash(ruta);
    }
    this.#aplicar(ruta);
  }

  #aplicar(ruta) {
    const destino = this.#resolverGuardia(ruta);
    if (destino !== ruta) {
      this.#reemplazarHash(destino);
      this.#aplicar(destino);
      return;
    }

    const configuracion = this.#rutas.get(destino);
    if (!configuracion) {
      return;
    }

    this.#rutaActual = destino;
    this.#alCambiar(configuracion.vista);
    this.#sincronizarEnlaces(destino);
  }

  #sincronizarEnlaces(ruta) {
    document.querySelectorAll('a[data-ruta]').forEach(function (enlace) {
      if (enlace.getAttribute('data-ruta') === ruta) {
        enlace.setAttribute('aria-current', 'page');
      } else {
        enlace.removeAttribute('aria-current');
      }
    });
  }

  #alPulsarEnlace(evento) {
    if (
      evento.defaultPrevented ||
      evento.button !== 0 ||
      evento.metaKey ||
      evento.ctrlKey ||
      evento.shiftKey ||
      evento.altKey
    ) {
      return;
    }

    const objetivo = evento.target.closest('[data-ruta]');
    if (!objetivo || !objetivo.isConnected) {
      return;
    }

    const ruta = objetivo.getAttribute('data-ruta');
    if (!ruta) {
      return;
    }

    if (objetivo.tagName === 'A') {
      evento.preventDefault();
    }
    this.ir(ruta);
  }
}
