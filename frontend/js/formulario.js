// Formulario de inscripción FUTKIDS.
// Revisa los datos y los envía al back (/api/persons), que los guarda en la base de datos.
// Nginx (contenedor del front) pasa todo lo que empieza por /api/ al contenedor del back.
const URL_API = "/api/persons";

document.addEventListener("DOMContentLoaded", function () {
  const formulario = document.getElementById("formulario");
  const exito = document.getElementById("exito");
  const telefono = document.getElementById("telefono");
  const boton = formulario.querySelector("[type=submit]");
  const aviso = document.getElementById("aviso-envio");

  // El teléfono solo acepta números.
  telefono.addEventListener("input", function () {
    telefono.value = telefono.value.replace(/\D/g, "").slice(0, 10);
  });

  // Quita el aviso rojo apenas la persona corrige el dato.
  formulario.querySelectorAll("input, select").forEach(function (campo) {
    campo.addEventListener("input", function () {
      if (campo.checkValidity()) campo.closest(".campo").classList.remove("con-error");
    });
  });

  formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    let primerError = null;
    formulario.querySelectorAll("input, select").forEach(function (campo) {
      campo.value = campo.value.trim();
      const valido = campo.checkValidity();
      campo.closest(".campo").classList.toggle("con-error", !valido);
      if (!valido && !primerError) primerError = campo;
    });

    if (primerError) {
      primerError.focus();
      return;
    }

    const datos = {
      nombre: formulario.nombre.value,
      edad: Number(formulario.edad.value),
      telefono: formulario.telefono.value,
      equipo: formulario.equipo.value,
      sexo: formulario.sexo.value
    };
    aviso.style.display = "none";
    boton.disabled = true;
    boton.textContent = "Enviando…";

    try {
      const respuesta = await fetch(URL_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      });
      if (!respuesta.ok) throw new Error("El back respondió " + respuesta.status);

      formulario.style.display = "none";
      exito.style.display = "block";
    } catch (error) {
      console.error("No se pudo guardar:", error);
      aviso.style.display = "block";
    } finally {
      boton.disabled = false;
      boton.textContent = "Enviar";
    }
  });
});
