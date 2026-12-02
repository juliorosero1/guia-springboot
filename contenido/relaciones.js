/* =========================================================================
   RELACIONES ENTRE ENTIDADES
   Una subpágina por tipo de relación, todas sobre el proyecto app3:
     relaciones            ¿Qué es una relación?
     rel-muchos-a-uno      Mago -> Gremio        (@ManyToOne)
     rel-uno-a-muchos      Gremio -> Magos       (@OneToMany)
     rel-dos-lados         Las dos partes juntas (bidireccional)
     rel-muchos-a-muchos   Mago <-> Hechizo      (@ManyToMany)
     rel-consultas         Consultas con relaciones
   ========================================================================= */
(function () {
  const URL = () => (window.CONFIG && CONFIG.urlBase) || "http://localhost:9090";
  const post = (ruta, json) =>
    `curl -X POST ${URL()}${ruta} \\\n  -H "Content-Type: application/json" \\\n  -d '${json}'`;
  const put = (ruta, json) =>
    `curl -X PUT ${URL()}${ruta} \\\n  -H "Content-Type: application/json" \\\n  -d '${json}'`;

  /* =====================================================================
     CÓDIGO
     ===================================================================== */

  // ---------- Gremio sin relación (se usa en "muchos a uno") ----------
  const GREMIO = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class Gremio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
}`;

  // ---------- Muchos a uno ----------
  const MAGO_N1 = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class Mago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
    private double fuerza;

    // ===== NUEVO: el gremio al que pertenece =====
    @ManyToOne
    @JoinColumn(name = "gremio_id")
    private Gremio gremio;
}`;
  const MAGO_N1_P = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class Mago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
    private double fuerza;

    // TODO: muchos magos pertenecen a un gremio
    //       (columna FK: gremio_id)
    private Gremio gremio;
}`;

  const GREMIO_REPO = `
package com.jr.app3.repository;

import com.jr.app3.model.Gremio;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GremioRepository extends JpaRepository<Gremio, Integer> {
}`;
  const GREMIO_SERV = `
package com.jr.app3.service;

import com.jr.app3.model.Gremio;
import com.jr.app3.repository.GremioRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class GremioService {

    private GremioRepository gremioRepository;

    public GremioService(GremioRepository gremioRepository){
        this.gremioRepository = gremioRepository;
    }

    public List<Gremio> traerTodos(){
        return gremioRepository.findAll();
    }

    public Optional<Gremio> traerUno(int id){
        return gremioRepository.findById(id);
    }

    public Gremio guardar(Gremio gremio){
        return gremioRepository.save(gremio);
    }
}`;
  const GREMIO_CTRL = `
package com.jr.app3.controller;

import com.jr.app3.model.Gremio;
import com.jr.app3.service.GremioService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/gremio")
public class GremioController {

    private GremioService gremioService;

    public GremioController(GremioService gremioService){
        this.gremioService = gremioService;
    }

    @GetMapping
    public List<Gremio> verTodos(){
        return gremioService.traerTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Gremio> traerUno(@PathVariable int id){
        return gremioService.traerUno(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Gremio> guardar(@RequestBody Gremio gremio){
        return new ResponseEntity<>(gremioService.guardar(gremio), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Gremio> editar(@PathVariable int id, @RequestBody Gremio gremio){
        gremio.setId(id);
        return ResponseEntity.ok(gremioService.guardar(gremio));
    }
}`;

  const EDITAR_GREMIO = `
    //EDITAR
    public Optional <Mago> editar(int id, Mago magoActualziado){
        return magoRepository.findById(id)
                .map( magoExiste ->{
                   magoExiste.setFuerza( magoActualziado.getFuerza());
                   magoExiste.setNombre(magoActualziado.getNombre());
                   magoExiste.setGremio(magoActualziado.getGremio());   // NUEVO

                   return magoRepository.save( magoExiste);
                });
    }`;

  // ---------- Uno a muchos ----------
  const GREMIO_1N = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Data
@Entity
public class Gremio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;

    // ===== NUEVO: la lista de sus magos =====
    @OneToMany
    @JoinColumn(name = "gremio_id")
    private List<Mago> magos;
}`;
  const GREMIO_1N_P = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Data
@Entity
public class Gremio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;

    // TODO: un gremio tiene muchos magos
    //       (la FK gremio_id va en la tabla mago)
    private List<Mago> magos;
}`;
  const MAGO_SOLO = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class Mago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
    private double fuerza;

    // sin atributo gremio
}`;

  // ---------- Las dos partes juntas ----------
  const GREMIO_2L = `
package com.jr.app3.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Entity
public class Gremio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;

    @OneToMany(mappedBy = "gremio")
    @JsonIgnoreProperties("gremio")
    private List<Mago> magos;
}`;
  const GREMIO_2L_P = `
package com.jr.app3.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Entity
public class Gremio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;

    // TODO: lista de magos; la FK la maneja el atributo "gremio" de Mago
    // TODO: en el JSON, no repetir el gremio dentro de cada mago
    private List<Mago> magos;
}`;
  const MAGO_2L = `
package com.jr.app3.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class Mago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
    private double fuerza;

    @ManyToOne
    @JoinColumn(name = "gremio_id")
    @JsonIgnoreProperties("magos")
    private Gremio gremio;
}`;
  const MAGO_2L_P = `
package com.jr.app3.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class Mago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
    private double fuerza;

    // TODO: muchos magos -> un gremio (FK gremio_id)
    // TODO: en el JSON, no mostrar la lista de magos del gremio
    private Gremio gremio;
}`;

  // ---------- Muchos a muchos ----------
  const HECHIZO = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class Hechizo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
}`;
  const MAGO_NN = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Data
@Entity
public class Mago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
    private double fuerza;

    // ===== NUEVO: los hechizos que conoce =====
    @ManyToMany
    @JoinTable(
        name = "mago_hechizo",
        joinColumns = @JoinColumn(name = "mago_id"),
        inverseJoinColumns = @JoinColumn(name = "hechizo_id")
    )
    private List<Hechizo> hechizos;
}`;
  const MAGO_NN_P = `
package com.jr.app3.model;

import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Data
@Entity
public class Mago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
    private double fuerza;

    // TODO: muchos magos <-> muchos hechizos
    //       tabla intermedia mago_hechizo (mago_id, hechizo_id)
    private List<Hechizo> hechizos;
}`;
  const EDITAR_HECHIZOS = `
                   magoExiste.setHechizos(magoActualziado.getHechizos());   // NUEVO`;

  // ---------- Consultas ----------
  const REPO_CONSULTAS = `
package com.jr.app3.repository;

import com.jr.app3.model.Mago;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MagoRepository extends JpaRepository<Mago, Integer> {

    // Magos del gremio con ese id
    List<Mago> findByGremioId(int gremioId);

    // Magos del gremio con ese nombre
    List<Mago> findByGremioNombre(String nombre);

    // Magos que conocen el hechizo con ese nombre
    List<Mago> findByHechizosNombre(String nombre);
}`;
  const REPO_CONSULTAS_P = `
package com.jr.app3.repository;

import com.jr.app3.model.Mago;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MagoRepository extends JpaRepository<Mago, Integer> {

    // TODO: magos del gremio con ese id

    // TODO: magos del gremio con ese nombre

    // TODO: magos que conocen el hechizo con ese nombre
}`;
  const SERV_CONSULTA = `
    //MAGOS DE UN GREMIO
    public List <Mago> magosDeGremio(int gremioId){
        return magoRepository.findByGremioId(gremioId);
    }`;
  const CTRL_CONSULTA = `
    //MAGOS DE UN GREMIO  ->  GET /api/mago/gremio/1
    @GetMapping("/gremio/{gremioId}")
    public List<Mago> magosDeGremio(@PathVariable int gremioId){
        return magoService.magosDeGremio(gremioId);
    }`;

  // ---------- Respuestas JSON ----------
  const J_MAGO_GREMIO = `
{
  "id": 1,
  "nombre": "Merlín",
  "fuerza": 250.0,
  "gremio": { "id": 1, "nombre": "Gremio del Fénix" }
}`;
  const J_MAGO = `
{
  "id": 1,
  "nombre": "Merlín",
  "fuerza": 250.0
}`;
  const J_GREMIO = `
{
  "id": 1,
  "nombre": "Gremio del Fénix"
}`;
  const J_GREMIO_MAGOS = `
{
  "id": 1,
  "nombre": "Gremio del Fénix",
  "magos": [
    { "id": 1, "nombre": "Merlín",  "fuerza": 250.0 },
    { "id": 2, "nombre": "Morgana", "fuerza": 180.0 }
  ]
}`;
  const J_MAGO_HECHIZOS = `
{
  "id": 1,
  "nombre": "Merlín",
  "fuerza": 250.0,
  "hechizos": [
    { "id": 1, "nombre": "Bola de fuego" },
    { "id": 2, "nombre": "Escudo" }
  ]
}`;

  /* ---------- Tablas de ejemplo (datos) ---------- */
  const TABLA_GREMIO = D.tabla(["id", "nombre"], [["1", "Gremio del Fénix"], ["2", "Gremio de la Luna"]]);
  const TABLA_MAGO = D.tabla(["id", "nombre", "fuerza", "gremio_id"], [
    ["1", "Merlín", "250", "<strong>1</strong>"],
    ["2", "Morgana", "180", "<strong>1</strong>"],
    ["3", "Gandalf", "300", "<strong>2</strong>"]
  ]);
  const datosGremioMago = () => `
<div class="dos-tablas">
  <div><p class="tabla-titulo">Tabla <code>gremio</code></p>${TABLA_GREMIO}</div>
  <div><p class="tabla-titulo">Tabla <code>mago</code></p>${TABLA_MAGO}</div>
</div>`;

  /* =====================================================================
     PÁGINA 1: ¿QUÉ ES UNA RELACIÓN?
     ===================================================================== */
  Docs.registrar("relaciones", {
    titulo: "Relaciones entre entidades",
    resumen: "Cómo se conectan dos tablas y cómo se escribe eso en JPA. Cada tipo de relación tiene su propia página; empieza aquí con la idea general.",
    render: () => `
<h2>El problema</h2>
<p>Cada mago pertenece a un gremio. Si guardamos el nombre del gremio como texto dentro de cada mago, pasa esto:</p>
${D.tabla(["id", "nombre", "gremio"], [
  ["1", "Merlín", "Gremio del Fénix"],
  ["2", "Morgana", "Gremio del <strong>Fenix</strong>"],
  ["3", "Gandalf", "Gremio de la Luna"]
])}
<ul>
  <li>El nombre se repite en muchas filas.</li>
  <li>Ya hay un error de escritura (<em>Fenix</em> sin tilde): ¿son dos gremios distintos?</li>
  <li>Si el gremio cambia de nombre, hay que corregir todas las filas.</li>
</ul>

<h2>La solución: una llave foránea</h2>
<p>Los gremios van en <strong>su propia tabla</strong>, y cada mago guarda solo el <strong>número</strong> (id) de su gremio. Esa columna se llama <strong>llave foránea</strong> (FK, <em>foreign key</em>).</p>
${datosGremioMago()}
<p>Se lee: Merlín y Morgana están en el gremio 1 (Fénix); Gandalf, en el gremio 2 (Luna). Si el gremio cambia de nombre, se corrige una sola fila.</p>

<h2>Los tipos de relación</h2>
${D.tabla(["Relación", "Ejemplo", "Se lee", "Página"], [
  ["<strong>Muchos a uno</strong>", "Mago → Gremio", "Muchos magos pertenecen a un gremio.", "<a href=\"#rel-muchos-a-uno\">Ver</a>"],
  ["<strong>Uno a muchos</strong>", "Gremio → Magos", "Un gremio tiene muchos magos.", "<a href=\"#rel-uno-a-muchos\">Ver</a>"],
  ["<strong>Muchos a muchos</strong>", "Mago ↔ Hechizo", "Un mago conoce muchos hechizos, y un hechizo lo conocen muchos magos.", "<a href=\"#rel-muchos-a-muchos\">Ver</a>"]
])}
${D.nota("info", "Muchos a uno y uno a muchos son la misma relación", `<p>“Muchos magos → un gremio” y “un gremio → muchos magos” describen lo mismo, visto desde cada lado. Las tablas son idénticas; solo cambia desde qué clase de Java se escribe. Por eso hay una página para cada lado y otra para <a href="#rel-dos-lados">las dos partes juntas</a>.</p>`)}
${D.nota("consejo", "Truco para elegir la anotación", `<p>Léela desde la clase donde la escribes. En <code>Mago</code>, el atributo <code>gremio</code> es “<strong>muchos</strong> (magos) <strong>a uno</strong> (gremio)” → <code>@ManyToOne</code>. La primera palabra es la clase actual; la segunda, el atributo.</p>`)}
<p>También existe <strong>uno a uno</strong> (<code>@OneToOne</code>), por ejemplo cada mago con una sola varita. Se escribe igual que muchos a uno; la diferencia es que dos magos no pueden compartir la misma varita.</p>

<h2>Orden recomendado</h2>
${D.enlaces([
  { id: "rel-muchos-a-uno", titulo: "1. Muchos a uno", desc: "Mago → Gremio con @ManyToOne. La más común." },
  { id: "rel-uno-a-muchos", titulo: "2. Uno a muchos", desc: "Gremio → Magos con @OneToMany." },
  { id: "rel-dos-lados", titulo: "3. Las dos partes juntas", desc: "Ver la relación desde el mago y desde el gremio." },
  { id: "rel-muchos-a-muchos", titulo: "4. Muchos a muchos", desc: "Mago ↔ Hechizo con una tabla intermedia." },
  { id: "rel-consultas", titulo: "5. Consultas con relaciones", desc: "Buscar magos por su gremio o por sus hechizos." }
])}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "¿Qué guarda la columna <code>gremio_id</code> de la tabla <code>mago</code>?", r: "<p>El id del gremio al que pertenece cada mago. Es la llave foránea que une las dos tablas.</p>" },
  { p: "En una relación Mago–Gremio, ¿en qué tabla va la llave foránea?", r: "<p>En <code>mago</code>, el lado “muchos”. Cada mago tiene un solo gremio, así que cabe en una columna; un gremio tiene muchos magos y no cabrían en una sola columna.</p>" }
])}
`
  });

  /* =====================================================================
     PÁGINA 2: MUCHOS A UNO
     ===================================================================== */
  Docs.registrar("rel-muchos-a-uno", {
    titulo: "Muchos a uno: Mago → Gremio",
    resumen: "Muchos magos pertenecen a un gremio. Se escribe solo en la clase Mago con @ManyToOne. Es la relación más común y la más sencilla.",
    capa: "model",
    capaTextos: { modelo: "Mago y Gremio" },
    render: () => `
<h2>La idea</h2>
<p>Cada mago sabe a qué gremio pertenece. El gremio no tiene la lista de sus magos.</p>
${datosGremioMago()}

<h2>Paso 1: crear la entidad Gremio</h2>
<p>Una entidad normal, igual que <code>Mago</code>. No tiene nada de la relación.</p>
${D.codigo({ archivo: "model/Gremio.java", completo: GREMIO })}

<h2>Paso 2: agregar el gremio a Mago</h2>
<p>Solo se agregan <strong>tres líneas</strong> al final de la clase:</p>
${D.codigo({ archivo: "model/Mago.java", completo: MAGO_N1, prueba: MAGO_N1_P })}
${D.tabla(["Línea", "Qué significa"], [
  ["<code>@ManyToOne</code>", "Muchos magos → un gremio."],
  ["<code>@JoinColumn(name = \"gremio_id\")</code>", "La columna de la tabla <code>mago</code> que guarda el id del gremio."],
  ["<code>private Gremio gremio;</code>", "El atributo es un <code>Gremio</code> completo, no un número. JPA se encarga de convertirlo en <code>gremio_id</code>."]
])}

<h2>Paso 3: las capas de Gremio</h2>
<p>Para crear gremios desde Postman, Gremio necesita su repositorio, servicio y controlador, igual que Mago:</p>
${D.pestanas([
  { titulo: "Repositorio", html: D.codigo({ archivo: "repository/GremioRepository.java", completo: GREMIO_REPO }) },
  { titulo: "Servicio", html: D.codigo({ archivo: "service/GremioService.java", completo: GREMIO_SERV }) },
  { titulo: "Controlador", html: D.codigo({ archivo: "controller/GremioController.java", completo: GREMIO_CTRL }) }
])}

<h2>Paso 4: actualizar editar en MagoService</h2>
<p>El método <code>editar</code> copia campo por campo. Hay que agregar el gremio; si no, un <code>PUT</code> nunca lo cambiará:</p>
${D.codigo({ archivo: "service/MagoService.java", completo: EDITAR_GREMIO })}

<h2>Paso 5: probar</h2>
${D.pasos([
  "Crea un gremio:<br>" + D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: post("/api/gremio", '{"nombre": "Gremio del Fénix"}') }),
  "Crea un mago indicando <strong>solo el id</strong> de su gremio:<br>" + D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: post("/api/mago", '{"nombre": "Merlín", "fuerza": 250, "gremio": {"id": 1}}') }),
  "Consulta el mago: trae su gremio completo.<br>" + D.codigo({ lenguaje: "json", titulo: "GET /api/mago/1", completo: J_MAGO_GREMIO }),
  "Consulta el gremio: <strong>no</strong> muestra magos, porque Gremio no conoce la relación.<br>" + D.codigo({ lenguaje: "json", titulo: "GET /api/gremio/1", completo: J_GREMIO })
])}
${D.nota("info", "¿Por qué el POST devuelve el gremio con nombre null?", `<p>La respuesta del <code>POST</code> devuelve el mismo objeto que enviaste, que solo traía el id del gremio. En la base quedó bien guardado (<code>gremio_id = 1</code>) y un <code>GET</code> lo muestra completo.</p>`)}
${D.nota("cuidado", "El gremio debe existir", `<p>Si envías <code>"gremio": {"id": 99}</code> y ese gremio no existe, la base rechaza el mago y la API responde con error 500.</p>`)}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "¿Qué JSON envías para crear un mago del gremio 2?", r: "<p><code>{\"nombre\": \"Morgana\", \"fuerza\": 180, \"gremio\": {\"id\": 2}}</code></p>" },
  { p: "¿Por qué <code>GET /api/gremio/1</code> no muestra los magos?", r: "<p>Porque la relación solo está escrita en <code>Mago</code>. Para verlos desde el gremio hay que agregar el otro lado: <a href=\"#rel-dos-lados\">las dos partes juntas</a>.</p>" }
])}
`
  });

  /* =====================================================================
     PÁGINA 3: UNO A MUCHOS
     ===================================================================== */
  Docs.registrar("rel-uno-a-muchos", {
    titulo: "Uno a muchos: Gremio → Magos",
    resumen: "La misma relación, escrita desde el otro lado: un gremio tiene muchos magos. Se escribe solo en la clase Gremio con @OneToMany.",
    capa: "model",
    capaTextos: { modelo: "Gremio y Mago" },
    render: () => `
<h2>La idea</h2>
<p>Ahora es el gremio el que tiene la lista de sus magos. El mago no sabe a qué gremio pertenece. Las tablas en la base son <strong>las mismas</strong> que en muchos a uno:</p>
${datosGremioMago()}

<h2>Paso 1: la lista de magos en Gremio</h2>
${D.codigo({ archivo: "model/Gremio.java", completo: GREMIO_1N, prueba: GREMIO_1N_P })}
${D.tabla(["Línea", "Qué significa"], [
  ["<code>@OneToMany</code>", "Un gremio → muchos magos."],
  ["<code>@JoinColumn(name = \"gremio_id\")</code>", "La FK va en la tabla <code>mago</code>, en la columna <code>gremio_id</code>."],
  ["<code>private List&lt;Mago&gt; magos;</code>", "Como son muchos, el atributo es una lista."]
])}
${D.nota("cuidado", "No olvides @JoinColumn", `<p>Sin <code>@JoinColumn</code>, JPA no pone la FK en <code>mago</code>: crea una tabla extra <code>gremio_magos</code>, como si fuera muchos a muchos.</p>`)}

<h2>Paso 2: Mago queda sin relación</h2>
${D.codigo({ archivo: "model/Mago.java", completo: MAGO_SOLO })}

<h2>Paso 3: probar</h2>
<p>Usa las capas de Gremio de la <a href="#rel-muchos-a-uno">página anterior</a> (repositorio, servicio y controlador).</p>
${D.pasos([
  "Crea dos magos <strong>sin</strong> gremio, como en el ejercicio (<code>POST /api/mago</code>).",
  "Crea un gremio que ya incluya a esos magos por su id:<br>" + D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: post("/api/gremio", '{"nombre": "Gremio del Fénix", "magos": [{"id": 1}, {"id": 2}]}') }),
  "Consulta el gremio: trae la lista de sus magos.<br>" + D.codigo({ lenguaje: "json", titulo: "GET /api/gremio/1", completo: J_GREMIO_MAGOS }),
  "Consulta un mago: <strong>no</strong> muestra el gremio, porque Mago no conoce la relación.<br>" + D.codigo({ lenguaje: "json", titulo: "GET /api/mago/1", completo: J_MAGO })
])}
${D.nota("info", "Aquí la relación se guarda desde el gremio", `<p>Como solo Gremio conoce la relación, los magos se asignan enviando el gremio con su lista. Hibernate escribe <code>gremio_id</code> en cada mago de la lista.</p>`)}

<h2>Muchos a uno frente a uno a muchos</h2>
${D.tabla(["", "Muchos a uno", "Uno a muchos"], [
  ["Se escribe en", "Mago", "Gremio"],
  ["Anotación", "<code>@ManyToOne</code>", "<code>@OneToMany</code>"],
  ["Atributo", "<code>Gremio gremio</code>", "<code>List&lt;Mago&gt; magos</code>"],
  ["Se puede hacer", "<code>mago.getGremio()</code>", "<code>gremio.getMagos()</code>"],
  ["Tablas en la base", "Iguales", "Iguales"]
])}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "Escribes <code>@OneToMany</code> sin <code>@JoinColumn</code>. ¿Qué tabla aparece en la base?", r: "<p>Una tabla extra <code>gremio_magos</code> (<code>gremio_id</code>, <code>magos_id</code>), en lugar de la columna <code>gremio_id</code> en <code>mago</code>.</p>" },
  { p: "¿Por qué el atributo es <code>List&lt;Mago&gt;</code> y no <code>Mago</code>?", r: "<p>Porque un gremio tiene muchos magos.</p>" }
])}
`
  });

  /* =====================================================================
     PÁGINA 4: LAS DOS PARTES JUNTAS
     ===================================================================== */
  Docs.registrar("rel-dos-lados", {
    titulo: "Las dos partes juntas: Mago ↔ Gremio",
    resumen: "Se escriben los dos lados para ver la relación desde el mago y desde el gremio. Se llama relación bidireccional.",
    capa: "model",
    capaTextos: { modelo: "Mago y Gremio" },
    render: () => `
<h2>La idea</h2>
<p>Juntamos las dos páginas anteriores: el mago tiene su gremio y el gremio tiene su lista de magos. Las tablas siguen siendo las mismas.</p>
${D.tabla(["Lado", "Anotación", "Atributo", "Papel"], [
  ["Mago (muchos)", "<code>@ManyToOne</code>", "<code>Gremio gremio</code>", "<strong>Dueño</strong>: tiene la FK <code>gremio_id</code>."],
  ["Gremio (uno)", "<code>@OneToMany(mappedBy = \"gremio\")</code>", "<code>List&lt;Mago&gt; magos</code>", "Solo refleja la relación; no guarda nada."]
])}

<h2>Lado muchos: Mago</h2>
<p>Igual que en <a href="#rel-muchos-a-uno">muchos a uno</a>, más una línea para el JSON:</p>
${D.codigo({ archivo: "model/Mago.java", completo: MAGO_2L, prueba: MAGO_2L_P })}

<h2>Lado uno: Gremio</h2>
${D.codigo({ archivo: "model/Gremio.java", completo: GREMIO_2L, prueba: GREMIO_2L_P })}

<h2>Las tres piezas nuevas</h2>
${D.tabla(["Pieza", "Dónde", "Para qué"], [
  ["<code>mappedBy = \"gremio\"</code>", "Gremio", "Dice: “la FK ya la maneja el atributo <code>gremio</code> de Mago”. Sin esto, JPA crearía otra relación aparte."],
  ["<code>@JsonIgnoreProperties</code>", "En los dos lados", "Evita un JSON infinito: el mago muestra su gremio, el gremio muestra sus magos… y así sin fin. Le dice a Jackson qué atributo no repetir."],
  ["<code>@Getter @Setter</code>", "Gremio", "En lugar de <code>@Data</code>. Con <code>@Data</code> en los dos lados, <code>toString</code> se llama de un lado a otro sin fin (<code>StackOverflowError</code>)."]
])}

<h2>Probar desde los dos lados</h2>
${D.pasos([
  "Crea el gremio:<br>" + D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: post("/api/gremio", '{"nombre": "Gremio del Fénix"}') }),
  "Crea los magos con su gremio. Se asigna desde el mago, porque es el dueño:<br>" + D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: post("/api/mago", '{"nombre": "Merlín", "fuerza": 250, "gremio": {"id": 1}}') + "\n\n" + post("/api/mago", '{"nombre": "Morgana", "fuerza": 180, "gremio": {"id": 1}}') }),
  "Desde el mago:<br>" + D.codigo({ lenguaje: "json", titulo: "GET /api/mago/1", completo: J_MAGO_GREMIO }),
  "Desde el gremio:<br>" + D.codigo({ lenguaje: "json", titulo: "GET /api/gremio/1", completo: J_GREMIO_MAGOS })
])}
${D.nota("cuidado", "La relación se guarda solo desde Mago", `<p>Agregar un mago a la lista del gremio y guardar el gremio <strong>no</strong> cambia nada en la base, porque ese lado tiene <code>mappedBy</code>. Para cambiar el gremio de un mago, edita el mago.</p>`)}

<h2>¿Cuál de las tres formas usar?</h2>
${D.tabla(["Forma", "<code>mago.getGremio()</code>", "<code>gremio.getMagos()</code>", "Dificultad"], [
  ["<a href=\"#rel-muchos-a-uno\">Muchos a uno</a>", "Sí", "No", "Baja"],
  ["<a href=\"#rel-uno-a-muchos\">Uno a muchos</a>", "No", "Sí", "Baja"],
  ["Las dos partes", "Sí", "Sí", "Media"]
])}
<p>Empieza por <strong>muchos a uno</strong>. Usa las dos partes solo cuando de verdad necesites ver los magos desde el gremio.</p>

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "¿Qué indica <code>mappedBy = \"gremio\"</code>?", r: "<p>Que la FK la maneja el atributo <code>gremio</code> de la clase Mago. Gremio solo refleja la relación.</p>" },
  { p: "<code>GET /api/gremio/1</code> devuelve un error de recursión infinita. ¿Qué falta?", r: "<p><code>@JsonIgnoreProperties</code> en los dos lados, para que Jackson no repita el gremio dentro de cada mago ni los magos dentro del gremio.</p>" }
])}
`
  });

  /* =====================================================================
     PÁGINA 5: MUCHOS A MUCHOS
     ===================================================================== */
  Docs.registrar("rel-muchos-a-muchos", {
    titulo: "Muchos a muchos: Mago ↔ Hechizo",
    resumen: "Un mago conoce muchos hechizos y un hechizo lo conocen muchos magos. Se necesita una tabla intermedia, que JPA crea con @ManyToMany.",
    capa: "model",
    capaTextos: { modelo: "Mago y Hechizo" },
    render: () => `
<h2>La idea</h2>
<p>Aquí ninguna de las dos tablas puede guardar la FK: un mago tendría que guardar varios hechizos y un hechizo, varios magos. La solución es una <strong>tabla intermedia</strong> que guarda cada pareja:</p>
<div class="dos-tablas">
  <div><p class="tabla-titulo">Tabla <code>mago</code></p>${D.tabla(["id", "nombre"], [["1", "Merlín"], ["2", "Morgana"]])}</div>
  <div><p class="tabla-titulo">Tabla <code>hechizo</code></p>${D.tabla(["id", "nombre"], [["1", "Bola de fuego"], ["2", "Escudo"]])}</div>
</div>
<p class="tabla-titulo">Tabla intermedia <code>mago_hechizo</code></p>
${D.tabla(["mago_id", "hechizo_id", "Se lee"], [
  ["1", "1", "Merlín conoce Bola de fuego"],
  ["1", "2", "Merlín conoce Escudo"],
  ["2", "1", "Morgana conoce Bola de fuego"]
])}

<h2>Paso 1: crear la entidad Hechizo</h2>
${D.codigo({ archivo: "model/Hechizo.java", completo: HECHIZO })}
<p>Crea también sus capas (<code>HechizoRepository</code>, <code>HechizoService</code>, <code>HechizoController</code> en <code>/api/hechizo</code>) copiando las de Gremio y cambiando el nombre.</p>

<h2>Paso 2: agregar los hechizos a Mago</h2>
${D.codigo({ archivo: "model/Mago.java", completo: MAGO_NN, prueba: MAGO_NN_P })}
${D.tabla(["Línea", "Qué significa"], [
  ["<code>@ManyToMany</code>", "Muchos magos ↔ muchos hechizos."],
  ["<code>@JoinTable(name = \"mago_hechizo\")</code>", "Nombre de la tabla intermedia."],
  ["<code>joinColumns = @JoinColumn(name = \"mago_id\")</code>", "Columna que apunta a <strong>esta</strong> clase (Mago)."],
  ["<code>inverseJoinColumns = @JoinColumn(name = \"hechizo_id\")</code>", "Columna que apunta a la <strong>otra</strong> clase (Hechizo)."],
  ["<code>private List&lt;Hechizo&gt; hechizos;</code>", "Como son muchos, una lista."]
])}
${D.nota("consejo", "@JoinTable es opcional", `<p>Sin <code>@JoinTable</code>, JPA crea la tabla con nombres automáticos (<code>mago_hechizos</code>, con <code>mago_id</code> y <code>hechizos_id</code>). Escribirla deja los nombres claros.</p>`)}

<h2>Paso 3: actualizar editar en MagoService</h2>
<p>Agrega esta línea dentro del <code>map</code> del método <code>editar</code>, junto a las demás:</p>
${D.codigo({ archivo: "service/MagoService.java", completo: EDITAR_HECHIZOS })}

<h2>Paso 4: probar</h2>
${D.pasos([
  "Crea dos hechizos:<br>" + D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: post("/api/hechizo", '{"nombre": "Bola de fuego"}') + "\n\n" + post("/api/hechizo", '{"nombre": "Escudo"}') }),
  "Crea un mago con la lista de ids de sus hechizos:<br>" + D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: post("/api/mago", '{"nombre": "Merlín", "fuerza": 250, "hechizos": [{"id": 1}, {"id": 2}]}') }),
  "Consulta el mago:<br>" + D.codigo({ lenguaje: "json", titulo: "GET /api/mago/1", completo: J_MAGO_HECHIZOS }),
  "Para quitarle un hechizo, edita el mago enviando la lista <strong>completa</strong> que debe quedar:<br>" + D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: put("/api/mago/1", '{"nombre": "Merlín", "fuerza": 250, "hechizos": [{"id": 1}]}') })
])}
${D.nota("info", "Mira la tabla intermedia", `<p>En el gestor de base de datos ejecuta <code>SELECT * FROM mago_hechizo;</code> después de cada paso. Verás aparecer y desaparecer las parejas.</p>`)}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "¿Por qué Mago y Hechizo necesitan una tabla intermedia?", r: "<p>Porque un mago tiene varios hechizos y un hechizo tiene varios magos. Ninguna tabla puede guardarlo en una sola columna; la tabla <code>mago_hechizo</code> guarda cada pareja.</p>" },
  { p: "¿Qué JSON envías para crear a Morgana con el hechizo 2?", r: "<p><code>{\"nombre\": \"Morgana\", \"fuerza\": 180, \"hechizos\": [{\"id\": 2}]}</code></p>" }
])}
`
  });

  /* =====================================================================
     PÁGINA 6: CONSULTAS
     ===================================================================== */
  Docs.registrar("rel-consultas", {
    titulo: "Consultas con relaciones",
    resumen: "Buscar magos por los datos de su gremio o de sus hechizos, solo con el nombre del método en el repositorio.",
    capa: "repository",
    capaTextos: { modelo: "Mago" },
    render: () => `
<h2>La idea</h2>
<p>Spring Data arma la consulta a partir del <strong>nombre del método</strong>. Para atravesar una relación se escribe el atributo de la relación y luego el atributo de la otra clase:</p>
${D.tabla(["Método", "Se arma como", "Busca"], [
  ["<code>findByGremioId</code>", "<code>gremio</code> + <code>Id</code>", "Magos del gremio con ese id"],
  ["<code>findByGremioNombre</code>", "<code>gremio</code> + <code>Nombre</code>", "Magos del gremio con ese nombre"],
  ["<code>findByHechizosNombre</code>", "<code>hechizos</code> + <code>Nombre</code>", "Magos que conocen ese hechizo"]
])}

<h2>Paso 1: el repositorio</h2>
${D.codigo({ archivo: "repository/MagoRepository.java", completo: REPO_CONSULTAS, prueba: REPO_CONSULTAS_P })}

<h2>Paso 2: servicio y controlador</h2>
${D.pestanas([
  { titulo: "Servicio", html: D.codigo({ archivo: "service/MagoService.java", completo: SERV_CONSULTA }) },
  { titulo: "Controlador", html: D.codigo({ archivo: "controller/MagoController.java", completo: CTRL_CONSULTA }) }
])}

<h2>Paso 3: probar</h2>
${D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: `curl ${URL()}/api/mago/gremio/1\n# Lista de magos del gremio 1` })}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "¿Qué método del repositorio devuelve los magos que conocen un hechizo por su nombre?", r: "<p><code>List&lt;Mago&gt; findByHechizosNombre(String nombre);</code></p>" },
  { p: "¿Hace falta escribir SQL para <code>findByGremioNombre</code>?", r: "<p>No. Spring Data arma la consulta (con el <code>JOIN</code> a la tabla <code>gremio</code>) a partir del nombre del método.</p>" }
])}
`
  });
})();
