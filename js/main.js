import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";


const firebaseConfig = {
  apiKey: "AIzaSyCQB9jq6FqDFy65h-y-HJgIeHqABKquhZQ",
  authDomain: "ss-fime.firebaseapp.com",
  projectId: "ss-fime",
  storageBucket: "ss-fime.firebasestorage.app",
  messagingSenderId: "131181121961",
  appId: "1:131181121961:web:e671a553d99787c70174b8",
  measurementId: "G-2SY4YKD98C"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);  // Inicializar Firestore

// ------------------------- FUNCIONES AUXILIARES ----------------------------

// Determina si una fecha está en la primera semana del mes
function esPrimeraSemana(fecha) {
  return fecha.getDate() <= 7;
}

// Determina si una fecha está en la última semana del mes
function esUltimaSemana(fecha) {
  const ultimoDia = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0);
  return fecha.getDate() >= (ultimoDia.getDate() - 6);
}

// Devuelve el estatus actual según la fecha
function obtenerEstatusActual() {
  const hoy = new Date();
  const mes = hoy.getMonth(); // 0 = enero, 11 = diciembre

  if ((mes === 11 && esPrimeraSemana(hoy)) || (mes === 5 && esPrimeraSemana(hoy))) {
    return "Inscripción";
  } else if ((mes === 10 && esUltimaSemana(hoy)) || (mes === 4 && esUltimaSemana(hoy))) {
    return "Finalización";
  } else {
    return "En curso";
  }
}

// Calcula las horas acumuladas según el periodo y fecha
function calcularHorasAcumuladas(estatus) {
  const hoy = new Date();

  if (estatus === "Inscripción") return 0;
  if (estatus === "Finalización") return 480;

  // Si está en curso:
  // Periodo 1: enero a mayo
  // Periodo 2: julio a noviembre
  let inicioPeriodo;
  if (hoy.getMonth() >= 0 && hoy.getMonth() <= 4) {
    // Primer periodo (enero-mayo)
    inicioPeriodo = new Date(hoy.getFullYear(), 0, 1);
  } else {
    // Segundo periodo (julio-noviembre)
    inicioPeriodo = new Date(hoy.getFullYear(), 6, 1);
  }

  let horas = 0;
  const unDia = 24 * 60 * 60 * 1000;

  for (let d = new Date(inicioPeriodo); d <= hoy; d = new Date(d.getTime() + unDia)) {
    const dia = d.getDay(); // 0 = domingo, 6 = sábado
    if (dia >= 1 && dia <= 5) {
      horas += 4; // Lunes a viernes = 4 horas
    }
  }

  if (horas > 480) horas = 480;
  return horas;
}

// Convierte el campo `fechaEvento` (timestamp Firestore) a objeto Date
function convertirFecha(f) {
  if (!f || !f.seconds) return null;
  return new Date(f.seconds * 1000);
}

// Obtiene eventos desde Firebase
async function obtenerEventos() {
  const eventosCol = collection(db, "eventos");
  const snapshot = await getDocs(eventosCol);
  return snapshot.docs.map(doc => doc.data());
}

// Encuentra la próxima entrega
function obtenerProximaEntrega(eventos) {
  const hoy = new Date();

  // Filtramos los eventos tipo "entrega" (independiente de mayúsculas)
  const entregas = eventos.filter(e => e.tipo?.toLowerCase() === "entrega");

  const proximas = entregas
    .map(e => ({ ...e, fechaObj: convertirFecha(e.fechaEvento) }))
    .filter(e => e.fechaObj && e.fechaObj >= hoy)
    .sort((a, b) => a.fechaObj - b.fechaObj);

  return proximas.length > 0 ? proximas[0] : null;
}

// Filtra los eventos del mes actual
function eventosDelMes(eventos) {
  const hoy = new Date();
  const mes = hoy.getMonth();
  const anio = hoy.getFullYear();

  return eventos.filter(e => {
    const f = convertirFecha(e.fechaEvento);
    return f && f.getMonth() === mes && f.getFullYear() === anio;
  });
}

// ------------------------- FUNCIÓN PRINCIPAL ----------------------------

async function main() {
  const eventos = await obtenerEventos();

  // ESTATUS ACTUAL
  const estatus = obtenerEstatusActual();
  document.getElementById("estatusActual").textContent = estatus;

  // HORAS ACUMULADAS
  const horas = calcularHorasAcumuladas(estatus);
  document.getElementById("horasAcumuladas").textContent = `${horas} / 480`;

  // PRÓXIMA ENTREGA
  const proxima = obtenerProximaEntrega(eventos);
  document.getElementById("proximaEntrega").textContent = proxima
    ? convertirFecha(proxima.fechaEvento).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })
    : "Sin entregas próximas";

  // LISTA DE EVENTOS DEL MES
  const lista = document.getElementById("listaProxEventos");
  lista.innerHTML = ""; // Limpiar

  const mesEventos = eventosDelMes(eventos);

  if (mesEventos.length === 0) {
    lista.innerHTML = `<li class="text-muted">No hay eventos este mes.</li>`;
  } else {
    mesEventos.forEach(e => {
      let color = "text-success"; // Por defecto
      const tipo = e.tipo?.toLowerCase() || "";

      if (tipo.includes("convocatoria")) color = "text-primary";
      else if (tipo.includes("evento")) color = "text-warning";
      else if (tipo.includes("entrega")) color = "text-danger";
      else if (tipo.includes("reporte")) color = "text-info";

      const fechaFormateada = convertirFecha(e.fechaEvento)?.toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) || "Sin fecha";

      const li = document.createElement("li");
      li.classList.add("mb-2");
      li.innerHTML = `<i class="bi bi-calendar-event me-2 ${color}"></i>${e.titulo} · <b>${fechaFormateada}</b>`;
      lista.appendChild(li);
    });
  }
}

main();










