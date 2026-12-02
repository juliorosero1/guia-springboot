/* =========================================================================
   VISTAS CON THYMELEAF (uso esencial)
   CRUD de Magos con páginas HTML, conviviendo con la API /api/mago.
   Nota: en este archivo el texto \${...} va escapado para que JavaScript
   no lo interprete; en las plantillas reales se escribe ${...}.
   ========================================================================= */
(function () {
  const POM = `
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-thymeleaf</artifactId>
</dependency>`;

  const CTRL = `
package com.jr.app3.controller;

import com.jr.app3.model.Mago;
import com.jr.app3.service.MagoService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller                       // devuelve VISTAS, no JSON
@RequestMapping("/magos")         // la API sigue en /api/mago
public class MagoVistaController {

    private MagoService magoService;

    public MagoVistaController(MagoService magoService){
        this.magoService = magoService;
    }

    //LISTA  ->  GET /magos
    @GetMapping
    public String lista(Model model){
        model.addAttribute("magos", magoService.traerTodos());
        return "magos/lista";     // templates/magos/lista.html
    }

    //FORMULARIO VACÍO  ->  GET /magos/nuevo
    @GetMapping("/nuevo")
    public String nuevo(Model model){
        model.addAttribute("mago", new Mago());
        return "magos/formulario";
    }

    //FORMULARIO CON DATOS  ->  GET /magos/editar/1
    @GetMapping("/editar/{id}")
    public String editar(@PathVariable int id, Model model){
        return magoService.traerUno(id)
                .map(mago -> {
                    model.addAttribute("mago", mago);
                    return "magos/formulario";
                })
                .orElse("redirect:/magos");
    }

    //GUARDAR (crear o actualizar)  ->  POST /magos/guardar
    @PostMapping("/guardar")
    public String guardar(@ModelAttribute Mago mago){
        magoService.guardar(mago);
        return "redirect:/magos";
    }

    //ELIMINAR  ->  POST /magos/eliminar/1
    @PostMapping("/eliminar/{id}")
    public String eliminar(@PathVariable int id){
        magoService.eliminar(id);
        return "redirect:/magos";
    }
}`;
  const CTRL_P = `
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
    }

    //LISTA  ->  GET /magos
    @GetMapping
    public String lista(Model model){
        // TODO: pasa la lista de magos a la vista y devuelve "magos/lista"
    }

    //FORMULARIO VACÍO  ->  GET /magos/nuevo
    @GetMapping("/nuevo")
    public String nuevo(Model model){
        // TODO: pasa un Mago vacío con el nombre "mago"
    }

    //FORMULARIO CON DATOS  ->  GET /magos/editar/1
    @GetMapping("/editar/{id}")
    public String editar(@PathVariable int id, Model model){
        // TODO: si existe, pásalo a la vista; si no, redirige a /magos
    }

    //GUARDAR  ->  POST /magos/guardar
    @PostMapping("/guardar")
    public String guardar(@ModelAttribute Mago mago){
        // TODO: guarda y redirige a /magos
    }

    //ELIMINAR  ->  POST /magos/eliminar/1
    @PostMapping("/eliminar/{id}")
    public String eliminar(@PathVariable int id){
        // TODO: elimina y redirige a /magos
    }
}`;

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

    <!-- th:object enlaza el formulario con el objeto "mago" del controlador -->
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

  const SELECT_GREMIO = `
        <label>Gremio</label>
        <select name="gremio">
            <option value="">Sin gremio</option>
            <option th:each="g : \${gremios}"
                    th:value="\${g.id}"
                    th:text="\${g.nombre}"
                    th:selected="\${mago.gremio != null and mago.gremio.id == g.id}">Gremio</option>
        </select>`;
  const CTRL_GREMIO = `
    // En nuevo() y en editar(), además del mago:
    model.addAttribute("gremios", gremioService.traerTodos());`;
  const COL_GREMIO = `
<td th:text="\${mago.gremio != null} ? \${mago.gremio.nombre} : 'Sin gremio'">Gremio</td>`;

  Docs.registrar("thymeleaf", {
    titulo: "Vistas con Thymeleaf",
    resumen: "Cuando el servidor devuelve páginas HTML en lugar de JSON. Lo esencial de Thymeleaf para listar, crear, editar y eliminar magos desde el navegador, sin dejar de lado la API REST.",
    capa: "controller",
    capaTextos: { modelo: "Mago" },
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
${D.tabla(["", "<code>@RestController</code>", "<code>@Controller</code> + Thymeleaf"], [
  ["Qué devuelve el método", "El objeto (<code>Mago</code>, <code>List&lt;Mago&gt;</code>…)", "Un <code>String</code> con el nombre de la plantilla"],
  ["Qué recibe el cliente", "JSON", "Una página HTML"],
  ["Cómo llegan los datos de un formulario", "<code>@RequestBody</code> (JSON)", "<code>@ModelAttribute</code> (campos del formulario)"],
  ["Quién lo usa", "Postman, apps móviles, frontend con JavaScript", "Directamente una persona en el navegador"]
])}
${D.nota("info", "Pueden convivir", `<p>No hay que elegir. El mismo proyecto puede tener <code>MagoController</code> (<code>@RestController</code> en <code>/api/mago</code>) y <code>MagoVistaController</code> (<code>@Controller</code> en <code>/magos</code>). Los dos usan el mismo <code>MagoService</code>: el modelo, el repositorio y el servicio no cambian. Lo único que debe ser distinto es la ruta.</p>`)}

<h2>Preparar el proyecto</h2>
${D.pasos([
  "Agrega la dependencia <strong>Thymeleaf</strong> (en start.spring.io aparece como <em>Thymeleaf</em>) y recarga Maven.",
  "Las plantillas van en <code>src/main/resources/templates</code>. Los archivos estáticos (CSS, imágenes) van en <code>src/main/resources/static</code>.",
  "Cada plantilla es un HTML normal con <code>xmlns:th=\"http://www.thymeleaf.org\"</code> en la etiqueta <code>&lt;html&gt;</code>."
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
    ├── static/                    (css, imágenes)
    └── application.properties`)}
${D.nota("consejo", "Ver los cambios sin reiniciar", `<p>Agrega <code>spring.thymeleaf.cache=false</code> en <code>application.properties</code> mientras desarrollas: al guardar el HTML y recargar el navegador verás el cambio. Si tienes <strong>DevTools</strong>, ya viene desactivada.</p>`)}

<h2>Lo esencial de la sintaxis</h2>
<p>Thymeleaf trabaja con <strong>atributos</strong> <code>th:</code> dentro de etiquetas HTML normales. El texto que está dentro de la etiqueta es solo un ejemplo: Thymeleaf lo reemplaza con el dato real.</p>
${D.tabla(["Expresión", "Para qué", "Ejemplo"], [
  ["<code>\${...}</code>", "Leer un dato que el controlador puso en el <code>Model</code>.", "<code>\${mago.nombre}</code>"],
  ["<code>*{...}</code>", "Leer un atributo del objeto del formulario (<code>th:object</code>).", "<code>*{nombre}</code>"],
  ["<code>@{...}</code>", "Armar una URL de la aplicación, con parámetros si hace falta.", "<code>@{/magos/editar/{id}(id=\${mago.id})}</code>"]
])}
${D.tabla(["Atributo", "Qué hace", "Ejemplo"], [
  ["<code>th:text</code>", "Reemplaza el texto de la etiqueta.", "<code>&lt;td th:text=\"\${mago.nombre}\"&gt;Merlín&lt;/td&gt;</code>"],
  ["<code>th:each</code>", "Repite la etiqueta por cada elemento de una lista.", "<code>&lt;tr th:each=\"mago : \${magos}\"&gt;</code>"],
  ["<code>th:if</code> / <code>th:unless</code>", "Muestra la etiqueta solo si la condición es verdadera / falsa.", "<code>th:if=\"\${mago.fuerza &gt; 200}\"</code>"],
  ["<code>th:href</code>", "Enlace con URL de la aplicación.", "<code>th:href=\"@{/magos/nuevo}\"</code>"],
  ["<code>th:action</code>", "Destino de un formulario.", "<code>th:action=\"@{/magos/guardar}\"</code>"],
  ["<code>th:object</code>", "Objeto al que se enlaza el formulario.", "<code>th:object=\"\${mago}\"</code>"],
  ["<code>th:field</code>", "Enlaza un campo con un atributo: pone <code>name</code>, <code>id</code> y <code>value</code>.", "<code>th:field=\"*{nombre}\"</code>"],
  ["<code>th:value</code>", "Pone el atributo <code>value</code> (por ejemplo, en un <code>&lt;option&gt;</code>).", "<code>th:value=\"\${g.id}\"</code>"]
])}

<h2>Taller: CRUD de Magos con vistas</h2>
<p>Usaremos el proyecto de Magos tal como está. No se toca el modelo, ni el repositorio, ni el servicio: solo se agregan un controlador y dos plantillas.</p>

<h3>Paso 1: el controlador de vistas</h3>
${D.codigo({ archivo: "controller/MagoVistaController.java", completo: CTRL, prueba: CTRL_P })}
${D.tabla(["Pieza", "Qué hace"], [
  ["<code>Model model</code>", "La “mochila” de datos que viaja a la plantilla. Lo que pongas con <code>addAttribute(\"magos\", …)</code> se lee como <code>\${magos}</code>."],
  ["<code>return \"magos/lista\"</code>", "Nombre de la plantilla, sin <code>.html</code>, desde la carpeta <code>templates</code>."],
  ["<code>return \"redirect:/magos\"</code>", "No muestra una plantilla: le dice al navegador que vaya a <code>/magos</code>. Se usa después de guardar o eliminar para que recargar la página no repita la acción."],
  ["<code>@ModelAttribute Mago mago</code>", "Arma un <code>Mago</code> con los campos del formulario (el equivalente a <code>@RequestBody</code> para formularios HTML)."]
])}

<h3>Paso 2: la lista</h3>
${D.codigo({ archivo: "templates/magos/lista.html", lenguaje: "xml", completo: LISTA, prueba: LISTA_P })}
${D.nota("info", "¿Por qué eliminar con un formulario y no con un enlace?", `<p>Un enlace hace un <code>GET</code>, y un <code>GET</code> no debería cambiar datos: el navegador o un buscador podrían seguir el enlace por su cuenta. Por eso eliminar usa un pequeño formulario con <code>method="post"</code>.</p>`)}

<h3>Paso 3: el formulario (crear y editar)</h3>
<p>Un solo formulario sirve para las dos cosas. La clave es el campo oculto <code>id</code>: si vale 0, <code>save</code> hace un <code>INSERT</code>; si trae el id de un mago existente, hace un <code>UPDATE</code>.</p>
${D.codigo({ archivo: "templates/magos/formulario.html", lenguaje: "xml", completo: FORM, prueba: FORM_P })}

<h3>Paso 4: probar en el navegador</h3>
${D.pasos([
  "Ejecuta la aplicación y abre <code>http://localhost:9090/magos</code>.",
  "Crea dos magos con <strong>+ Nuevo mago</strong>; uno con fuerza mayor a 200 para ver la etiqueta <strong>⚡ Fuerte</strong>.",
  "Edita uno y elimina otro.",
  "Abre en Postman <code>GET /api/mago</code>: verás los mismos magos en JSON. Crea uno desde Postman y recarga <code>/magos</code>: aparece en la tabla."
])}
${D.nota("consejo", "Mira el HTML que llega", `<p>En el navegador, clic derecho → <strong>Ver código fuente</strong>. No aparece ningún <code>th:</code>: el navegador recibe HTML normal con los datos ya escritos. Thymeleaf trabajó en el servidor.</p>`)}

<h2>Mostrar datos relacionados</h2>
<p>Si ya agregaste el gremio al mago (tema <a href="#relaciones">Relaciones entre entidades</a>), en la lista se navega con el punto, igual que en Java. Como un mago puede no tener gremio, conviene comprobarlo antes:</p>
${D.codigo({ archivo: "templates/magos/lista.html", lenguaje: "xml", titulo: "templates/magos/lista.html (nueva columna)", completo: COL_GREMIO })}
<p>Y en el formulario, un <code>&lt;select&gt;</code> con los gremios. El controlador debe enviar también la lista:</p>
${D.pestanas([
  { titulo: "formulario.html", html: D.codigo({ archivo: "templates/magos/formulario.html", lenguaje: "xml", completo: SELECT_GREMIO }) },
  { titulo: "MagoVistaController", html: D.codigo({ archivo: "controller/MagoVistaController.java", completo: CTRL_GREMIO }) }
])}
${D.nota("info", "¿Cómo se convierte el id elegido en un Gremio?", `<p>El <code>&lt;select&gt;</code> envía solo el id (por ejemplo, <code>gremio=1</code>). Spring Data registra un convertidor que, con ese id, busca el <code>Gremio</code> en su repositorio y lo asigna al mago. Por eso basta con que exista <code>GremioRepository</code>. La opción vacía deja el gremio en <code>null</code>.</p><p><code>th:selected</code> marca la opción del gremio actual cuando se está editando.</p>`)}
${D.nota("cuidado", "Si no agregas el select", `<p>Al editar desde un formulario que no tiene el gremio, el mago llega sin gremio y <code>save</code> lo guarda así: <strong>el mago pierde su gremio</strong>. Todo atributo que deba conservarse tiene que viajar en el formulario.</p>`)}

<h2>Errores frecuentes</h2>
${D.tabla(["Lo que ves", "Causa probable", "Solución"], [
  ["En el navegador aparece el texto <code>magos/lista</code>", "La clase tiene <code>@RestController</code>.", "Usa <code>@Controller</code> en el controlador de vistas."],
  ["<code>Error resolving template [magos/lista]</code>", "La plantilla no está donde se espera o el nombre no coincide.", "Debe estar en <code>templates/magos/lista.html</code>; revisa mayúsculas y carpetas."],
  ["La página muestra “Merlín” en todas las filas o los <code>th:</code> no hacen nada", "Abriste el archivo HTML directamente, sin pasar por el servidor.", "Entra por <code>http://localhost:9090/magos</code>."],
  ["<code>Property or field 'nombr' cannot be found</code>", "Nombre de atributo mal escrito en <code>\${...}</code> o <code>*{...}</code>.", "Debe coincidir exactamente con el atributo de la clase."],
  ["<code>Request method 'GET' is not supported</code>", "Un enlace apunta a una ruta que solo acepta <code>POST</code>.", "Usa un formulario con <code>method=\"post\"</code>."],
  ["<code>Ambiguous mapping</code> al arrancar", "Dos controladores con la misma ruta.", "Vistas en <code>/magos</code> y API en <code>/api/mago</code>."]
])}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "¿Qué diferencia hay entre lo que devuelve un método de <code>@RestController</code> y uno de <code>@Controller</code> con Thymeleaf?", r: "<p>El de <code>@RestController</code> devuelve el objeto, que se convierte en JSON. El de <code>@Controller</code> devuelve el nombre de una plantilla, que Thymeleaf convierte en una página HTML.</p>" },
  { p: "En el controlador escribes <code>model.addAttribute(\"lista\", magoService.traerTodos())</code>. ¿Cómo recorres esos magos en la plantilla?", r: "<p><code>&lt;tr th:each=\"mago : \${lista}\"&gt;</code>. El nombre dentro de <code>\${...}</code> es el que se usó en <code>addAttribute</code>.</p>" },
  { p: "¿Para qué sirve el campo oculto <code>th:field=\"*{id}\"</code> en el formulario?", r: "<p>Para que, al guardar, el mago llegue con su id: si es 0 se crea uno nuevo; si es el de un mago existente, se actualiza ese mago.</p>" },
  { p: "¿Por qué después de guardar se devuelve <code>redirect:/magos</code> y no <code>magos/lista</code>?", r: "<p>Porque así el navegador hace un <code>GET</code> nuevo a la lista. Si se devolviera la plantilla directamente, al recargar la página el navegador repetiría el <code>POST</code> y guardaría otra vez.</p>" },
  { p: "Escribe la etiqueta que muestra el texto “Débil” solo cuando la fuerza del mago es 100 o menos.", r: "<p><code>&lt;span th:unless=\"\${mago.fuerza &gt; 100}\"&gt;Débil&lt;/span&gt;</code> (o <code>th:if=\"\${mago.fuerza &lt;= 100}\"</code>).</p>" }
])}
`
  });
})();
