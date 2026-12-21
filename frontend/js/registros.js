// Página de inscritos FUTKIDS.
// Pide al back (/api/persons) las inscripciones guardadas, las muestra en la tabla
// y permite editarlas (PUT /api/persons/{id}) y borrarlas (DELETE /api/persons/{id}).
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
      return "<tr data-id='" + seguro(p.id) + "'>" +
        "<td class='col-id'>" + seguro(p.id) + "</td>" +
        "<td class='col-nombre'>" + seguro(p.nombre) + "</td>" +
        "<td><span class='insignia insignia-edad'>" + seguro(p.edad) + " años</span></td>" +
        "<td>" + seguro(p.telefono) + "</td>" +
        "<td><span class='insignia insignia-equipo'>⚽ " + seguro(p.equipo) + "</span></td>" +
        "<td><span class='insignia " + claseSexo + "'>" + seguro(p.sexo) + "</span></td>" +
        "<td class='col-fecha'>" + seguro(fecha) + "</td>" +
        "<td><div class='acciones-fila'>" +
          "<button type='button' class='boton-editar' data-id='" + seguro(p.id) + "'>✏️ Editar</button>" +
          "<button type='button' class='boton-borrar' data-id='" + seguro(p.id) + "'>🗑️ Borrar</button>" +
        "</div></td>" +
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

  // ===== Editar una inscripción =====
  const ventana = document.getElementById("ventana-editar");
  const formEditar = document.getElementById("form-editar");
  const avisoEditar = document.getElementById("aviso-editar");
  const botonGuardar = document.getElementById("guardar-editar");
  const mensaje = document.getElementById("mensaje-flotante");
  let idEditando = null;

  function mostrarMensaje(texto) {
    mensaje.textContent = texto;
    mensaje.classList.add("visible");
    setTimeout(() => mensaje.classList.remove("visible"), 3000);
  }

  function abrirEdicion(id) {
    const persona = registros.find(p => String(p.id) === String(id));
    if (!persona) return;
    idEditando = persona.id;
    document.getElementById("editar-id").textContent = "#" + persona.id;
    formEditar.nombre.value = persona.nombre;
    formEditar.edad.value = persona.edad;
    formEditar.telefono.value = persona.telefono;
    formEditar.equipo.value = persona.equipo;
    formEditar.sexo.value = persona.sexo;
    formEditar.querySelectorAll(".con-error").forEach(c => c.classList.remove("con-error"));
    avisoEditar.textContent = "";
    ventana.showModal();
    formEditar.nombre.focus();
  }

  function cerrarEdicion() { ventana.close(); idEditando = null; }

  cuerpo.addEventListener("click", function (e) {
    const boton = e.target.closest(".boton-editar");
    if (boton) abrirEdicion(boton.dataset.id);
    const botonBorrar = e.target.closest(".boton-borrar");
    if (botonBorrar) abrirBorrado(botonBorrar.dataset.id);
  });
  document.getElementById("cerrar-editar").addEventListener("click", cerrarEdicion);
  document.getElementById("cancelar-editar").addEventListener("click", cerrarEdicion);
  formEditar.telefono.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 10);
  });

  formEditar.addEventListener("submit", async function (e) {
    e.preventDefault();
    let valido = true;
    formEditar.querySelectorAll("input, select").forEach(function (campo) {
      const etiqueta = campo.closest(".campo-editar");
      const ok = campo.value.trim() !== "" && campo.checkValidity();
      etiqueta.classList.toggle("con-error", !ok);
      if (!ok) valido = false;
    });
    if (!valido) return;

    const datos = {
      nombre: formEditar.nombre.value.trim(),
      edad: Number(formEditar.edad.value),
      telefono: formEditar.telefono.value.trim(),
      equipo: formEditar.equipo.value.trim(),
      sexo: formEditar.sexo.value
    };

    botonGuardar.disabled = true;
    botonGuardar.textContent = "Guardando…";
    avisoEditar.textContent = "";
    try {
      const respuesta = await fetch(URL_API + "/" + idEditando, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      });
      if (!respuesta.ok) throw new Error("El back respondió " + respuesta.status);
      const actualizada = await respuesta.json();
      registros = registros.map(p => p.id === actualizada.id ? actualizada : p);
      mostrarResumen(registros);
      filtrar();
      const fila = cuerpo.querySelector("tr[data-id='" + actualizada.id + "']");
      if (fila) fila.classList.add("fila-actualizada");
      cerrarEdicion();
      mostrarMensaje("✅ Datos de " + actualizada.nombre + " actualizados");
    } catch (error) {
      console.error("No se pudo actualizar:", error);
      avisoEditar.textContent = "No pudimos guardar los cambios. Revisa los datos e inténtalo de nuevo.";
    } finally {
      botonGuardar.disabled = false;
      botonGuardar.textContent = "Guardar cambios";
    }
  });

  // ===== Borrar una inscripción =====
  const ventanaBorrar = document.getElementById("ventana-borrar");
  const avisoBorrar = document.getElementById("aviso-borrar");
  const botonConfirmar = document.getElementById("confirmar-borrar");
  let idBorrando = null;

  function abrirBorrado(id) {
    const persona = registros.find(p => String(p.id) === String(id));
    if (!persona) return;
    idBorrando = persona.id;
    document.getElementById("borrar-nombre").textContent = persona.nombre;
    document.getElementById("borrar-detalle").textContent = "(#" + persona.id + ", equipo " + persona.equipo + ")";
    avisoBorrar.textContent = "";
    ventanaBorrar.showModal();
    document.getElementById("cancelar-borrar").focus();
  }

  function cerrarBorrado() { ventanaBorrar.close(); idBorrando = null; }

  document.getElementById("cancelar-borrar").addEventListener("click", cerrarBorrado);

  botonConfirmar.addEventListener("click", async function () {
    const persona = registros.find(p => p.id === idBorrando);
    if (!persona) return cerrarBorrado();
    botonConfirmar.disabled = true;
    botonConfirmar.textContent = "Borrando…";
    avisoBorrar.textContent = "";
    try {
      const respuesta = await fetch(URL_API + "/" + persona.id, { method: "DELETE" });
      // 404 = ya no existía: igual se quita de la tabla.
      if (!respuesta.ok && respuesta.status !== 404) throw new Error("El back respondió " + respuesta.status);
      cerrarBorrado();
      const fila = cuerpo.querySelector("tr[data-id='" + persona.id + "']");
      if (fila) fila.classList.add("fila-borrandose");
      setTimeout(function () {
        registros = registros.filter(p => p.id !== persona.id);
        mostrarResumen(registros);
        filtrar();
      }, 350);
      mostrarMensaje("🗑️ Inscripción de " + persona.nombre + " borrada");
    } catch (error) {
      console.error("No se pudo borrar:", error);
      avisoBorrar.textContent = "No pudimos borrar la inscripción. Inténtalo de nuevo.";
    } finally {
      botonConfirmar.disabled = false;
      botonConfirmar.textContent = "Sí, borrar";
    }
  });

  buscar.addEventListener("input", filtrar);
  botonActualizar.addEventListener("click", cargar);
  cargar();
});
