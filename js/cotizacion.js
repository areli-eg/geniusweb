import { db } from "./firebase-config.js";
import {
  ref,
  push,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js";

// Cambia este número por el WhatsApp de GENIUSWEB con código de país (solo dígitos)
const NUMERO_GENIUSWEB = "5520969686";

const form = document.getElementById("form-cotizacion");
const btnEnviar = document.getElementById("btn-enviar");
const confirmBox = document.getElementById("confirmacion-box");
const btnWhatsapp = document.getElementById("btn-whatsapp-directo");

function construirEnlaceWhatsApp(datos) {
  const texto = [
    "Hola GENIUSWEB, solicito una cotización web:",
    `• Nombre: ${datos.nombre}`,
    `• WhatsApp: ${datos.whatsapp}`,
    `• Correo: ${datos.correo}`,
    `• Giro: ${datos.giro}`,
    `• Presupuesto: ${datos.presupuesto}`,
    `• Plazo: ${datos.plazo}`
  ].join("\n");

  return `https://wa.me/${NUMERO_GENIUSWEB}?text=${encodeURIComponent(texto)}`;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const datos = {
    nombre: form.nombre.value.trim(),
    whatsapp: form.whatsapp.value.trim(),
    correo: form.correo.value.trim(),
    giro: form.giro.value,
    presupuesto: form.presupuesto.value,
    plazo: form.plazo.value,
    estado: "Nuevo",
    creadoEn: serverTimestamp()
  };

  if (
    !datos.nombre ||
    !datos.whatsapp ||
    !datos.correo ||
    !datos.giro ||
    !datos.presupuesto ||
    !datos.plazo
  ) {
    alert("Por favor completa todos los campos obligatorios.");
    return;
  }

  btnEnviar.disabled = true;
  const textoOriginal = btnEnviar.textContent;
  btnEnviar.textContent = "Guardando cotización...";

  try {
    const cotizacionesRef = ref(db, "cotizaciones");
    await push(cotizacionesRef, datos);

    const urlWhatsApp = construirEnlaceWhatsApp(datos);
    btnWhatsapp.href = urlWhatsApp;

    form.reset();
    confirmBox.classList.remove("hidden");
    confirmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (error) {
    console.error("Error al guardar en Firebase:", error);
    alert("No se pudo registrar la cotización. Revisa tu conexión o las reglas de Firebase.");
  } finally {
    btnEnviar.disabled = false;
    btnEnviar.textContent = textoOriginal;
  }
});