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
const db = getFirestore(app);

const contenedor = document.getElementById("contenedorBoletin");

async function obtenerBoletin() {
  const boletinCol = collection(db, "boletin");
  const snapshot = await getDocs(boletinCol);
  const boletines = snapshot.docs.map(doc => doc.data());

  const hoy = new Date();
  const boletinesVigentes = boletines.filter(b => {
    const fechaVisible = b.fechaVisible?.seconds ? new Date(b.fechaVisible.seconds * 1000) : null;
    return !fechaVisible || fechaVisible >= hoy;
  });

  if (!boletinesVigentes.length) {
    contenedor.innerHTML = `<div class="text-center text-muted">No hay publicaciones vigentes.</div>`;
    return;
  }

  // Ordenar por fecha de evento (más próximos primero)
  boletinesVigentes.sort((a, b) => {
    const fa = a.fechaEvento?.seconds ? a.fechaEvento.seconds : 0;
    const fb = b.fechaEvento?.seconds ? b.fechaEvento.seconds : 0;
    return fa - fb;
  });

  contenedor.innerHTML = boletinesVigentes.map(b => {
    const fechaEvento = b.fechaEvento?.seconds
      ? new Date(b.fechaEvento.seconds * 1000).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })
      : null;

    return `
      <div class="col-md-4">
        <div class="card-news border rounded-3 p-3 shadow-sm h-100">
          ${b.imagenURL ? `<img src="${b.imagenURL}" alt="Imagen boletín" class="mb-3">` : ""}
          <h6 class="fw-bold text-success mb-2">${b.titulo || "Publicación sin título"}</h6>
          ${fechaEvento ? `<p class="news-date mb-1"><i class="bi bi-calendar-event me-1"></i>${fechaEvento}</p>` : ""}
          ${b.descripcion ? `<p class="text-muted mb-2">${b.descripcion}</p>` : ""}
          ${b.enlace ? `<a href="${b.enlace}" target="_blank" class="btn btn-success w-100 mt-2"><i class="bi bi-box-arrow-up-right me-1"></i> Ver más</a>` : ""}
        </div>
      </div>
    `;
  }).join("");
}

obtenerBoletin();
