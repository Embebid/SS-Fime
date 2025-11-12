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


// 📅 Función para determinar el semestre actual
function obtenerSemestreActual() {
    const mes = new Date().getMonth() + 1; // Enero = 1
    if (mes >= 6 && mes <= 11) {
      return "Junio - Noviembre";
    } else {
      return "Diciembre - Mayo";
    }
  }
  
  // 🔥 Obtener eventos desde Firestore
  async function obtenerEventos() {
    const eventosCol = collection(db, "eventos");
    const snapshot = await getDocs(eventosCol);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }
  
  // 🎨 Función para crear el HTML de cada evento
  function crearEventoHTML(evento) {
    const tipo = evento.tipo.toLowerCase();
    let claseTipo = "ev-otro"; // por defecto
  
    if (tipo.includes("reporte")) claseTipo = "convocatoria"; // usamos la clase de color café
    else if (tipo.includes("entrega")) claseTipo = "entrega";
    else if (tipo.includes("evento")) claseTipo = "ev-otro";
  
    const fecha = new Date(evento.fechaEvento.seconds * 1000);
    const fechaStr = fecha.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
  
    return `
      <div class="evento ${claseTipo}">
        <h6><i class="bi bi-calendar-event me-1"></i> ${evento.titulo}</h6>
        <small><i class="bi bi-calendar3"></i> ${fechaStr}</small>
      </div>
    `;
  }
  
  // 🧮 Renderizar la lista de eventos
  function mostrarEventos(eventos, filtrosActivos) {
    const contenedor = document.getElementById("listaEventos");
    contenedor.innerHTML = "";
  
    // Filtrar según los filtros activos
    const eventosFiltrados = eventos.filter(ev => 
      (!filtrosActivos.length || filtrosActivos.includes(ev.tipo.toLowerCase()))
    );
  
    // Ordenar por fecha ascendente
    eventosFiltrados.sort((a, b) => a.fechaEvento.seconds - b.fechaEvento.seconds);
  
    if (eventosFiltrados.length === 0) {
      contenedor.innerHTML = `<p class="text-muted">No hay eventos para mostrar.</p>`;
      return;
    }
  
    eventosFiltrados.forEach(ev => {
      contenedor.innerHTML += crearEventoHTML(ev);
    });
  }
  
  // 🚀 Inicialización principal
  document.addEventListener("DOMContentLoaded", async () => {
    const semestreActual = obtenerSemestreActual();
    const tituloSemestre = document.getElementById("tituloSemestre");
    tituloSemestre.textContent = `📅 ${semestreActual} ${new Date().getFullYear()}`;
  
    let eventos = await obtenerEventos();
    eventos = eventos.filter(ev => ev.semestre === semestreActual);
  
    let filtrosActivos = [];
  
    // Mostrar todos inicialmente
    mostrarEventos(eventos, filtrosActivos);
  
    // 🎛️ Filtros dinámicos
    document.querySelectorAll(".filtro").forEach(filtro => {
      filtro.addEventListener("click", () => {
        const tipo = filtro.dataset.tipo;
  
        // alternar selección
        filtro.classList.toggle("activo");
  
        if (filtro.classList.contains("activo")) {
          filtrosActivos.push(tipo);
        } else {
          filtrosActivos = filtrosActivos.filter(f => f !== tipo);
        }
  
        mostrarEventos(eventos, filtrosActivos);
      });
    });
  });