/* =========================================================================
   RELACIONES ENTRE ENTIDADES
   Ejemplo continuo sobre el proyecto app3: Mago, Gremio, Hechizo y Varita.
   ========================================================================= */
(function () {
  const URL = () => (window.CONFIG && CONFIG.urlBase) || "http://localhost:9090";

  /* ---------------- Muchos a uno: Mago -> Gremio ---------------- */
  const GREMIO = `
package com.jr.app3.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

@Data
@Entity
public class Gremio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
}`;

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

    @ManyToOne                        // muchos magos -> un gremio
    @JoinColumn(name = "gremio_id")   // columna FK en la tabla mago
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

    // TODO: relación "muchos magos pertenecen a un gremio"
    //       con la columna FK gremio_id
    private Gremio gremio;
}`;

  const EDITAR = `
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

  /* ---------------- Uno a muchos (unidireccional) ---------------- */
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

    @OneToMany                        // un gremio -> muchos magos
    @JoinColumn(name = "gremio_id")   // la FK sigue en la tabla mago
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

  /* ---------------- Bidireccional ---------------- */
  const GREMIO_BI = `
package com.jr.app3.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter                                   // aquí NO usamos @Data
@Entity
public class Gremio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;

    @OneToMany(mappedBy = "gremio")       // "gremio" = atributo de la clase Mago
    @JsonIgnoreProperties("gremio")       // en cada mago de la lista, no repetir el gremio
    private List<Mago> magos;
}`;
  const GREMIO_BI_P = `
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

    // TODO: lista de magos del gremio.
    //       La FK ya la maneja Mago: indica a qué atributo de Mago corresponde.
    //       Evita que el JSON entre en un ciclo infinito.
    private List<Mago> magos;
}`;
  const MAGO_BI = `
    @ManyToOne
    @JoinColumn(name = "gremio_id")
    @JsonIgnoreProperties("magos")        // al mostrar el gremio del mago, sin su lista
    private Gremio gremio;`;

  /* ---------------- Muchos a muchos: Mago <-> Hechizo ---------------- */
  const HECHIZO = `
package com.jr.app3.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

@Data
@Entity
public class Hechizo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;
    private int mana;
}`;
  const MAGO_NN = `
    @ManyToMany                                         // muchos magos <-> muchos hechizos
    @JoinTable(
        name = "mago_hechizo",                          // tabla intermedia
        joinColumns = @JoinColumn(name = "mago_id"),    // FK hacia esta clase (Mago)
        inverseJoinColumns = @JoinColumn(name = "hechizo_id")  // FK hacia la otra (Hechizo)
    )
    private List<Hechizo> hechizos;`;
  const MAGO_NN_P = `
    // TODO: relación muchos a muchos con Hechizo
    //       tabla intermedia: mago_hechizo (mago_id, hechizo_id)
    private List<Hechizo> hechizos;`;

  /* ---------------- Uno a uno: Mago -> Varita ---------------- */
  const VARITA = `
@Data
@Entity
public class Varita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String madera;
    private String nucleo;
}`;
  const MAGO_11 = `
    @OneToOne                          // un mago -> una varita
    @JoinColumn(name = "varita_id")    // FK en la tabla mago (única)
    private Varita varita;`;

  /* ---------------- Consultas con datos relacionados ---------------- */
  const REPO_CONSULTAS = `
package com.jr.app3.repository;

import com.jr.app3.model.Mago;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MagoRepository extends JpaRepository<Mago, Integer> {

    // SELECT * FROM mago WHERE gremio_id = ?
    List<Mago> findByGremioId(int gremioId);

    // SELECT m.* FROM mago m JOIN gremio g ON m.gremio_id = g.id WHERE g.nombre = ?
    List<Mago> findByGremioNombre(String nombre);

    // SELECT m.* FROM mago m JOIN mago_hechizo mh ... JOIN hechizo h ... WHERE h.nombre = ?
    List<Mago> findByHechizosNombre(String nombre);
}`;
  const REPO_CONSULTAS_P = `
package com.jr.app3.repository;

import com.jr.app3.model.Mago;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MagoRepository extends JpaRepository<Mago, Integer> {

    // TODO: magos de un gremio, buscando por el id del gremio

    // TODO: magos de un gremio, buscando por el nombre del gremio

    // TODO: magos que conocen un hechizo, buscando por el nombre del hechizo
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


  /* ---------------- Variantes completas para comparar ---------------- */
  const GREMIO_1N_P = `
@Data
@Entity
public class Gremio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String nombre;

    // TODO: "un gremio tiene muchos magos", con la FK gremio_id en la tabla mago
    private List<Mago> magos;
}`;
  const MAGO_BI_FULL = `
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
    @JoinColumn(name = "gremio_id")       // aquí vive la FK: Mago es el dueño
    @JsonIgnoreProperties("magos")        // al mostrar el gremio del mago, sin su lista
    private Gremio gremio;
}`;
  const MAGO_BI_FULL_P = `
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

    // TODO: muchos magos -> un gremio, con la FK gremio_id
    //       y sin mostrar la lista de magos del gremio en el JSON
    private Gremio gremio;
}`;
  const JSON_MAGO_CON_GREMIO = `
{
  "id": 1,
  "nombre": "Merlín",
  "fuerza": 250.0,
  "gremio": { "id": 1, "nombre": "Gremio del Fénix" }
}`;
  const JSON_MAGO_SOLO = `
{
  "id": 1,
  "nombre": "Merlín",
  "fuerza": 250.0
}`;
  const JSON_GREMIO_SOLO = `
{
  "id": 1,
  "nombre": "Gremio del Fénix"
}`;
  const JSON_GREMIO_CON_MAGOS = `
{
  "id": 1,
  "nombre": "Gremio del Fénix",
  "magos": [
    { "id": 1, "nombre": "Merlín",  "fuerza": 250.0 },
    { "id": 2, "nombre": "Morgana", "fuerza": 180.0 }
  ]
}`;

  // Muestra las dos clases de la relación, una debajo de otra y con su rótulo.
  const lados = (t1, h1, t2, h2) =>
    `<div class="lados"><p class="lado-titulo"><strong>${t1}</strong></p>${h1}<p class="lado-titulo"><strong>${t2}</strong></p>${h2}</div>`;

  const curlJson = (metodo, ruta, json) =>
    `curl -i -X ${metodo} ${URL()}${ruta} \\\n  -H "Content-Type: application/json" \\\n  -d '${json}'`;

  Docs.registrar("relaciones", {
    titulo: "Relaciones entre entidades",
    resumen: "Cómo se conectan las tablas con llaves foráneas y cómo se expresa eso en JPA: muchos a uno, uno a muchos, muchos a muchos y uno a uno. Todo sobre el proyecto de Magos, agregando Gremio, Hechizo y Varita.",
    capa: "model",
    capaTextos: { modelo: "Mago, Gremio, Hechizo" },
    render: () => `
<h2>¿Por qué relacionar entidades?</h2>
<p>Imagina que cada mago pertenece a un gremio. La forma ingenua es guardar el nombre del gremio como texto dentro de cada mago:</p>
${D.tabla(["id", "nombre", "fuerza", "gremio"], [
  ["1", "Merlín", "250", "Gremio del Fénix"],
  ["2", "Morgana", "180", "Gremio del Fenix"],
  ["3", "Gandalf", "300", "Gremio del Fénix"]
])}
<p>Problemas: el nombre se repite, ya hay un error de escritura (<em>Fenix</em> sin tilde) y si el gremio cambia de nombre hay que actualizar todas las filas. La solución es una <strong>tabla aparte</strong> para los gremios y una <strong>llave foránea (FK)</strong> en la tabla de magos que apunte a ella:</p>
<figure class="diagrama">
  <svg viewBox="0 0 720 250" role="img" aria-labelledby="dgr1-t">
    <title id="dgr1-t">La tabla mago tiene la columna gremio_id que apunta a la tabla gremio. La tabla intermedia mago_hechizo une la tabla mago con la tabla hechizo.</title>
    <defs><marker id="ptr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="dg-punta"/></marker></defs>
    <rect x="10" y="30" width="150" height="100" rx="10" class="dg-caja--turquesa"/>
    <text x="85" y="56" text-anchor="middle" class="dg-texto dg-texto--claro">gremio</text>
    <text x="85" y="84" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12.5px">id (PK)</text>
    <text x="85" y="104" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12.5px">nombre</text>
    <rect x="230" y="30" width="170" height="140" rx="10" class="dg-caja--marino"/>
    <text x="315" y="56" text-anchor="middle" class="dg-texto dg-texto--claro">mago</text>
    <text x="315" y="84" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12.5px">id (PK)</text>
    <text x="315" y="104" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12.5px">nombre, fuerza</text>
    <text x="315" y="130" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-size:12.5px">gremio_id (FK)</text>
    <rect x="460" y="150" width="150" height="90" rx="10" class="dg-caja"/>
    <text x="535" y="176" text-anchor="middle" class="dg-texto">mago_hechizo</text>
    <text x="535" y="202" text-anchor="middle" class="dg-sub">mago_id (FK)</text>
    <text x="535" y="222" text-anchor="middle" class="dg-sub">hechizo_id (FK)</text>
    <rect x="560" y="30" width="150" height="100" rx="10" class="dg-caja--turquesa"/>
    <text x="635" y="56" text-anchor="middle" class="dg-texto dg-texto--claro">hechizo</text>
    <text x="635" y="84" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12.5px">id (PK)</text>
    <text x="635" y="104" text-anchor="middle" class="dg-texto dg-texto--claro" style="font-weight:400;font-size:12.5px">nombre, mana</text>
    <path d="M228 126H164" class="dg-flecha" marker-end="url(#ptr1)"/>
    <text x="196" y="150" text-anchor="middle" class="dg-etq">N : 1</text>
    <path d="M402 150L456 186" class="dg-flecha" marker-start="url(#ptr1)"/>
    <path d="M612 186L635 134" class="dg-flecha" marker-end="url(#ptr1)"/>
    <text x="468" y="128" text-anchor="middle" class="dg-etq">N : N</text>
  </svg>
  <figcaption>La FK siempre vive en la tabla del lado “muchos”. En una relación muchos a muchos hace falta una tabla intermedia con dos FK.</figcaption>
</figure>

<h3>Los cuatro tipos de relación</h3>
${D.tabla(["Relación", "Ejemplo", "Se lee", "Anotación", "Dónde queda la FK"], [
  ["Muchos a uno (N:1)", "Mago → Gremio", "Muchos magos pertenecen a un gremio", "<code>@ManyToOne</code>", "Columna <code>gremio_id</code> en <code>mago</code>"],
  ["Uno a muchos (1:N)", "Gremio → Magos", "Un gremio tiene muchos magos", "<code>@OneToMany</code>", "La misma: <code>gremio_id</code> en <code>mago</code>"],
  ["Muchos a muchos (N:N)", "Mago ↔ Hechizo", "Un mago conoce muchos hechizos y un hechizo lo conocen muchos magos", "<code>@ManyToMany</code>", "Tabla intermedia <code>mago_hechizo</code>"],
  ["Uno a uno (1:1)", "Mago → Varita", "Cada mago tiene una sola varita", "<code>@OneToOne</code>", "Columna <code>varita_id</code> en <code>mago</code>"]
])}
${D.nota("consejo", "Truco para elegir la anotación", `<p>Léela desde la clase donde la escribes: en <code>Mago</code>, el atributo <code>gremio</code> es “<strong>muchos</strong> (magos) <strong>a uno</strong> (gremio)” → <code>@ManyToOne</code>. La primera palabra es la clase actual; la segunda, el atributo.</p>`)}

<h2>Uno a muchos y muchos a uno: las dos partes</h2>
<p>Muchos a uno y uno a muchos son <strong>la misma relación vista desde cada lado</strong>:</p>
${D.tabla(["Mirada desde…", "Se lee", "Anotación", "Atributo"], [
  ["Mago (lado “muchos”)", "Muchos magos pertenecen a <strong>un</strong> gremio", "<code>@ManyToOne</code>", "<code>Gremio gremio</code>"],
  ["Gremio (lado “uno”)", "Un gremio tiene <strong>muchos</strong> magos", "<code>@OneToMany</code>", "<code>List&lt;Mago&gt; magos</code>"]
])}
<p>En la base de datos <strong>siempre</strong> quedan las mismas tablas: la FK <code>gremio_id</code> va en <code>mago</code>, el lado “muchos”.</p>
${D.codigo({ lenguaje: "sql", titulo: "SQL generado (igual en las tres formas)", completo: `
create table gremio (id integer not null auto_increment, nombre varchar(255), primary key (id));
create table mago (id integer not null auto_increment, fuerza float(53) not null,
                   nombre varchar(255), gremio_id integer, primary key (id));
alter table mago add constraint FK... foreign key (gremio_id) references gremio (id);` })}
<p>Lo que cambia en Java es <strong>desde qué clase se puede navegar</strong>. Hay tres formas de escribirla. En cada una se muestran las dos clases y lo que devuelve la API desde cada lado.</p>

<h3>Forma 1: muchos a uno (solo en Mago)</h3>
<p>Es la más común y la más sencilla. El mago conoce su gremio; el gremio no sabe nada de sus magos.</p>
${lados("Gremio.java (lado uno)", D.codigo({ archivo: "model/Gremio.java", completo: GREMIO }),
        "Mago.java (lado muchos)", D.codigo({ archivo: "model/Mago.java", completo: MAGO_N1, prueba: MAGO_N1_P }))}
${D.pestanas([
  { titulo: "GET /api/mago/1", html: D.codigo({ lenguaje: "json", titulo: "Respuesta", completo: JSON_MAGO_CON_GREMIO }) },
  { titulo: "GET /api/gremio/1", html: D.codigo({ lenguaje: "json", titulo: "Respuesta", completo: JSON_GREMIO_SOLO }) }
])}
${D.tabla(["Anotación", "Qué indica"], [
  ["<code>@ManyToOne</code>", "Muchos objetos de esta clase (Mago) apuntan a un objeto de la otra (Gremio)."],
  ["<code>@JoinColumn(name = \"gremio_id\")</code>", "Nombre de la columna FK. Es opcional: sin ella, JPA usa igualmente <code>gremio_id</code> (atributo + <code>_id</code>)."]
])}

<h3>Forma 2: uno a muchos (solo en Gremio)</h3>
<p>La relación se declara al revés: el gremio tiene la lista de sus magos y el mago no tiene atributo <code>gremio</code>.</p>
${lados("Gremio.java (lado uno)", D.codigo({ archivo: "model/Gremio.java", completo: GREMIO_1N, prueba: GREMIO_1N_P }),
        "Mago.java (lado muchos)", D.codigo({ archivo: "model/Mago.java", completo: MAGO_SOLO }))}
${D.pestanas([
  { titulo: "GET /api/mago/1", html: D.codigo({ lenguaje: "json", titulo: "Respuesta", completo: JSON_MAGO_SOLO }) },
  { titulo: "GET /api/gremio/1", html: D.codigo({ lenguaje: "json", titulo: "Respuesta", completo: JSON_GREMIO_CON_MAGOS }) }
])}
${D.nota("cuidado", "No olvides @JoinColumn en @OneToMany", `<p>Si escribes <code>@OneToMany</code> sin <code>@JoinColumn</code>, JPA no pone la FK en <code>mago</code>: crea una <strong>tabla intermedia</strong> <code>gremio_magos</code>, como si fuera muchos a muchos. Casi nunca es lo que se quiere.</p>`)}
${D.nota("info", "¿Cómo se asigna un mago al gremio en esta forma?", `<p>Desde el gremio, porque es el único lado que conoce la relación: <code>PUT /api/gremio/1</code> con <code>{"nombre": "Gremio del Fénix", "magos": [{"id": 1}, {"id": 2}]}</code>. Al guardar el gremio, Hibernate actualiza <code>gremio_id</code> en esos magos.</p>`)}

<h3>Forma 3: las dos partes (bidireccional)</h3>
<p>Se declaran los dos lados para navegar en ambos sentidos: <code>mago.getGremio()</code> y <code>gremio.getMagos()</code>. Uno de ellos es el <strong>dueño</strong> de la relación: el que tiene la FK, es decir, <code>Mago</code>. El otro solo la “refleja” con <code>mappedBy</code>.</p>
${lados("Gremio.java (lado uno)", D.codigo({ archivo: "model/Gremio.java", completo: GREMIO_BI, prueba: GREMIO_BI_P }),
        "Mago.java (lado muchos, dueño)", D.codigo({ archivo: "model/Mago.java", completo: MAGO_BI_FULL, prueba: MAGO_BI_FULL_P }))}
${D.pestanas([
  { titulo: "GET /api/mago/1", html: D.codigo({ lenguaje: "json", titulo: "Respuesta", completo: JSON_MAGO_CON_GREMIO }) },
  { titulo: "GET /api/gremio/1", html: D.codigo({ lenguaje: "json", titulo: "Respuesta", completo: JSON_GREMIO_CON_MAGOS }) }
])}
${D.tabla(["Pieza", "Para qué"], [
  ["<code>mappedBy = \"gremio\"</code>", "Dice que la FK la maneja el atributo <code>gremio</code> de <code>Mago</code>. Sin esto, JPA crearía una segunda relación (y una tabla intermedia)."],
  ["<code>@JsonIgnoreProperties</code> en los dos lados", "Corta el ciclo al convertir a JSON: el mago muestra su gremio sin la lista, y el gremio muestra sus magos sin repetir el gremio."],
  ["<code>@Getter @Setter</code> en Gremio", "<code>@Data</code> genera <code>toString</code> y <code>hashCode</code> que recorren la lista; con los dos lados relacionados se llaman entre sí sin fin."]
])}
${D.nota("cuidado", "Dos errores típicos de la forma bidireccional", `<p><strong>JSON infinito</strong> (<code>Infinite recursion (StackOverflowError)</code> o un JSON gigante que se repite): falta <code>@JsonIgnoreProperties</code>.<br><strong>StackOverflowError</strong> al imprimir o depurar: <code>@Data</code> en los dos lados. Cambia el lado de la lista a <code>@Getter @Setter</code>.</p>`)}
${D.nota("info", "¿Quién guarda la relación?", `<p>Solo el dueño (Mago). Para asignar un mago a un gremio se envía el mago con <code>"gremio": {"id": 1}</code>. Agregar el mago a la lista del gremio y guardar el gremio <strong>no</strong> cambia la FK, porque ese lado tiene <code>mappedBy</code>.</p>`)}

<h3>Comparación de las tres formas</h3>
${D.tabla(["", "Forma 1: <code>@ManyToOne</code>", "Forma 2: <code>@OneToMany</code>", "Forma 3: bidireccional"], [
  ["Anotación en Mago", "<code>@ManyToOne</code>", "Ninguna", "<code>@ManyToOne</code>"],
  ["Anotación en Gremio", "Ninguna", "<code>@OneToMany</code> + <code>@JoinColumn</code>", "<code>@OneToMany(mappedBy = \"gremio\")</code>"],
  ["<code>mago.getGremio()</code>", "Sí", "No", "Sí"],
  ["<code>gremio.getMagos()</code>", "No", "Sí", "Sí"],
  ["Se asigna el gremio desde…", "El mago", "El gremio", "El mago (dueño)"],
  ["Tablas en la BD", "Iguales", "Iguales", "Iguales"]
])}
${D.nota("consejo", "¿Cuál usar?", `<p>Empieza por la <strong>forma 1</strong>: es la que menos problemas da. Pasa a la <strong>forma 3</strong> solo cuando de verdad necesites ver los magos desde el gremio.</p>`)}

<h2>Taller: Mago y Gremio paso a paso</h2>
<p>Usaremos la <strong>forma 3</strong> para poder consultar desde los dos lados.</p>

<h3>Paso 1: las entidades</h3>
<p>Crea <code>Gremio</code> y agrega el atributo <code>gremio</code> a <code>Mago</code>, como en la forma 3.</p>

<h3>Paso 2: el CRUD de Gremio</h3>
<p>Gremio necesita sus tres capas, igual que Mago: <code>GremioRepository</code>, <code>GremioService</code> y <code>GremioController</code> en <code>/api/gremio</code>. Copia las del <a href="#mago-completo">ejercicio de Magos</a> y cambia <code>Mago</code> por <code>Gremio</code>.</p>

<h3>Paso 3: no olvidar el gremio al editar el mago</h3>
<p>El método <code>editar</code> del servicio copia campo por campo. Si no agregas el gremio, un <code>PUT</code> nunca lo cambiará:</p>
${D.codigo({ archivo: "service/MagoService.java", completo: EDITAR })}

<h3>Paso 4: probar desde los dos lados</h3>
<p>Primero se crea el gremio y después los magos, indicando <strong>solo el id</strong> del gremio al que pertenecen:</p>
${D.pestanas([
  { titulo: "1. Crear gremio", html: D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: curlJson("POST", "/api/gremio", '{"nombre": "Gremio del Fénix"}') + "\n# 201 con id 1" }) },
  { titulo: "2. Crear magos", html: D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: curlJson("POST", "/api/mago", '{"nombre": "Merlín", "fuerza": 250, "gremio": {"id": 1}}') + "\n\n" + curlJson("POST", "/api/mago", '{"nombre": "Morgana", "fuerza": 180, "gremio": {"id": 1}}') + "\n# 201 cada uno" }) },
  { titulo: "3. Desde el mago", html: D.codigo({ lenguaje: "json", titulo: "Respuesta de GET /api/mago/1", completo: JSON_MAGO_CON_GREMIO }) },
  { titulo: "4. Desde el gremio", html: D.codigo({ lenguaje: "json", titulo: "Respuesta de GET /api/gremio/1", completo: JSON_GREMIO_CON_MAGOS }) }
])}
${D.nota("info", "¿Por qué el POST devuelve el gremio con nombre null?", `<p>En la respuesta del <code>POST</code> el gremio aparece como <code>{"id": 1, "nombre": null}</code>: es el mismo objeto que enviaste, que solo traía el id. En la base quedó bien guardado (<code>gremio_id = 1</code>), y un <code>GET</code> posterior lo muestra completo.</p>`)}
${D.nota("cuidado", "El gremio debe existir", `<p>Si envías <code>"gremio": {"id": 99}</code> y ese gremio no existe, la base rechaza el <code>INSERT</code> por la llave foránea y la API responde con error 500. Más adelante, en el tema de manejo de errores, devolveremos un mensaje claro.</p>`)}

<h2>Relación muchos a muchos: Mago ↔ Hechizo</h2>
<p>Un mago conoce varios hechizos y un mismo hechizo lo conocen varios magos. Aquí ninguna de las dos tablas puede guardar la FK, así que JPA crea una <strong>tabla intermedia</strong>.</p>
${D.pestanas([
  { titulo: "Hechizo.java", html: D.codigo({ archivo: "model/Hechizo.java", completo: HECHIZO }) },
  { titulo: "Mago.java (atributo hechizos)", html: D.codigo({ archivo: "model/Mago.java", completo: MAGO_NN, prueba: MAGO_NN_P }) }
])}
<p>Tabla que se genera:</p>
${D.tabla(["mago_id", "hechizo_id"], [["1", "1"], ["1", "2"], ["2", "1"]])}
<p>Se lee: Merlín (1) conoce los hechizos 1 y 2; Morgana (2) conoce el hechizo 1. Para asignar hechizos al crear un mago, se envían sus ids en una lista:</p>
${D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: curlJson("POST", "/api/mago", '{"nombre": "Merlín", "fuerza": 250, "gremio": {"id": 1}, "hechizos": [{"id": 1}, {"id": 2}]}') })}
${D.nota("consejo", "@JoinTable es opcional", `<p>Sin <code>@JoinTable</code>, JPA crea la tabla con nombres automáticos (<code>mago_hechizos</code>, con columnas <code>mago_id</code> y <code>hechizos_id</code>). Escribirla deja los nombres claros y es más fácil de leer en el gestor.</p>`)}

<h2>Relación uno a uno: Mago → Varita</h2>
<p>Cada mago tiene una sola varita y cada varita pertenece a un solo mago. Se escribe igual que muchos a uno, cambiando la anotación:</p>
${D.pestanas([
  { titulo: "Varita.java", html: D.codigo({ archivo: "model/Varita.java", completo: VARITA }) },
  { titulo: "Mago.java (atributo varita)", html: D.codigo({ archivo: "model/Mago.java", completo: MAGO_11 }) }
])}
<p>La diferencia con <code>@ManyToOne</code> es que la columna <code>varita_id</code> se crea como <strong>única</strong>: dos magos no pueden tener la misma varita.</p>

<h2>Consultas con datos relacionados</h2>
<p>Spring Data permite consultar atravesando las relaciones con solo nombrar el método: <code>findBy</code> + atributo de relación + atributo de la otra clase. Hibernate escribe el <code>JOIN</code> por ti.</p>
${D.codigo({ archivo: "repository/MagoRepository.java", completo: REPO_CONSULTAS, prueba: REPO_CONSULTAS_P })}
${D.tabla(["Método", "Se arma como", "Ejemplo de uso"], [
  ["<code>findByGremioId</code>", "<code>gremio</code> + <code>.id</code>", "Magos del gremio 1"],
  ["<code>findByGremioNombre</code>", "<code>gremio</code> + <code>.nombre</code>", "Magos del “Gremio del Fénix”"],
  ["<code>findByHechizosNombre</code>", "<code>hechizos</code> + <code>.nombre</code>", "Magos que conocen “Bola de fuego”"]
])}
<p>Y se expone como cualquier otra ruta:</p>
${D.pestanas([
  { titulo: "Servicio", html: D.codigo({ archivo: "service/MagoService.java", completo: SERV_CONSULTA }) },
  { titulo: "Controlador", html: D.codigo({ archivo: "controller/MagoController.java", completo: CTRL_CONSULTA }) },
  { titulo: "Petición", html: D.codigo({ lenguaje: "bash", titulo: "Terminal (curl)", completo: `curl -i ${URL()}/api/mago/gremio/1\n# 200 con la lista de magos del gremio 1` }) }
])}

<h2>Resumen</h2>
${D.tabla(["Quiero…", "En la clase…", "Escribo…"], [
  ["Que cada mago tenga un gremio", "Mago", "<code>@ManyToOne</code> + <code>@JoinColumn</code> → <code>Gremio gremio</code>"],
  ["Ver los magos desde el gremio", "Gremio", "<code>@OneToMany(mappedBy = \"gremio\")</code> → <code>List&lt;Mago&gt; magos</code>"],
  ["Que un mago tenga varios hechizos compartidos", "Mago", "<code>@ManyToMany</code> + <code>@JoinTable</code> → <code>List&lt;Hechizo&gt; hechizos</code>"],
  ["Que cada mago tenga una varita propia", "Mago", "<code>@OneToOne</code> + <code>@JoinColumn</code> → <code>Varita varita</code>"]
])}

<h2>Autoevaluación</h2>
${D.autoevaluacion([
  { p: "En una relación entre Mago y Gremio, ¿en qué tabla queda la llave foránea y por qué?", r: "<p>En <code>mago</code>, porque es el lado “muchos”: cada fila de mago guarda a qué gremio pertenece. Un gremio no podría guardar en una sola columna a todos sus magos.</p>" },
  { p: "Escribes <code>@OneToMany</code> en Gremio sin <code>@JoinColumn</code>. ¿Qué tabla aparece en la base?", r: "<p>Una tabla intermedia <code>gremio_magos</code> (<code>gremio_id</code>, <code>magos_id</code>), en lugar de la columna <code>gremio_id</code> en <code>mago</code>.</p>" },
  { p: "¿Qué JSON envías para crear un mago que pertenece al gremio 2?", r: "<p><code>{\"nombre\": \"Morgana\", \"fuerza\": 180, \"gremio\": {\"id\": 2}}</code>. Basta con el id del gremio.</p>" },
  { p: "Haces la relación bidireccional y <code>GET /api/gremio</code> devuelve un error de recursión infinita. ¿Qué falta?", r: "<p><code>@JsonIgnoreProperties</code> para cortar el ciclo: en la lista de magos del gremio, ignorar el atributo <code>gremio</code> (y en el gremio de cada mago, ignorar <code>magos</code>).</p>" },
  { p: "¿Por qué Mago y Hechizo necesitan una tabla intermedia?", r: "<p>Porque es muchos a muchos: un mago tiene varios hechizos y un hechizo tiene varios magos. Ninguna de las dos tablas puede guardar una sola FK; la tabla <code>mago_hechizo</code> guarda cada par.</p>" },
  { p: "¿Qué método de repositorio devuelve los magos que conocen un hechizo por su nombre?", r: "<p><code>List&lt;Mago&gt; findByHechizosNombre(String nombre);</code></p>" }
])}
`
  });
})();
