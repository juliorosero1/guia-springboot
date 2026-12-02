/* =========================================================================
   VISTAS CON THYMELEAF
   Subpáginas:
     thymeleaf        ¿Qué es Thymeleaf?
     thy-controller   El controlador: @Controller
     thy-sintaxis     Sintaxis esencial
     thy-lista        Vista: lista de magos
     thy-formulario   Vista: formulario
     thy-relaciones   Mostrar datos relacionados
     thy-probar       Probar y errores frecuentes
   Nota: en este archivo \${...} va escapado para que JavaScript no lo
   interprete; en las plantillas reales se escribe ${...}.
   ========================================================================= */
(function () {
  const URL = () => (window.CONFIG && CONFIG.urlBase) || "http://localhost:9090";

  /* =====================================================================
     CÓDIGO DEL CONTROLADOR (por partes)
     ===================================================================== */
  const C = {
    cabecera: `
package com.jr.app3.controller;

import com.jr.app3.model.Mago;
import com.jr.app3.service.MagoService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/magos")
public class MagoVistaController {

    private MagoService magoService;

    public MagoVistaController(MagoService magoService){
        this.magoService = magoService;
    }`,
    cabeceraP: `
package com.jr.app3.controller;

import com.jr.app3.model.Mago;
import com.jr.app3.service.MagoService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

// TODO: anotación para un controlador que devuelve VISTAS
// TODO: prefijo de ruta /magos
public class MagoVistaController {

    private MagoService magoService;

    public MagoVistaController(MagoService magoService){
        // TODO: guarda el servicio que Spring inyecta
    }`,
    lista: `
    //LISTA
    @GetMapping
    public String lista(Model model){
        model.addAttribute("magos", magoService.traerTodos());
        return "magos/lista";
    }`,
    listaP: `
    //LISTA
    @GetMapping
    public String lista(Model model){
        // TODO: pon la lista de magos en el model con el nombre "magos"
        // TODO: devuelve la plantilla magos/lista
    }`,
    nuevo: `
    //FORMULARIO VACÍO
    @GetMapping("/nuevo")
    public String nuevo(Model model){
        model.addAttribute("mago", new Mago());
        return "magos/formulario";
    }`,
    nuevoP: `
    //FORMULARIO VACÍO
    @GetMapping("/nuevo")
    public String nuevo(Model model){
        // TODO: pon un Mago vacío en el model con el nombre "mago"
        // TODO: devuelve la plantilla magos/formulario
    }`,
    editar: `
    //FORMULARIO CON DATOS
    @GetMapping("/editar/{id}")
    public String editar(@PathVariable int id, Model model){
        return magoService.traerUno(id)
                .map(mago -> {
                    model.addAttribute("mago", mago);
                    return "magos/formulario";
                })
                .orElse("redirect:/magos");
    }`,
    editarP: `
    //FORMULARIO CON DATOS
    @GetMapping("/editar/{id}")
    public String editar(@PathVariable int id, Model model){
        // TODO: busca el mago con el servicio.
        // Si existe -> ponlo en el model como "mago" y muestra magos/formulario.
        // Si no     -> redirige a /magos.
    }`,
    guardar: `
    //GUARDAR (crear o actualizar)
    @PostMapping("/guardar")
    public String guardar(@ModelAttribute Mago mago){
        magoService.guardar(mago);
        return "redirect:/magos";
    }`,
    guardarP: `
    //GUARDAR (crear o actualizar)
    @PostMapping("/guardar")
    public String guardar(@ModelAttribute Mago mago){
        // TODO: guarda el mago que llega del formulario
        // TODO: redirige a /magos
    }`,
    eliminar: `
    //ELIMINAR
    @PostMapping("/eliminar/{id}")
    public String eliminar(@PathVariable int id){
        magoService.eliminar(id);
        return "redirect:/magos";
    }`,
    eliminarP: `
    //ELIMINAR
    @PostMapping("/eliminar/{id}")
    public String eliminar(@PathVariable int id){
        // TODO: elimina el mago
        // TODO: redirige a /magos
    }`
  };
  const CTRL_COMPLETO = [C.cabecera, C.lista, C.nuevo, C.editar, C.guardar, C.eliminar].join("\n") + "\n}";
  const CTRL_COMPLETO_P = [C.cabeceraP, C.listaP, C.nuevoP, C.editarP, C.guardarP, C.eliminarP].join("\n") + "\n}";

  /* ---------- Comparación con @RestController ---------- */
  const REST_LISTA = `
@RestController
@RequestMapping("/api/mago")
public class MagoController {

    @GetMapping
    public List<Mago> verTodos(){
        return magoService.traerTodos();
    }
}`;
  const VISTA_LISTA = `
@Controller
@RequestMapping("/magos")
public class MagoVistaController {

    @GetMapping
    public String lista(Model model){
        model.addAttribute("magos", magoService.traerTodos());
        return "magos/lista";
    }
}`;
  const REST_GUARDAR = `
    @PostMapping
    public ResponseEntity<Mago> guardar(@RequestBody Mago mago){
        Mago nuevoMago = magoService.guardar(mago);
        return new ResponseEntity<>(nuevoMago, HttpStatus.CREATED);
    }`;
  const VISTA_GUARDAR = `
    @PostMapping("/guardar")
    public String guardar(@ModelAttribute Mago mago){
        magoService.guardar(mago);
        return "redirect:/magos";
    }`;

  /* =====================================================================
     PLANTILLAS
     ===================================================================== */
  const POM = `
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-thymeleaf</artifactId>
</dependency>`;

  const LISTA = `
<!DOCTYPE html>
<html lang="es" xmlns:th="http://www.thymeleaf.org">
<head>
    <meta charset="UTF-8">
    <title>Magos</title>
</head>
<body>
    <h1>Magos</h1>
    <a th:href="@{/magos/nuevo}">+ Nuevo mago</a>

    <table border="1">
        <tr>
            <th>Id</th><th>Nombre</th><th>Fuerza</th><th>Acciones</th>
        </tr>

        <!-- Una fila por cada mago de la lista -->
        <tr th:each="mago : \${magos}">
            <td th:text="\${mago.id}">1</td>
            <td th:text="\${mago.nombre}">Merlín</td>
            <td>
                <span th:text="\${mago.fuerza}">250</span>
                <strong th:if="\${mago.fuerza > 200}">⚡ Fuerte</strong>
            </td>
            <td>
                <a th:href="@{/magos/editar/{id}(id=\${mago.id})}">Editar</a>

                <form th:action="@{/magos/eliminar/{id}(id=\${mago.id})}" method="post" style="display:inline">
                    <button type="submit">Eliminar</button>
                </form>
            </td>
        </tr>

        <!-- Solo aparece si la lista está vacía -->
        <tr th:if="\${magos.isEmpty()}">
            <td colspan="4">No hay magos registrados.</td>
        </tr>
    </table>
</body>
</html>`;
  const LISTA_P = `
<!DOCTYPE html>
<html lang="es" xmlns:th="http://www.thymeleaf.org">
<head>
    <meta charset="UTF-8">
    <title>Magos</title>
</head>
<body>
    <h1>Magos</h1>
    <a>+ Nuevo mago</a>   <!-- TODO: enlace a /magos/nuevo -->

    <table border="1">
        <tr>
            <th>Id</th><th>Nombre</th><th>Fuerza</th><th>Acciones</th>
        </tr>

        <!-- TODO: repetir esta fila por cada mago -->
        <tr>
            <td>1</td>        <!-- TODO: id -->
            <td>Merlín</td>   <!-- TODO: nombre -->
            <td>
                <span>250</span>            <!-- TODO: fuerza -->
                <strong>⚡ Fuerte</strong>   <!-- TODO: solo si fuerza > 200 -->
            </td>
            <td>
                <!-- TODO: enlace Editar y formulario Eliminar con el id del mago -->
            </td>
        </tr>

        <!-- TODO: fila "No hay magos" solo si la lista está vacía -->
    </table>
</body>
</html>`;

  const FORM = `
<!DOCTYPE html>
<html lang="es" xmlns:th="http://www.thymeleaf.org">
<head>
    <meta charset="UTF-8">
    <title>Mago</title>
</head>
<body>
    <!-- Si el id es 0 es nuevo; si no, se está editando -->
    <h1 th:text="\${mago.id == 0} ? 'Nuevo mago' : 'Editar mago'">Mago</h1>

    <form th:action="@{/magos/guardar}" th:object="\${mago}" method="post">

        <!-- Oculto: 0 = crear, otro valor = actualizar -->
        <input type="hidden" th:field="*{id}">

        <label>Nombre</label>
        <input type="text" th:field="*{nombre}" required>

        <label>Fuerza</label>
        <input type="number" th:field="*{fuerza}" step="0.1">

        <button type="submit">Guardar</button>
        <a th:href="@{/magos}">Cancelar</a>
    </form>
</body>
</html>`;
  const FORM_P = `
<!DOCTYPE html>
<html lang="es" xmlns:th="http://www.thymeleaf.org">
<head>
    <meta charset="UTF-8">
    <title>Mago</title>
</head>
<body>
    <h1>Mago</h1>   <!-- TODO: "Nuevo mago" o "Editar mago" según el id -->

    <!-- TODO: action a /magos/guardar y enlazar con el objeto "mago" -->
    <form method="post">

        <!-- TODO: campo oculto con el id -->

        <label>Nombre</label>
        <input type="text" required>   <!-- TODO: enlazar con nombre -->

        <label>Fuerza</label>
        <input type="number" step="0.1">   <!-- TODO: enlazar con fuerza -->

        <button type="submit">Guardar</button>
        <a>Cancelar</a>   <!-- TODO: volver a /magos -->
    </form>
</body>
</html>`;

  /* ---------- Lo que recibe el navegador ---------- */
  const HTML_LISTA = `
<h1>Magos</h1>
<a href="/magos/nuevo">+ Nuevo mago</a>

<table border="1">
    <tr>
        <th>Id</th><th>Nombre</th><th>Fuerza</th><th>Acciones</th>
    </tr>
    <tr>
        <td>1</td>
        <td>Merlín</td>
        <td>
            <span>250.0</span>
            <strong>⚡ Fuerte</strong>
        </td>
        <td>
            <a href="/magos/editar/1">Editar</a>
            <form action="/magos/eliminar/1" method="post" style="display:inline">
                <button type="submit">Eliminar</button>
            </form>
        </td>
    </tr>
    <tr>
        <td>2</td>
        <td>Morgana</td>
        <td>
            <span>180.0</span>
        </td>
        <td>
            <a href="/magos/editar/2">Editar</a>
            <form action="/magos/eliminar/2" method="post" style="display:inline">
                <button type="submit">Eliminar</button>
            </form>
        </td>
    </tr>
</table>`;
  const HTML_FORM_NUEVO = `
<h1>Nuevo mago</h1>
<form action="/magos/guardar" method="post">
    <input type="hidden" id="id" name="id" value="0">
    <label>Nombre</label>
    <input type="text" id="nombre" name="nombre" value="" required>
    <label>Fuerza</label>
    <input type="number" id="fuerza" name="fuerza" value="0.0" step="0.1">
    ...
</form>`;
  const HTML_FORM_EDITAR = `
<h1>Editar mago</h1>
<form action="/magos/guardar" method="post">
    <input type="hidden" id="id" name="id" value="1">
    <label>Nombre</label>
    <input type="text" id="nombre" name="nombre" value="Merlín" required>
    <label>Fuerza</label>
    <input type="number" id="fuerza" name="fuerza" value="250.0" step="0.1">
    ...
</form>`;
  const PETICION_GUARDAR = `
POST /magos/guardar
Content-Type: application/x-www-form-urlencoded

id=0&nombre=Morgana&fuerza=180`;
  const RESP_REDIRECT = `
HTTP/1.1 302 Found
Location: /magos

(el navegador hace solo un GET /magos y muestra la lista)`;

  /* ---------- Relacionados ---------- */
  const COL_GREMIO = `
<th>Gremio</th>
...
<td th:text="\${mago.gremio != null} ? \${mago.gremio.nombre} : 'Sin gremio'">Gremio</td>`;
  const SELECT_GREMIO = `
<label>Gremio</label>
<select name="gremio">
    <option value="">Sin gremio</option>
    <option th:each="g : \${gremios}"
            th:value="\${g.id}"
            th:text="\${g.nombre}"
            th:selected="\${mago.gremio != null and mago.gremio.id == g.id}">Gremio</option>
</select>`;
  const CTRL_GREMIOS = `
@Controller
@RequestMapping("/magos")
public class MagoVistaController {

    private MagoService magoService;
    private GremioService gremioService;          // NUEVO

    public MagoVistaController(MagoService magoService, GremioService gremioService){
        this.magoService = magoService;
        this.gremioService = gremioService;       // NUEVO
    }

    @GetMapping("/nuevo")
    public String nuevo(Model model){
        model.addAttribute("mago", new Mago());
        model.addAttribute("gremios", gremioService.traerTodos());   // NUEVO
        return "magos/formulario";
    }

    @GetMapping("/editar/{id}")
    public String editar(@PathVariable int id, Model model){
        return magoService.traerUno(id)
                .map(mago -> {
                    model.addAttribute("mago", mago);
                    model.addAttribute("gremios", gremioService.traerTodos());   // NUEVO
                    return "magos/formulario";
                })
                .orElse("redirect:/magos");
    }

    // lista, guardar y eliminar no cambian
}`;

  /* ---------- Ficha de un método del controlador ---------- */
  const fichaTabs = (o) => D.pestanas([
    { titulo: "Código", html: D.codigo({ archivo: "controller/MagoVistaController.java", completo: o.codigo, prueba: o.prueba }) },
    ...(o.vista ? [{ titulo: "Plantilla que usa", html: o.vista }] : []),
    { titulo: "Lo que recibe el navegador", html: o.resultado }
  ]);

  /* =====================================================================
     PÁGINA 1: ¿QUÉ ES THYMELEAF?
     ===================================================================== */
  Docs.registrar("thymeleaf", {
    titulo: "Vistas con Thymeleaf",
    resumen: "Cuando el servidor devuelve páginas HTML en lugar de JSON. Empieza aquí con la idea general; cada parte (controlador, sintaxis, vistas) tiene su propia página.",
    render: () => `
<h2>Dos formas de responder: JSON o HTML</h2>
<p>Hasta ahora la API devuelve <strong>datos</strong> (JSON) y alguien más (Postman, un frontend) se encarga de mostrarlos. Con <strong>Thymeleaf</strong> es el propio servidor el que arma la <strong>página HTML</strong> con los datos ya puestos y se la envía al navegador. Esa página es la <em>Vista</em> del patrón MVC.</p>
<figure class="diagrama">
  <svg viewBox="0 0 720 200" role="img" aria-labelledby="dgt1-t">
    <title id="dgt1-t">El navegador pide /magos, el controlador con @Controller coloca la lista de magos en el Model y devuelve el nombre de la plantilla; Thymeleaf combina plantilla y datos y envía HTML al navegador.</title>
    <defs><marker id="ptt1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="dg-punta"/></marker></defs>
    <rect x="10" y="60" width="120" height="70" rx="10" class="dg-caja"/>
    <text x="70" y="92" text-anchor="middle" class="dg-texto">Navegador</text>
    <text x="70" y="112" text-anchor="middle" class="dg-sub">GET /magos</text>
    <rect x="170" y="60" width="150" height="70" rx="10" class="dg-caja--marino"/>
    <text x="245" y="90" text-anchor="middle" class="dg-texto dg-texto--claro">@Controller</text>
    <text x="245" y="110" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12px">model.addAttribute(...)</text>
    <rect x="360" y="20" width="150" height="56" rx="10" class="dg-caja--turquesa"/>
    <text x="435" y="46" text-anchor="middle" class="dg-texto dg-texto--claro">Model</text>
    <text x="435" y="64" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12px">"magos" = lista</text>
    <rect x="360" y="114" width="150" height="56" rx="10" class="dg-caja"/>
    <text x="435" y="140" text-anchor="middle" class="dg-texto">lista.html</text>
    <text x="435" y="158" text-anchor="middle" class="dg-sub">plantilla</text>
    <rect x="550" y="60" width="160" height="70" rx="10" class="dg-caja--marino"/>
    <text x="630" y="90" text-anchor="middle" class="dg-texto dg-texto--claro">Thymeleaf</text>
    <text x="630" y="110" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12px">datos + plantilla</text>
    <path d="M132 95H166" class="dg-flecha" marker-end="url(#ptt1)"/>
    <path d="M322 80L356 54" class="dg-flecha" marker-end="url(#ptt1)"/>
    <path d="M322 110L356 136" class="dg-flecha" marker-end="url(#ptt1)"/>
    <text x="245" y="152" text-anchor="middle" class="dg-etq">return "magos/lista"</text>
    <path d="M512 48L546 76" class="dg-flecha" marker-end="url(#ptt1)"/>
    <path d="M512 142L546 114" class="dg-flecha" marker-end="url(#ptt1)"/>
    <path d="M630 132V188H70V134" class="dg-flecha" marker-end="url(#ptt1)"/>
    <text x="350" y="182" text-anchor="middle" class="dg-etq">HTML con los magos ya escritos</text>
  </svg>
  <figcaption>El controlador no escribe HTML: entrega los datos y el nombre de la plantilla, y Thymeleaf hace el resto.</figcaption>
</figure>

<h2>Recorrido de una petición</h2>
${D.pasos([
  "El navegador pide <code>GET /magos</code>.",
  "El <code>@Controller</code> atiende esa ruta y le pide la lista al <code>MagoService</code>, como siempre.",
  "Pone la lista en el <code>Model</code> con un nombre: <code>\"magos\"</code>.",
  "Devuelve el <strong>nombre de la plantilla</strong>: <code>\"magos/lista\"</code>.",
  "Thymeleaf abre <code>templates/magos/lista.html</code>, cambia cada <code>th:</code> por los datos y envía HTML normal al navegador."
])}

<h2>¿Y la API REST?</h2>
<p>Sigue igual. El proyecto puede tener los dos controladores a la vez, cada uno en su ruta. Los dos usan el mismo servicio: el modelo, el repositorio y el servicio no cambian.</p>
${D.tabla(["", "MagoController", "MagoVistaController"], [
  ["Anotación", "<code>@RestController</code>", "<code>@Controller</code>"],
  ["Ruta", "<code>/api/mago</code>", "<code>/magos</code>"],
  ["Responde", "JSON", "Páginas HTML"],
  ["Lo usa", "Postman, apps, frontend con JavaScript", "Una persona en el navegador"]
])}

<h2>Preparar el proyecto</h2>
${D.pasos([
  "Agrega la dependencia <strong>Thymeleaf</strong> al <code>pom.xml</code> y recarga Maven.",
  "Crea la carpeta <code>src/main/resources/templates/magos</code>. Ahí van las plantillas.",
  "Mientras desarrollas, agrega <code>spring.thymeleaf.cache=false</code> en <code>application.properties</code> para ver los cambios del HTML sin reiniciar."
])}
${D.codigo({ archivo: "pom.xml", lenguaje: "xml", completo: POM })}
${D.arbol(`
src/main/
├── java/com/jr/app3/controller/
│   ├── MagoController.java        (API: /api/mago)
│   └── MagoVistaController.java   (vistas: /magos)
└── resources/
    ├── templates/
    │   └── magos/
    │       ├── lista.html
    │       └── formulario.html
    └── application.properties`)}

<h2>Orden recomendado</h2>
${D.enlaces([
  { id: "thy-controller", titulo: "1. El controlador: @Controller", desc: "Cada método, qué recibe, qué plantilla usa y qué ve el navegador." },
  { id: "thy-sintaxis", titulo: "2. Sintaxis esencial", desc: "th:text, th:each, th:if, th:href y th:field con ejemplos." },
  { id: "thy-lista", titulo: "3. Vista: lista de magos", desc: "La tabla con los magos, editar y eliminar." },
  { id: "thy-formulario", titulo: "4. Vista: formulario", desc: "Un solo formulario para crear y editar." },
  { id: "thy-relaciones", titulo: "5. Datos relacionados", desc: "Mostrar y elegir el gremio del mago." },
  { id: "thy-probar", titulo: "6. Probar y errores frecuentes", desc: "Recorrido completo y cómo resolver los errores típicos." }
])}
`
  });

  /* =====================================================================
     PÁGINA 2: EL CONTROLADOR
     ===================================================================== */
  Docs.registrar("thy-controller", {
    titulo: "El controlador: @Controller",
    resumen: "El MagoVistaController atiende las rutas del navegador. Cada método prepara los datos en el Model y devuelve el nombre de una plantilla, o redirige a otra ruta.",
    capa: "controller",
    capaTextos: { modelo: "Mago" },
    render: () => `
<h2>@Controller frente a @RestController</h2>
<p>Los dos reciben peticiones y llaman al servicio. La diferencia está en <strong>qué devuelven</strong>. Compara el mismo método, listar, en cada uno:</p>
${D.pestanas([
  { titulo: "@RestController (JSON)", html: D.codigo({ archivo: "controller/MagoController.java", completo: REST_LISTA }) },
  { titulo: "@Controller (HTML)", html: D.codigo({ archivo: "controller/MagoVistaController.java", completo: VISTA_LISTA }) }
])}
${D.tabla(["", "<code>@RestController</code>", "<code>@Controller</code>"], [
  ["El método devuelve", "Los datos: <code>List&lt;Mago&gt;</code>", "Un <code>String</code>: el nombre de la plantilla"],
  ["¿Cómo llegan los datos a la respuesta?", "Spring convierte lo devuelto en JSON", "Se ponen en el <code>Model</code> y Thymeleaf los escribe en el HTML"],
  ["Datos que envía el cliente", "JSON con <code>@RequestBody</code>", "Campos de formulario con <code>@ModelAttribute</code>"],
  ["Después de guardar", "Responde 201 con el objeto", "Redirige a la lista"]
])}
${D.nota("cuidado", "El error más común", `<p>Si escribes <code>@RestController</code> en el controlador de vistas, el navegador muestra literalmente el texto <code>magos/lista</code>. <code>@RestController</code> envía el <code>String</code> tal cual en lugar de buscar la plantilla.</p>`)}

<h2>Las cuatro piezas nuevas</h2>
${D.tabla(["Pieza", "Qué es", "Ejemplo"], [
  ["<code>Model model</code>", "Una “mochila” de datos para la plantilla. Se recibe como parámetro y Spring la crea sola.", "<code>model.addAttribute(\"magos\", lista)</code> → en la plantilla se lee <code>\${magos}</code>"],
  ["<code>return \"magos/lista\"</code>", "Nombre de la plantilla, sin <code>.html</code>, desde la carpeta <code>templates</code>.", "Busca <code>templates/magos/lista.html</code>"],
  ["<code>return \"redirect:/magos\"</code>", "No muestra plantilla: le dice al navegador que vaya a otra ruta.", "Después de guardar o eliminar"],
  ["<code>@ModelAttribute Mago mago</code>", "Arma un <code>Mago</code> con los campos de un formulario HTML.", "Es el equivalente a <code>@RequestBody</code> para formularios"]
])}

<h2>Estructura de la clase</h2>
${D.codigo({ archivo: "controller/MagoVistaController.java", completo: C.cabecera + "\n\n    // ... métodos ...\n}", prueba: C.cabeceraP + "\n\n    // ... métodos ...\n}" })}
${D.tabla(["Línea", "Qué significa"], [
  ["<code>@Controller</code>", "Esta clase devuelve <strong>vistas</strong>."],
  ["<code>@RequestMapping(\"/magos\")</code>", "Todas sus rutas empiezan por <code>/magos</code>. La API sigue en <code>/api/mago</code>, así que no chocan."],
  ["<code>private MagoService magoService;</code>", "Usa el <strong>mismo</strong> servicio que la API. Spring lo inyecta en el constructor."]
])}

<h2>Rutas del controlador</h2>
${D.tabla(["Método HTTP", "Ruta", "Método Java", "Responde con"], [
  [D.metodo("GET"), "<code>/magos</code>", "<code>lista</code>", "Plantilla <code>magos/lista</code>"],
  [D.metodo("GET"), "<code>/magos/nuevo</code>", "<code>nuevo</code>", "Plantilla <code>magos/formulario</code> vacía"],
  [D.metodo("GET"), "<code>/magos/editar/{id}</code>", "<code>editar</code>", "Plantilla <code>magos/formulario</code> con datos"],
  [D.metodo("POST"), "<code>/magos/guardar</code>", "<code>guardar</code>", "Redirige a <code>/magos</code>"],
  [D.metodo("POST"), "<code>/magos/eliminar/{id}</code>", "<code>eliminar</code>", "Redirige a <code>/magos</code>"]
])}
${D.nota("info", "¿Por qué no hay PUT ni DELETE?", `<p>Un formulario HTML solo puede enviar <code>GET</code> o <code>POST</code>. Por eso editar y eliminar usan <code>POST</code> con rutas distintas (<code>/guardar</code>, <code>/eliminar/{id}</code>).</p>`)}

${D.operacion({
  id: "c-lista", titulo: "Mostrar la lista", metodo: "GET", ruta: "/magos",
  firma: "public String lista(Model model)",
  descripcion: `<p>Pide todos los magos al servicio, los pone en el <code>Model</code> con el nombre <code>"magos"</code> y muestra la plantilla <code>magos/lista</code>.</p>`,
  parametros: [["model", "Model", "Lo crea Spring. Lo que se agregue aquí se puede leer en la plantilla."]],
  retorna: `<p><code>"magos/lista"</code>: la plantilla <code>templates/magos/lista.html</code>.</p>`,
  codigo: fichaTabs({ codigo: C.lista, prueba: C.listaP,
    vista: `<p>Recorre <code>\${magos}</code> y escribe una fila por cada mago. Ver <a href="#thy-lista">Vista: lista de magos</a>.</p>`,
    resultado: D.codigo({ lenguaje: "xml", titulo: "HTML recibido (con dos magos)", completo: HTML_LISTA }) })
})}

${D.operacion({
  id: "c-nuevo", titulo: "Abrir el formulario vacío", metodo: "GET", ruta: "/magos/nuevo",
  firma: "public String nuevo(Model model)",
  descripcion: `<p>Pone un <code>Mago</code> <strong>vacío</strong> (id 0, sin nombre) en el <code>Model</code> y muestra el formulario. El formulario necesita un objeto para enlazar sus campos, aunque esté vacío.</p>`,
  parametros: [["model", "Model", "Recibe el mago vacío con el nombre <code>\"mago\"</code>."]],
  retorna: `<p><code>"magos/formulario"</code>.</p>`,
  codigo: fichaTabs({ codigo: C.nuevo, prueba: C.nuevoP,
    vista: `<p>El formulario lee <code>\${mago}</code> con <code>th:object</code>. Ver <a href="#thy-formulario">Vista: formulario</a>.</p>`,
    resultado: D.codigo({ lenguaje: "xml", titulo: "HTML recibido", completo: HTML_FORM_NUEVO }) })
})}
${D.nota("cuidado", "Sin el mago vacío, el formulario falla", `<p>Si olvidas <code>model.addAttribute("mago", new Mago())</code>, Thymeleaf no encuentra el objeto para <code>th:object</code> y la página da error.</p>`)}

${D.operacion({
  id: "c-editar", titulo: "Abrir el formulario con datos", metodo: "GET", ruta: "/magos/editar/{id}",
  firma: "public String editar(@PathVariable int id, Model model)",
  descripcion: `<p>Busca el mago con el servicio. Si existe, lo pone en el <code>Model</code> y muestra el <strong>mismo formulario</strong>, ahora con los campos llenos. Si no existe, vuelve a la lista.</p>`,
  parametros: [["id", "int (ruta)", "Mago que se quiere editar."], ["model", "Model", "Recibe el mago encontrado con el nombre <code>\"mago\"</code>."]],
  retorna: `<p><code>"magos/formulario"</code> si existe; <code>"redirect:/magos"</code> si no.</p>`,
  codigo: fichaTabs({ codigo: C.editar, prueba: C.editarP,
    vista: `<p>La misma plantilla que en <code>nuevo</code>. Como el mago trae id, el título dice “Editar mago” y el campo oculto lleva ese id.</p>`,
    resultado: D.codigo({ lenguaje: "xml", titulo: "HTML recibido (GET /magos/editar/1)", completo: HTML_FORM_EDITAR }) })
})}

${D.operacion({
  id: "c-guardar", titulo: "Guardar (crear o actualizar)", metodo: "POST", ruta: "/magos/guardar",
  firma: "public String guardar(@ModelAttribute Mago mago)",
  descripcion: `<p><code>@ModelAttribute</code> arma un <code>Mago</code> con los campos del formulario (<code>id</code>, <code>nombre</code>, <code>fuerza</code>). El servicio lo guarda: si el id es 0 lo <strong>crea</strong>; si trae un id existente, lo <strong>actualiza</strong>. Luego redirige a la lista.</p>`,
  parametros: [["mago", "Mago (formulario)", "Cada campo del formulario se copia al atributo con el mismo <code>name</code>."]],
  retorna: `<p><code>"redirect:/magos"</code>.</p>`,
  codigo: fichaTabs({ codigo: C.guardar, prueba: C.guardarP,
    resultado: D.codigo({ lenguaje: "http", titulo: "Lo que envía el navegador", completo: PETICION_GUARDAR }) + D.codigo({ lenguaje: "http", titulo: "Lo que responde el servidor", completo: RESP_REDIRECT }) })
})}
${D.nota("info", "¿Por qué redirigir y no mostrar la lista directamente?", `<p>Si después de guardar se devolviera <code>"magos/lista"</code>, la barra del navegador seguiría en <code>/magos/guardar</code>; al recargar (F5) se enviaría el formulario otra vez y se guardaría un mago repetido. Con <code>redirect:</code> el navegador termina en <code>GET /magos</code> y recargar es seguro.</p>`)}

${D.operacion({
  id: "c-eliminar", titulo: "Eliminar", metodo: "POST", ruta: "/magos/eliminar/{id}",
  firma: "public String eliminar(@PathVariable int id)",
  descripcion: `<p>Elimina el mago con el servicio y vuelve a la lista.</p>`,
  parametros: [["id", "int (ruta)", "Mago que se quiere eliminar."]],
  retorna: `<p><code>"redirect:/magos"</code>.</p>`,
  codigo: fichaTabs({ codigo: C.eliminar, prueba: C.eliminarP,
    resultado: D.codigo({ lenguaje: "http", titulo: "Lo que responde el servidor", completo: RESP_REDIRECT }) })
})}
${D.nota("info", "¿Por qué POST y no un enlace?", `<p>Un enlace hace un <code>GET</code>, y un <code>GET</code> no debería cambiar datos: el navegador podría abrir el enlace por su cuenta (por ejemplo, al precargar páginas). Por eso en la lista, eliminar es un pequeño formulario con <code>method="post"</code>.</p>`)}

<h2>Código completo</h2>
${D.codigo({ archivo: "controller/MagoVistaController.java", completo: CTRL_COMPLETO, prueba: CTRL_COMPLETO_P })}

<h2>Comparación al guardar</h2>
${D.pestanas([
  { titulo: "@RestController", html: D.codigo({ archivo: "controller/MagoController.java", completo: REST_GUARDAR }) },
  { titulo: "@Controller", html: D.codigo({ archivo: "controller/MagoVistaController.java", completo: VISTA_GUARDAR }) }
])}
<p>Mismo servicio, mismo <code>guardar</code>. Cambian tres cosas: <code>@RequestBody</code> por <code>@ModelAttribute</code>, la respuesta 201 por una redirección, y el tipo devuelto (<code>ResponseEntity&lt;Mago&gt;</code> por <code>String</code>).</p>

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "¿Qué muestra el navegador si el controlador de vistas tiene <code>@RestController</code>?", r: "<p>El texto del <code>return</code>, por ejemplo <code>magos/lista</code>, en lugar de la página.</p>" },
  { p: "En el controlador escribes <code>model.addAttribute(\"lista\", magoService.traerTodos())</code>. ¿Cómo se llama esa variable en la plantilla?", r: "<p><code>\${lista}</code>. El nombre de la plantilla es el primer argumento de <code>addAttribute</code>.</p>" },
  { p: "¿Por qué <code>nuevo</code> pone un <code>new Mago()</code> en el Model?", r: "<p>Porque el formulario enlaza sus campos a un objeto con <code>th:object</code>. Sin él, Thymeleaf da error.</p>" },
  { p: "¿Cómo sabe <code>guardar</code> si debe crear o actualizar?", r: "<p>Por el id que llega del campo oculto: 0 → <code>save</code> hace un <code>INSERT</code>; un id existente → hace un <code>UPDATE</code>.</p>" },
  { p: "¿Por qué <code>guardar</code> devuelve <code>redirect:/magos</code>?", r: "<p>Para que el navegador termine en <code>GET /magos</code>. Así, al recargar, no se vuelve a enviar el formulario.</p>" }
])}
`
  });

  /* =====================================================================
     PÁGINA 3: SINTAXIS ESENCIAL
     ===================================================================== */
  const ejemplo = (plantilla, datos, html) => D.pestanas([
    { titulo: "Plantilla", html: D.codigo({ lenguaje: "xml", titulo: "Plantilla", completo: plantilla }) },
    { titulo: "Datos del Model", html: D.codigo({ titulo: "Controlador", completo: datos }) },
    { titulo: "HTML resultante", html: D.codigo({ lenguaje: "xml", titulo: "Lo que recibe el navegador", completo: html }) }
  ]);

  Docs.registrar("thy-sintaxis", {
    titulo: "Sintaxis esencial de Thymeleaf",
    resumen: "Los pocos atributos th: que se usan en casi todas las páginas, cada uno con su plantilla, los datos que recibe y el HTML que produce.",
    render: () => `
<h2>Cómo funciona</h2>
<p>Una plantilla es un HTML normal con atributos <code>th:</code>. El texto que está dentro de la etiqueta es solo un ejemplo: Thymeleaf lo reemplaza con el dato real. Antes de usarlos, la etiqueta <code>&lt;html&gt;</code> debe declarar el espacio de nombres:</p>
${D.codigo({ lenguaje: "xml", titulo: "Inicio de toda plantilla", completo: `<html lang="es" xmlns:th="http://www.thymeleaf.org">` })}

<h2>Los tres tipos de expresión</h2>
${D.tabla(["Expresión", "Para qué", "Ejemplo"], [
  ["<code>\${...}</code>", "Leer un dato del <code>Model</code>.", "<code>\${mago.nombre}</code>"],
  ["<code>*{...}</code>", "Leer un atributo del objeto del formulario (<code>th:object</code>).", "<code>*{nombre}</code>"],
  ["<code>@{...}</code>", "Armar una URL de la aplicación.", "<code>@{/magos/nuevo}</code>"]
])}

<h2>th:text: escribir un dato</h2>
<p>Reemplaza el texto de la etiqueta por el valor.</p>
${ejemplo(`<h2 th:text="\${mago.nombre}">Nombre de ejemplo</h2>`, `model.addAttribute("mago", merlin);`, `<h2>Merlín</h2>`)}

<h2>th:each: repetir por cada elemento</h2>
<p>Repite la etiqueta una vez por cada elemento de la lista. <code>mago</code> es el nombre que le damos a cada elemento.</p>
${ejemplo(`<ul>\n    <li th:each="mago : \${magos}" th:text="\${mago.nombre}">Mago</li>\n</ul>`, `model.addAttribute("magos", magoService.traerTodos());`, `<ul>\n    <li>Merlín</li>\n    <li>Morgana</li>\n    <li>Gandalf</li>\n</ul>`)}

<h2>th:if y th:unless: mostrar según una condición</h2>
<p><code>th:if</code> muestra la etiqueta solo si la condición es verdadera; <code>th:unless</code>, solo si es falsa.</p>
${ejemplo(`<strong th:if="\${mago.fuerza > 200}">⚡ Fuerte</strong>\n<em th:unless="\${mago.fuerza > 200}">Aprendiz</em>`, `// Merlín tiene fuerza 250\nmodel.addAttribute("mago", merlin);`, `<strong>⚡ Fuerte</strong>`)}

<h2>th:href: enlaces</h2>
<p><code>@{...}</code> arma la URL. Los valores variables van entre llaves en la ruta y se rellenan entre paréntesis al final.</p>
${ejemplo(`<a th:href="@{/magos/nuevo}">Nuevo</a>\n<a th:href="@{/magos/editar/{id}(id=\${mago.id})}">Editar</a>`, `// mago con id 3\nmodel.addAttribute("mago", gandalf);`, `<a href="/magos/nuevo">Nuevo</a>\n<a href="/magos/editar/3">Editar</a>`)}

<h2>th:object y th:field: formularios</h2>
<p><code>th:object</code> elige el objeto del formulario; <code>th:field</code> enlaza cada campo con un atributo y le pone <code>name</code>, <code>id</code> y <code>value</code>.</p>
${ejemplo(`<form th:action="@{/magos/guardar}" th:object="\${mago}" method="post">\n    <input type="text" th:field="*{nombre}">\n</form>`, `// mago Merlín (para editar)\nmodel.addAttribute("mago", merlin);`, `<form action="/magos/guardar" method="post">\n    <input type="text" id="nombre" name="nombre" value="Merlín">\n</form>`)}
${D.nota("consejo", "El name es la clave", `<p>Al enviar el formulario, <code>@ModelAttribute</code> copia cada campo al atributo con el mismo <code>name</code>. <code>th:field="*{nombre}"</code> pone <code>name="nombre"</code>, así que llega a <code>mago.setNombre(...)</code>.</p>`)}

<h2>Resumen</h2>
${D.tabla(["Atributo", "Qué hace"], [
  ["<code>th:text</code>", "Escribe un dato como texto."],
  ["<code>th:each</code>", "Repite la etiqueta por cada elemento."],
  ["<code>th:if</code> / <code>th:unless</code>", "Muestra la etiqueta si la condición es verdadera / falsa."],
  ["<code>th:href</code>", "Enlace con URL de la aplicación."],
  ["<code>th:action</code>", "Destino de un formulario."],
  ["<code>th:object</code>", "Objeto al que se enlaza el formulario."],
  ["<code>th:field</code>", "Enlaza un campo con un atributo (<code>name</code>, <code>id</code>, <code>value</code>)."],
  ["<code>th:value</code>", "Pone el atributo <code>value</code>, por ejemplo en un <code>&lt;option&gt;</code>."]
])}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "Escribe la etiqueta que muestra “Débil” solo cuando la fuerza del mago es 100 o menos.", r: "<p><code>&lt;span th:unless=\"\${mago.fuerza &gt; 100}\"&gt;Débil&lt;/span&gt;</code> (o <code>th:if=\"\${mago.fuerza &lt;= 100}\"</code>).</p>" },
  { p: "¿Qué diferencia hay entre <code>\${nombre}</code> y <code>*{nombre}</code>?", r: "<p><code>\${nombre}</code> busca una variable <code>nombre</code> en el Model. <code>*{nombre}</code> busca el atributo <code>nombre</code> del objeto elegido con <code>th:object</code>.</p>" }
])}
`
  });

  /* =====================================================================
     PÁGINA 4: VISTA LISTA
     ===================================================================== */
  Docs.registrar("thy-lista", {
    titulo: "Vista: lista de magos",
    resumen: "La plantilla que muestra todos los magos en una tabla, con enlaces para crear, editar y eliminar.",
    render: () => `
<h2>Qué recibe</h2>
<p>El método <a href=\"#thy-controller\"><code>lista</code></a> del controlador pone la lista con el nombre <code>"magos"</code> y devuelve <code>"magos/lista"</code>.</p>

<h2>La plantilla completa</h2>
${D.codigo({ archivo: "templates/magos/lista.html", lenguaje: "xml", completo: LISTA, prueba: LISTA_P })}

<h2>Parte por parte</h2>
${D.tabla(["Parte", "Qué hace"], [
  ["<code>th:href=\"@{/magos/nuevo}\"</code>", "Enlace al formulario vacío (método <code>nuevo</code>)."],
  ["<code>th:each=\"mago : \${magos}\"</code>", "Repite la fila <code>&lt;tr&gt;</code> por cada mago."],
  ["<code>th:text=\"\${mago.nombre}\"</code>", "Escribe el nombre en la celda; “Merlín” es solo de ejemplo."],
  ["<code>th:if=\"\${mago.fuerza &gt; 200}\"</code>", "La etiqueta “⚡ Fuerte” solo aparece para magos fuertes."],
  ["<code>@{/magos/editar/{id}(id=\${mago.id})}</code>", "Enlace a editar con el id de ese mago: <code>/magos/editar/1</code>."],
  ["<code>&lt;form ... method=\"post\"&gt;</code>", "Botón para eliminar: envía un <code>POST</code> a <code>/magos/eliminar/1</code>."],
  ["<code>th:if=\"\${magos.isEmpty()}\"</code>", "Mensaje que solo aparece si no hay magos."]
])}

<h2>Lo que recibe el navegador</h2>
${D.codigo({ lenguaje: "xml", titulo: "HTML recibido (con dos magos)", completo: HTML_LISTA })}
${D.nota("consejo", "Compruébalo tú", `<p>En el navegador, clic derecho → <strong>Ver código fuente</strong>. No hay ningún <code>th:</code>: Thymeleaf trabajó en el servidor y el navegador recibe HTML normal.</p>`)}
`
  });

  /* =====================================================================
     PÁGINA 5: VISTA FORMULARIO
     ===================================================================== */
  Docs.registrar("thy-formulario", {
    titulo: "Vista: formulario",
    resumen: "Un solo formulario sirve para crear y para editar. La diferencia la marca el id que viaja en un campo oculto.",
    render: () => `
<h2>Qué recibe</h2>
${D.tabla(["Llega desde", "Mago en el Model", "Resultado"], [
  ["<a href=\"#thy-controller\"><code>nuevo</code></a>", "<code>new Mago()</code>: id 0, sin nombre", "Formulario vacío, título “Nuevo mago”"],
  ["<a href=\"#thy-controller\"><code>editar</code></a>", "El mago encontrado, por ejemplo id 1", "Formulario lleno, título “Editar mago”"]
])}

<h2>La plantilla completa</h2>
${D.codigo({ archivo: "templates/magos/formulario.html", lenguaje: "xml", completo: FORM, prueba: FORM_P })}

<h2>Parte por parte</h2>
${D.tabla(["Parte", "Qué hace"], [
  ["<code>\${mago.id == 0} ? 'Nuevo mago' : 'Editar mago'</code>", "Elige el título según el id."],
  ["<code>th:action=\"@{/magos/guardar}\"</code>", "Al enviar, va al método <a href=\"#thy-controller\"><code>guardar</code></a>."],
  ["<code>th:object=\"\${mago}\"</code>", "El formulario trabaja sobre el mago del Model."],
  ["<code>&lt;input type=\"hidden\" th:field=\"*{id}\"&gt;</code>", "Campo invisible con el id. <strong>0 = crear</strong>; otro valor = actualizar."],
  ["<code>th:field=\"*{nombre}\"</code>", "Pone <code>name=\"nombre\"</code> y, al editar, el valor actual."]
])}

<h2>El viaje completo</h2>
${D.pasos([
  "<code>GET /magos/nuevo</code> → el formulario se muestra con <code>id = 0</code>.",
  "El usuario escribe nombre y fuerza y pulsa <strong>Guardar</strong>.",
  "El navegador envía <code>POST /magos/guardar</code> con <code>id=0&amp;nombre=Morgana&amp;fuerza=180</code>.",
  "<code>@ModelAttribute</code> arma el <code>Mago</code>; como el id es 0, <code>save</code> hace un <code>INSERT</code>.",
  "El controlador responde <code>redirect:/magos</code> y el navegador muestra la lista con Morgana."
])}
<p>Al editar es igual, pero el campo oculto lleva el id del mago, así que <code>save</code> hace un <code>UPDATE</code>.</p>
${D.nota("cuidado", "Todo lo que deba guardarse tiene que estar en el formulario", `<p>Al editar, el mago se arma <strong>solo</strong> con los campos del formulario. Si un atributo no tiene su campo (por ejemplo, el gremio), llega vacío y se guarda vacío. Ver <a href="#thy-relaciones">Datos relacionados</a>.</p>`)}
`
  });

  /* =====================================================================
     PÁGINA 6: DATOS RELACIONADOS
     ===================================================================== */
  Docs.registrar("thy-relaciones", {
    titulo: "Mostrar datos relacionados",
    resumen: "Cuando el mago tiene un gremio (relación muchos a uno): mostrarlo en la lista y elegirlo en el formulario.",
    render: () => `
${D.nota("info", "Antes de empezar", `<p>Esta página usa el <code>Mago</code> con <code>@ManyToOne Gremio gremio</code> y las capas de Gremio de <a href="#rel-muchos-a-uno">Muchos a uno</a>.</p>`)}

<h2>En la lista: mostrar el gremio</h2>
<p>Se navega con el punto, igual que en Java: <code>mago.gremio.nombre</code>. Como un mago puede no tener gremio, se comprueba antes:</p>
${D.codigo({ archivo: "templates/magos/lista.html", lenguaje: "xml", titulo: "templates/magos/lista.html (nueva columna)", completo: COL_GREMIO })}

<h2>En el formulario: elegir el gremio</h2>
<h3>Paso 1: el controlador envía la lista de gremios</h3>
<p>El formulario necesita todos los gremios para llenar el <code>&lt;select&gt;</code>. Se agregan al Model en <code>nuevo</code> y en <code>editar</code>:</p>
${D.codigo({ archivo: "controller/MagoVistaController.java", completo: CTRL_GREMIOS })}

<h3>Paso 2: el select en el formulario</h3>
${D.codigo({ archivo: "templates/magos/formulario.html", lenguaje: "xml", titulo: "templates/magos/formulario.html (nuevo campo)", completo: SELECT_GREMIO })}
${D.tabla(["Parte", "Qué hace"], [
  ["<code>name=\"gremio\"</code>", "Al enviar, el valor elegido llega al atributo <code>gremio</code> del mago."],
  ["<code>th:each=\"g : \${gremios}\"</code>", "Una opción por cada gremio."],
  ["<code>th:value=\"\${g.id}\"</code>", "Lo que se envía es el <strong>id</strong> del gremio."],
  ["<code>th:selected=\"...\"</code>", "Al editar, deja marcado el gremio actual del mago."],
  ["<code>&lt;option value=\"\"&gt;</code>", "La opción vacía deja el mago sin gremio."]
])}
${D.nota("info", "¿Cómo se convierte el id en un Gremio?", `<p>El <code>&lt;select&gt;</code> envía solo el número (<code>gremio=1</code>). Spring Data trae un convertidor que, con ese id, busca el <code>Gremio</code> en <code>GremioRepository</code> y lo asigna al mago. No hay que escribir nada más.</p>`)}
`
  });

  /* =====================================================================
     PÁGINA 7: PROBAR Y ERRORES
     ===================================================================== */
  Docs.registrar("thy-probar", {
    titulo: "Probar y errores frecuentes",
    resumen: "Recorrido completo en el navegador y cómo resolver los errores más comunes con Thymeleaf.",
    render: () => `
<h2>Probar en el navegador</h2>
${D.pasos([
  `Ejecuta la aplicación y abre <code>${URL()}/magos</code>.`,
  "Crea dos magos con <strong>+ Nuevo mago</strong>; uno con fuerza mayor a 200 para ver la etiqueta <strong>⚡ Fuerte</strong>.",
  "Edita uno y elimina otro.",
  "Abre en Postman <code>GET /api/mago</code>: verás los mismos magos en JSON.",
  "Crea uno desde Postman y recarga <code>/magos</code>: aparece en la tabla. Los dos controladores trabajan sobre los mismos datos."
])}

<h2>Errores frecuentes</h2>
${D.tabla(["Lo que ves", "Causa probable", "Solución"], [
  ["El navegador muestra el texto <code>magos/lista</code>", "La clase tiene <code>@RestController</code>.", "Usa <code>@Controller</code>."],
  ["<code>Error resolving template [magos/lista]</code>", "La plantilla no está donde se espera o el nombre no coincide.", "Debe estar en <code>templates/magos/lista.html</code>; revisa mayúsculas y carpetas."],
  ["<code>Neither BindingResult nor plain target object for bean name 'mago'</code>", "El formulario usa <code>th:object=\"\${mago}\"</code> pero el controlador no puso <code>\"mago\"</code> en el Model.", "Agrega <code>model.addAttribute(\"mago\", new Mago())</code>."],
  ["La página muestra “Merlín” en todas las filas o los <code>th:</code> no hacen nada", "Abriste el archivo HTML directamente, sin pasar por el servidor.", `Entra por <code>${URL()}/magos</code>.`],
  ["<code>Property or field 'nombr' cannot be found</code>", "Nombre de atributo mal escrito en <code>\${...}</code> o <code>*{...}</code>.", "Debe coincidir exactamente con el atributo de la clase."],
  ["<code>Request method 'GET' is not supported</code>", "Un enlace apunta a una ruta que solo acepta <code>POST</code>.", "Usa un formulario con <code>method=\"post\"</code>."],
  ["<code>Ambiguous mapping</code> al arrancar", "Dos controladores con la misma ruta.", "Vistas en <code>/magos</code> y API en <code>/api/mago</code>."]
])}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "Al editar un mago desde el formulario, pierde su gremio. ¿Por qué?", r: "<p>Porque el formulario no tiene el campo del gremio: el mago llega sin gremio y <code>save</code> lo guarda así. Hay que agregar el <code>&lt;select&gt;</code> de gremios.</p>" },
  { p: "Abres <code>/magos/nuevo</code> y aparece <code>Neither BindingResult nor plain target object for bean name 'mago'</code>. ¿Qué falta?", r: "<p>Poner el mago vacío en el Model: <code>model.addAttribute(\"mago\", new Mago())</code>.</p>" }
])}
`
  });
})();
