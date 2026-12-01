import { auth, db } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  ref,
  onValue,
  update
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js";

const loginSection = document.getElementById("login-section");
const panelSection = document.getElementById("panel-section");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const btnLogout = document.getElementById("btn-logout");
const tbody = document.getElementById("tabla-cotizaciones");
const filtroTexto = document.getElementById("filtro-texto");
const filtroEstado = document.getElementById("filtro-estado");

let cotizacionesCache = [];
let unsubscribeDb = null;

function escaparTexto(texto = "") {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatearFecha(timestamp) {
  if (!timestamp) return "Reciente";
  const fecha = new Date(timestamp);
  return fecha.toLocaleString("es-MX", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

function limpiarTelefono(telefono = "") {
  return String(telefono).replace(/\D/g, "");
}

function renderizarTabla() {
  const texto = filtroTexto.value.trim().toLowerCase();
  const estadoSeleccionado = filtroEstado.value;

  const filtradas = cotizacionesCache.filter((item) => {
    const coincideEstado =
      estadoSeleccionado === "TODOS" || (item.estado || "Nuevo") === estadoSeleccionado;

    const contenido = [
      item.nombre,
      item.correo,
      item.whatsapp,
      item.giro,
      item.presupuesto,
      item.plazo
    ]
      .join(" ")
      .toLowerCase();

    const coincideTexto = !texto || contenido.includes(texto);
    return coincideEstado && coincideTexto;
  });

  if (filtradas.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8">No hay cotizaciones que coincidan con el filtro.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtradas
    .map((item) => {
      const telLimpio = limpiarTelefono(item.whatsapp);
      const mensaje = encodeURIComponent(
        `Hola ${item.nombre}, te contactamos de GENIUSWEB respecto a tu solicitud de cotización (${item.giro}, ${item.presupuesto}).`
      );
      const linkWa = telLimpio ? `https://wa.me/${telLimpio}?text=${mensaje}` : "#";
      const estadoActual = item.estado || "Nuevo";

      return `
        <tr>
          <td>${escaparTexto(formatearFecha(item.creadoEn))}</td>
          <td><strong>${escaparTexto(item.nombre)}</strong></td>
          <td>
            <div>${escaparTexto(item.whatsapp)}</div>
            <small style="color: var(--text-muted);">${escaparTexto(item.correo)}</small>
          </td>
          <td>${escaparTexto(item.giro)}</td>
          <td>${escaparTexto(item.presupuesto)}</td>
          <td>${escaparTexto(item.plazo)}</td>
          <td>
            <select class="status-select" data-id="${escaparTexto(item.id)}">
              <option value="Nuevo" ${estadoActual === "Nuevo" ? "selected" : ""}>Nuevo</option>
              <option value="Contactado" ${estadoActual === "Contactado" ? "selected" : ""}>Contactado</option>
              <option value="Cotizado" ${estadoActual === "Cotizado" ? "selected" : ""}>Cotizado</option>
              <option value="Cerrado" ${estadoActual === "Cerrado" ? "selected" : ""}>Cerrado</option>
            </select>
          </td>
          <td>
            ${
              telLimpio
                ? `<a href="${linkWa}" target="_blank" rel="noopener" class="btn-sm">WhatsApp</a>`
                : "—"
            }
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll(".status-select").forEach((select) => {
    select.addEventListener("change", async (e) => {
      const id = e.target.getAttribute("data-id");
      const nuevoEstado = e.target.value;
      try {
        await update(ref(db, `cotizaciones/${id}`), { estado: nuevoEstado });
      } catch (err) {
        console.error("Error al actualizar estado:", err);
        alert("No se pudo actualizar el estado.");
      }
    });
  });
}

function iniciarEscuchaTiempoReal() {
  if (unsubscribeDb) unsubscribeDb();

  const cotizacionesRef = ref(db, "cotizaciones");
  unsubscribeDb = onValue(
    cotizacionesRef,
    (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        cotizacionesCache = [];
        renderizarTabla();
        return;
      }

      cotizacionesCache = Object.entries(data)
        .map(([id, valores]) => ({ id, ...valores }))
        .sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));

      renderizarTabla();
    },
    (error) => {
      console.error("Error leyendo cotizaciones:", error);
      tbody.innerHTML = `<tr><td colspan="8">Sin permisos o error de conexión al leer datos.</td></tr>`;
    }
  );
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";

  const email = document.getElementById("admin-email").value.trim();
  const password = document.getElementById("admin-password").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    loginError.textContent = "Correo o contraseña incorrectos.";
  }
});

btnLogout.addEventListener("click", async () => {
  if (unsubscribeDb) {
    unsubscribeDb();
    unsubscribeDb = null;
  }
  await signOut(auth);
});

filtroTexto.addEventListener("input", renderizarTabla);
filtroEstado.addEventListener("change", renderizarTabla);

onAuthStateChanged(auth, (user) => {
  if (user) {
    loginSection.classList.add("hidden");
    panelSection.classList.remove("hidden");
    iniciarEscuchaTiempoReal();
  } else {
    if (unsubscribeDb) {
      unsubscribeDb();
      unsubscribeDb = null;
    }
    cotizacionesCache = [];
    panelSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
  }
});