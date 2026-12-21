// Página de inscritos FUTKIDS.
// Pide al back (/api/persons) las inscripciones guardadas y las muestra en la tabla.
const URL_API = "/api/persons";

document.addEventListener("DOMContentLoaded", function () {
  const cuerpo = document.getElementById("cuerpo-tabla");
  const estado = document.getElementById("estado");
  const buscar = document.getElementById("buscar");
  const botonActualizar = document.getElementById("actualizar");
  let registros = [];

  const formatoFecha = new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota", day: "numeric", month: "short", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true
  });

  // Evita que un texto guardado se interprete como HTML.
  function seguro(texto) {
    const div = document.createElement("div");
    div.textContent = texto == null ? "" : String(texto);
    return div.innerHTML;
  }

  function mostrarResumen(lista) {
    const total = lista.length;
    const equipos = new Set(lista.map(p => (p.equipo || "").trim().toLowerCase()).filter(Boolean)).size;
    const promedio = total ? (lista.reduce((suma, p) => suma + Number(p.edad || 0), 0) / total) : 0;
    const masculino = lista.filter(p => p.sexo === "Masculino").length;
    const femenino = lista.filter(p => p.sexo === "Femenino").length;

    document.getElementById("total").textContent = total;
    document.getElementById("equipos").textContent = equipos;
    document.getElementById("edad-promedio").textContent = total ? promedio.toFixed(1) : "–";
    document.getElementById("sexos").textContent = masculino + " / " + femenino;
  }

  function mostrarTabla(lista) {
    cuerpo.innerHTML = lista.map(function (p) {
      const claseSexo = p.sexo === "Femenino" ? "insignia-femenino" : "insignia-masculino";
      const fecha = p.fechaRegistro ? formatoFecha.format(new Date(p.fechaRegistro)) : "";
      return "<tr>" +
        "<td class='col-id'>" + seguro(p.id) + "</td>" +
        "<td class='col-nombre'>" + seguro(p.nombre) + "</td>" +
        "<td><span class='insignia insignia-edad'>" + seguro(p.edad) + " años</span></td>" +
        "<td>" + seguro(p.telefono) + "</td>" +
        "<td><span class='insignia insignia-equipo'>⚽ " + seguro(p.equipo) + "</span></td>" +
        "<td><span class='insignia " + claseSexo + "'>" + seguro(p.sexo) + "</span></td>" +
        "<td class='col-fecha'>" + seguro(fecha) + "</td>" +
        "</tr>";
    }).join("");

    estado.classList.remove("error");
    if (registros.length === 0) {
      estado.textContent = "Todavía no hay inscripciones.";
      estado.style.display = "block";
    } else if (lista.length === 0) {
      estado.textContent = "Ninguna inscripción coincide con la búsqueda.";
      estado.style.display = "block";
    } else {
      estado.style.display = "none";
    }
  }

  function filtrar() {
    const texto = buscar.value.trim().toLowerCase();
    if (!texto) return mostrarTabla(registros);
    mostrarTabla(registros.filter(function (p) {
      return [p.nombre, p.equipo, p.telefono, p.sexo].some(v => String(v || "").toLowerCase().includes(texto));
    }));
  }

  async function cargar() {
    botonActualizar.disabled = true;
    estado.classList.remove("error");
    estado.textContent = "Cargando inscripciones…";
    estado.style.display = "block";
    try {
      const respuesta = await fetch(URL_API, { headers: { "Accept": "application/json" } });
      if (!respuesta.ok) throw new Error("El back respondió " + respuesta.status);
      registros = await respuesta.json();
      mostrarResumen(registros);
      filtrar();
    } catch (error) {
      console.error("No se pudieron cargar las inscripciones:", error);
      cuerpo.innerHTML = "";
      estado.textContent = "No pudimos cargar las inscripciones. Revisa tu conexión y toca «Actualizar».";
      estado.classList.add("error");
      estado.style.display = "block";
    } finally {
      botonActualizar.disabled = false;
    }
  }

  buscar.addEventListener("input", filtrar);
  botonActualizar.addEventListener("click", cargar);
  cargar();
});
