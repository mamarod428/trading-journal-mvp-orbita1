# Órbita 3: maquetación del sistema de Trading Journal

> Estado: memoria de decisiones y diferencias para la entrega de Órbita 3. No afirma paridad total con los mockups de Órbita 2: las divergencias se describen y justifican aquí. Los cambios de esta preparación siguen en local porque no se ha hecho push; por tanto, GitHub Pages muestra una versión anterior.

## Enlaces

| Qué | Enlace |
|---|---|
| Aplicación publicada | [GitHub Pages](https://mamarod428.github.io/trading-journal-mvp-orbita1/) — versión anterior; se actualizará al publicar los cambios |
| Página de componentes | [componentes.html](https://mamarod428.github.io/trading-journal-mvp-orbita1/Proy_TradingJournal/componentes.html) — aún no publicada; la ruta responde 404 hasta publicar |
| Referencia de diseño de Órbita 2 (no representa el código actual) | [Interfaz Web del proyecto](https://www.figma.com/design/InkqDFHy6hAA3bG8WeDyQc/Interfaz-Web-del-proyecto?node-id=0-1) |
| Prototipo de Órbita 2 | [Prototipo interactivo](https://www.figma.com/proto/InkqDFHy6hAA3bG8WeDyQc/Interfaz-Web-del-proyecto?node-id=141-43) |
| Investigación UX en FigJam | [IDEAS-PROYECTO](https://www.figma.com/board/dWNYzkbP6n2Ewx8gasyJRN/IDEAS-PROYECTO?node-id=0-1) |
| Cuestionario de hábitos de trading | [Google Forms](https://docs.google.com/forms/d/e/1FAIpQLSfAlrnCYQUfEMtPQQ54MeNU3-HZkyr_Ad83tEa_7BHiLhCNsA/viewform) |
| Prueba Lyssna: test 1 | [Resultados](https://app.lyssna.com/tests/zlrrrlqxew7f/results/mcjjeoujmojn) — acceso y respuestas completos no verificados |
| Prueba Lyssna: test 2 | [Resultados](https://app.lyssna.com/tests/wbeqgjdcthjs/results/sq5in1mjc1di) — acceso y respuestas completos no verificados |

## Decisiones

### Sass y arquitectura

Sass se organiza en parciales ITCSS (`settings`, `tools`, `generic`, `elements`, `objects`, `components` y `utilities`). `scss/main.scss` los carga dentro de `@layer`; los mapas de tokens generan propiedades personalizadas y los mixins reutilizan breakpoints y estilos de foco. La compilación genera `css/main.css`, que es el fichero enlazado por el HTML y debe mantenerse en la entrega.

Comprobación reproducible desde `Proy_TradingJournal/`:

```bash
npm run build
```

### Del sistema de Órbita 2 al código: diferencias deliberadas

Se conservan Plus Jakarta Sans para interfaz y Chivo Mono para cifras, y los roles tipográficos y cromáticos se implementan con tokens Sass. La tabla distingue decisiones de diseño que basta con explicar de requisitos del brief que no se deben dar por cumplidos solo por documentarlos.

| Área | Diferencia respecto a Órbita 2 | Justificación vinculada a las personas | Estado y límite de la justificación |
|---|---|---|---|
| Color y significado | Órbita 2 usa slate, azul, emerald, amber y rose; el código usa neutros, azul, verde y violeta. `warning` es azul y `error` violeta. | La paleta contenida reduce la codificación visual de alarma y mantiene estados diferenciables mediante texto, iconos y etiquetas. Esto responde al objetivo del brief de moderar la carga visual y a Marc, que necesita localizar el riesgo sin distracciones; también evita que el registro de una infracción de Guille dependa de un color. | Divergencia justificable, no validación de usuario. La única respuesta de encuesta disponible dice que el rojo/verde estándar no incomoda. No afirmar que Marc tenga aversión al rojo ni que el cambio de paleta haya sido validado. |
| Radios y forma | La especificación de Órbita 2 fija `radius-md: 8 px` y esquinas superiores de 20 px en Bottom Sheets. | Sass usa una escala compacta de 3, 4, 6 y 8 px; los diálogos usan el radio tokenizado de la escala. | Decisión de consistencia y menor ornamentación para una interfaz con métricas densas, útil para el escaneo de Marc. Es una elección visual, no un requisito probado por entrevistas. |
| Separadores | Órbita 2 describe microbordes de 1 px en toda la interfaz. | Se reducen divisores internos no esenciales y se conservan bordes que separan superficies o agrupan información. | Responde directamente a la revisión visual del autor («demasiadas barras divisorias») y al objetivo de reducir ruido para el escaneo de Marc. No atribuir esta decisión a participantes. |
| Tipografía | `heading-3` figura a 16 px en Figma. | El token `--font-heading-3` está definido a 18 px; se conservan Plus Jakarta Sans y Chivo Mono. | El tamaño mayor refuerza jerarquía y lectura de títulos junto a datos densos; puede ayudar a localizar secciones en el escritorio de Marc. Es una justificación de diseño, no un resultado de test. |
| Métricas de rendimiento | Figma muestra Profit Factor, Win Rate, Sharpe Ratio y RR medio. | La gráfica muestra tasa de acierto, número de jornadas, media por jornada y jornadas con plan cumplido. | Se prioriza comprender resultados y disciplina con datos disponibles en el diario frente a ratios que no se calculan en el MVP. El foco en disciplina conecta con ambos perfiles; el margen de riesgo y lectura rápida responden especialmente a Marc. Aclarar que no hay paridad métrica con Figma. |
| Evaluación del plan | El componente de Figma contempla «Sí», «Parcial» y «No». | El registro ofrece «Plan cumplido» o «Infracción»; el segundo despliega motivos y contador. | La decisión binaria reduce pasos al cierre móvil que necesita Guille y conserva el flujo de divulgación progresiva del brief. Se pierde el matiz de cumplimiento parcial; es una simplificación de alcance, no una equivalencia funcional. |
| Número de operaciones | El diseño de Órbita 2 incluye un campo para número de operaciones. | El formulario registra el resumen de la jornada y no solicita ese dato por separado. | Evita alargar el registro rápido de Guille; el MVP prioriza resultado, disciplina y reflexión. Si se usa para inferir frecuencia o sobreoperativa, el dato ausente limita ese análisis y debe declararse. |

No se reutilizan los valores de contraste de la memoria de Órbita 2 como si fueran una auditoría de este código. En esta preparación se midieron combinaciones principales de texto y superficie en claro/oscuro (mínimo observado: 4.57:1) y límites/controles evaluados (mínimo observado: 3.02:1). Es una comprobación dirigida de tokens, no una auditoría exhaustiva de todos los componentes, estados y contenidos gráficos.

### Componentes

La página `componentes.html` reúne los principales patrones y variantes del sistema: botones, métricas, tarjetas de jornada, etiquetas, chips, alertas, formularios, celdas del calendario, selector disciplinar, gráfico y diálogos. Los estilos están organizados en parciales Sass por componente y usan nombres BEM.

Las tarjetas de jornada se distribuyen en bandas para mantener alineados estado, fecha, resultado, nota y acción. Las alertas de disciplina usan filas planas en lugar de tarjetas anidadas, con motivos y nota en primer plano y resultado en tinta neutra. El panel «Plan de estrategia» hace visibles las reglas de entrada, salida e invalidación junto al protocolo previo a operar.

Los puntos de la gráfica se crean desde JavaScript y usan los modificadores Sass `.equity-chart__dot--success` y `.equity-chart__dot--violation`. La clave interna del estado se traduce a estos nombres de clase en inglés; las etiquetas visibles permanecen en español. Así se mantiene la nomenclatura BEM del CSS sin alterar los estados ni los textos de la interfaz.

### Diseño adaptable

Los breakpoints actuales son `sm: 24.375rem`, `md: 48rem`, `lg: 64rem` y `xl: 75rem`. El strip de métricas pasa a desplazamiento horizontal con ajuste de scroll por debajo de 48rem; la tarjeta utiliza una container query para adaptar su cabecera al ancho disponible.

La adaptación se justifica por los objetivos distintos de las personas, no por una equivalencia visual con los mockups:

- **Carrusel de métricas:** por debajo de `48rem`, las tarjetas se desplazan horizontalmente y usan `scroll-snap`; la ayuda indica también el desplazamiento por teclado. Conserva el tamaño legible de cada indicador en móvil para Guille y evita comprimir métricas que Marc necesita comparar.
- **Diálogo de registro:** el código conserva un `<dialog>` centrado en móvil en vez del Bottom Sheet de Figma. Reutiliza el patrón nativo entre tamaños y mantiene el contenido y las acciones en una sola superficie; el coste es menor acceso con el pulgar que el patrón previsto para Guille. Es una decisión de implementación, no una prueba de usabilidad a una mano.
- **Copiloto:** el Popover conserva un panel de altura completa en móvil, no un Bottom Sheet. Mantiene el hilo y el compositor de mensajes disponibles en una superficie continua; se aparta del acceso inferior diseñado para Guille. La interfaz incluye accesos contextuales al copiloto, pero no una barra FAB fija.
- **Tamaño táctil:** `--size-touch-target` es `3rem` (48 px) y los controles principales comprobados alcanzan al menos esa altura. La cuadrícula mantiene siete columnas en móvil para evitar desplazamiento horizontal: las celdas miden 38 px de ancho a 320 px de viewport, 44 px a 360 px y 48 px a 390 px (60 px de alto en las tres medidas). Es una excepción dimensional conocida respecto al objetivo de 48 × 48 px del brief, no una conformidad que deba ocultarse. La página no presentó overflow horizontal en esas anchuras.

Con la opción «Infracción» activa, el diálogo de registro midió 549 px de alto a 1280 × 720 y 1280 × 800; en ambos tamaños `scrollHeight` y `clientHeight` fueron 547 px, sin scroll vertical interno. Esto verifica esos dos viewports y no garantiza el mismo resultado ante contenido arbitrariamente largo.

Por tanto, se puede justificar no replicar Bottom Sheets y FAB si se presenta como decisión de alcance con su coste para Guille. No se debe afirmar que la interacción móvil satisface plenamente el criterio de una mano mientras siga sin verificarse.

### Modo oscuro y movimiento

Los tokens de color se exponen como propiedades personalizadas con `light-dark()`, y el tema puede fijarse mediante `data-theme`. Las transiciones respetan `prefers-reduced-motion`. La comprobación dirigida descrita en «Componentes» no equivale a certificar WCAG AA: quedan por revisar exhaustivamente los estados de foco y deshabilitado, los gráficos y todas las combinaciones reales de cada componente.

## Trazabilidad de investigación y personas

La documentación pública recoge síntesis anonimizadas. No incluye datos de cuenta, identidad real ni frases presentadas como literales cuando no existe una transcripción exacta.

| Fuente | Persona relacionada | Qué respalda | Límite |
|---|---|---|---|
| Entrevista local de 11 preguntas | Marc, provisionalmente | Uso de portátil y varias herramientas/bots; coste de copiar datos y rellenar Notion; prioridad del control de pérdidas; fatiga, sequedad y sensibilidad al brillo; preferencia por una interfaz ordenada y alertas discretas | La fecha no consta en el fichero. No es evidencia de un diagnóstico de fotofobia ni de un error concreto al leer rojo/verde. |
| Respuesta del cuestionario, 28-09-2026 | Marc, provisionalmente | Intervención manual de sistemas algorítmicos; preferencia por no ver journals rojos tras una mala racha; ansiedad declarada de 3/5 | Hay una sola respuesta. La persona puede ser la misma que la entrevista; no se contabiliza como participante independiente. Marcó que el rojo/verde estándar no le resulta incómodo. |
| Conversación retrospectiva con Guille, septiembre de 2026 | Guille | Videollamada de unos 15 minutos después de una sesión de Londres compartida por Discord. Según el recuerdo del autor, Guille prefiere operar en ordenador, pero considera útil anotar su backtesting journal desde el móvil cuando le conviene o está fuera; habló de la tentación de recuperar pérdidas o seguir operando por avaricia y de ceñirse al plan; pidió registrar motivos y número de infracciones y resultados para relacionarlos | No hay grabación ni citas literales. Esta sección es una reconstrucción de notas a partir del recuerdo del autor, no una transcripción. Guille aceptó el uso anonimizado. |
| Dos pruebas de Lyssna | No asignadas a una persona | Las capturas muestran tareas de recuerdo a cinco segundos y material de prueba; una vista deja ver `Results 1` | No se pudieron consultar las respuestas completas. No se usan como prueba de que una solución o diseño haya sido validado. |
| FigJam | Marc y Guille | El tablero enlazado reúne personas, sitemap y flujos | La lectura automatizada del tablero no estuvo disponible; la relación anterior se basa en los materiales aportados en esta preparación. |

La entrevista y la encuesta se mantienen como fuentes separadas, con posible solapamiento de participante desconocido. La relación propuesta con Marc es provisional y no convierte una sola fila de encuesta en evidencia representativa.

**Límite importante del brief:** el brief atribuye a las entrevistas una aversión al rojo y abandono del journal; la respuesta de encuesta disponible indica que el rojo/verde estándar no incomoda. La entrevista respalda fatiga, sequedad y sensibilidad al brillo, pero no un diagnóstico de fotofobia. Conviene presentar la aversión al rojo como hipótesis de diseño inicial, no como hallazgo confirmado ni requisito universal. La paleta actual se justifica como decisión de tono y doble codificación, no como solución clínicamente validada.

Los ficheros originales de entrevista y encuesta no están publicados con esta memoria. Si la evaluación exige evidencia primaria, adjuntar una síntesis o extractos anonimizados y autorizados; no incluir datos identificativos ni la transcripción íntegra. Las pruebas de Lyssna se enlazan como contexto, no como validación, hasta disponer de resultados completos.

## Justificación de decisiones visuales

- **Jerarquía del dashboard:** el margen de riesgo y la disciplina se presentan como indicadores destacados para reducir cálculos y búsqueda manual, necesidad explícita de Marc. La métrica visible no debe depender únicamente del color.
- **Retícula modular:** los indicadores de lectura inmediata se agrupan en la franja superior; calendario y gráfica se presentan en paneles relacionados, separados por espacio y un divisor sutil. La proximidad reúne información de la misma tarea, mientras que la separación distingue el seguimiento diario de la evolución acumulada. En móvil se apila sin alterar el orden de lectura: riesgo, calendario y rendimiento.
- **Paleta mineral y estados:** las superficies parten de papel cálido (`#f5f4f1`) y carbón/obsidiana (`#131418`). El azul cobalto identifica acciones y referencias operativas (`#27408b` en claro; `#4966b0` en el tema oscuro); el verde eucalipto señala cumplimiento (`#1f5942` / `#83b59c`), y el violeta amatista identifica infracción (`#5e3e78` / `#b49bc9`). Se evita el rojo y el ámbar para mantener una paleta contenida. Esta elección busca moderar el tono de las alertas y separar cumplimiento de infracción; es una intención de diseño, no una preferencia validada por todos los usuarios. Los estados también se expresan con texto y estructura, no solo con color.
- **Tipografía:** Plus Jakarta Sans se usa en texto y títulos; Chivo Mono se reserva para cifras y resultados tabulares. Los tamaños base son 16 px para cuerpo y 18 px para `heading-3`. La elección busca distinguir rápidamente etiquetas y magnitudes en una interfaz con datos densos; los 18 px de `heading-3` se documentan como desviación de los 16 px de Figma, no como una mejora medida en usuarios.
- **Superficies, bordes y espaciado:** tres niveles de superficie (`surface`, `surface-raised`, `surface-subtle`), contornos de 1 px y una escala de espacio basada principalmente en múltiplos de 4 px permiten separar bloques sin multiplicar tarjetas anidadas. Las áreas táctiles usan el token de 48 px, con la excepción de anchura de las celdas del calendario en los viewports más estrechos descrita arriba.
- **Iconografía:** los iconos se aplican como máscaras SVG y toman el color de `currentColor`, por lo que se adaptan al tema sin duplicar la tinta de cada activo.
- **Tarjetas y alertas:** la cuadrícula de la tarjeta alinea información comparable. Las alertas sin caja anidada hacen más visible el motivo y la nota de reflexión; el resultado financiero queda subordinado para no enfatizar una ganancia obtenida fuera del plan.
- **Chips y estados:** la geometría firme y la inversión de tinta hacen reconocible la selección. Los textos «Plan cumplido» e «Infracción» complementan el color.
- **Plan de estrategia:** las reglas de entrada, salida e invalidación quedan disponibles al revisar alertas para relacionar conducta y estrategia, en vez de pedir al usuario que recuerde sus reglas.
- **Móvil:** el carrusel conserva métricas legibles para Guille; se mantiene el diálogo centrado y el panel de altura completa como simplificación de patrones. Se explicita que estos patrones no igualan la ergonomía a una mano del mockup y que la anchura de las celdas del calendario no alcanza 48 px a 320 y 360 px.

## Alcance funcional y publicación

El modo de demostración utiliza datos de ejemplo incluidos en JavaScript; las jornadas de ejemplo no constituyen una base persistente. El plan de estrategia y el tema se guardan en el navegador; la sesión de demostración usa `sessionStorage`. La persistencia efectiva de jornadas queda fuera de esta preparación de DIW y se resolverá en DWEC; esta memoria no afirma que el guardado de jornadas esté implementado. Cuentas y mensajes usan un cliente REST con base `http://localhost:3000`. Por ello, en GitHub Pages puede mostrarse el recorrido de demostración, pero la API local no es accesible para visitantes y no debe presentarse como persistencia remota funcional.

La aplicación está dentro de `Proy_TradingJournal/`. La URL consultada sirve la versión que ya estaba publicada y las rutas nuevas de la aplicación aún no están disponibles; esto se debe a que no se ha hecho push, no a una comprobación de la versión local. Cuando se publique, habrá que comprobar `index.html`, `componentes.html`, imágenes y CSS, errores de consola y el modo demo. No se ha hecho commit ni push en esta preparación.

## Cierre de entrega: checklist verificable

### Documentación ya preparada

- [x] `ORBITA3.md` enlaza investigación, explica tokens Sass/ITCSS, catálogo de componentes y diferencias con Órbita 2.
- [x] Las diferencias de color, radios, separadores, tipografía, métricas, evaluación del plan y patrones móviles tienen una justificación y un límite de evidencia.
- [x] `README.md` distingue Órbita 2 completada de Órbita 3 en preparación y enlaza esta memoria.
- [x] `CHANGELOG.md` registra el apoyo de IA y las decisiones de documentación.
- [x] Órbita 2 se conserva como referencia histórica; no se afirma que sus mockups sean una captura del código actual.

### Comprobaciones realizadas y pendientes

1. **Build, lint y HTML:** `npm run build` y `npx eslint js/` ejecutados desde `Proy_TradingJournal`; `css/main.css` se regenera desde Sass. La validación en W3C Nu arroja `0` errores y `0` avisos tanto en `index.html` como en `componentes.html`. `npm test` es actualmente un placeholder que falla intencionadamente; no hay una suite configurada.
2. **Responsive y teclado:** sin overflow horizontal a 320, 360, 390 y 1280 px; controles principales con altura mínima de 48 px; celdas del calendario de 38/44/48 px de ancho en 320/360/390 px. El diálogo con «Infracción» activa cabe sin scroll vertical a 1280 × 720 y 1280 × 800. Se comprobó con Tab el foco del enlace de salto y con Enter su activación; Escape queda pendiente de verificación manual porque la automatización no emitió el evento nativo `cancel` del diálogo.
3. **Contraste:** se midieron combinaciones principales de texto/superficie y contornos/controles en ambos temas (mínimos observados de 4.57:1 y 3.02:1, respectivamente). Falta una auditoría exhaustiva de todos los estados y elementos gráficos; no declarar certificación WCAG AA.
4. **Rendimiento móvil:** el inventario local de HTML, CSS, JS e imágenes suma 191,055 bytes (≈191 KB) sin compresión. No incluye las fuentes remotas de Google Fonts ni representa bytes transferidos; queda pendiente medir la carga real en red y contrastarla con el presupuesto.
5. **API y demo:** la API REST requiere `npm run api` en local y no es accesible desde Pages mientras use `localhost`. La persistencia de jornadas está reservada a DWEC y no se presenta como implementada en esta entrega.
6. **Publicación:** pendiente por decisión del usuario de no hacer push todavía. Tras publicar, revisar en una ventana privada recursos, consola, modo demo y la ruta real de `componentes.html`.
7. **Evidencia de investigación:** conservar los enlaces, añadir solo material anonimizado si se pide evidencia adjunta y no contar entrevista y encuesta como participantes distintos. No atribuir validación a Lyssna sin respuestas/resultados completos.
8. **Figma:** el archivo enlazado corresponde a Órbita 2 y no se ha actualizado. No es necesario forzar la paridad visual para justificar las decisiones de implementación; si la rúbrica exige un artefacto Figma de Órbita 3, crear una copia o página nueva con estas diferencias anotadas y preservar intacto el original.
9. **Nomenclatura:** los modificadores de los puntos de la gráfica están en inglés (`success`/`violation`); las etiquetas de pantalla siguen en español.

La IA se utilizó para contrastar documentación y código, ordenar diferencias y redactar esta síntesis. Las notas de Guille se limitan al recuerdo aportado por el autor; no se inventaron citas ni resultados de prueba. El detalle se registra en `CHANGELOG.md`.
