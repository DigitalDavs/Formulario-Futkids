// Crack en Casa · FUTKIDS
// Número y mensaje de WhatsApp en un solo lugar.
// Todos los botones con el atributo data-whatsapp abren este chat.
const NUMERO_WHATSAPP = "573183740481";
const MENSAJE = "¡Hola! Quiero más información.";

document.addEventListener("DOMContentLoaded", function () {
  const enlace = "https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(MENSAJE);
  document.querySelectorAll("[data-whatsapp]").forEach(function (boton) {
    boton.href = enlace;
    boton.target = "_blank";
    boton.rel = "noopener";
  });
});

// Carrusel "Mira el pack por dentro": flechas, puntos y deslizar con el dedo.
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-carrusel]").forEach(function (carrusel) {
    const pista = carrusel.querySelector("[data-pista]");
    const laminas = pista.querySelectorAll(".lamina");
    const anterior = carrusel.querySelector("[data-anterior]");
    const siguiente = carrusel.querySelector("[data-siguiente]");
    const puntos = carrusel.parentElement.querySelector("[data-puntos]");

    function paso() {
      const gap = parseFloat(getComputedStyle(pista).gap) || 0;
      return laminas[0].getBoundingClientRect().width + gap;
    }
    function visibles() {
      return Math.max(1, Math.round(pista.clientWidth / paso()));
    }
    function paginas() {
      return Math.max(1, laminas.length - visibles() + 1);
    }
    function actual() {
      return Math.round(pista.scrollLeft / paso());
    }
    function irA(i) {
      pista.scrollTo({ left: i * paso(), behavior: "smooth" });
    }

    function pintarPuntos() {
      puntos.innerHTML = "";
      for (let i = 0; i < paginas(); i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Ir a la página " + (i + 1));
        b.addEventListener("click", function () { irA(i); });
        puntos.appendChild(b);
      }
      actualizar();
    }
    function actualizar() {
      const i = actual();
      puntos.querySelectorAll("button").forEach(function (b, k) {
        b.classList.toggle("activo", k === i);
      });
      anterior.disabled = i <= 0;
      siguiente.disabled = i >= paginas() - 1;
    }

    anterior.addEventListener("click", function () { irA(Math.max(0, actual() - 1)); });
    siguiente.addEventListener("click", function () { irA(Math.min(paginas() - 1, actual() + 1)); });
    pista.addEventListener("scroll", function () { window.requestAnimationFrame(actualizar); });
    window.addEventListener("resize", pintarPuntos);
    pintarPuntos();
  });
});
