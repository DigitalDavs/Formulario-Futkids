// Formulario de inscripción FUTKIDS.
// Por ahora solo revisa los datos y muestra "¡Datos enviados!".
// Cuando exista el back, aquí se enviarán los datos para guardarlos.

document.addEventListener("DOMContentLoaded", function () {
  const formulario = document.getElementById("formulario");
  const exito = document.getElementById("exito");
  const telefono = document.getElementById("telefono");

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

  formulario.addEventListener("submit", function (evento) {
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
    console.log("Datos listos para enviar al back:", datos);

    formulario.style.display = "none";
    exito.style.display = "block";
  });
});
