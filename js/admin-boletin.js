import {
  getFirestore, collection, getDocs, addDoc, deleteDoc, doc, updateDoc, Timestamp
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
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

const tablaBoletines = document.getElementById("tablaBoletines");
const formBoletin = document.getElementById("formBoletin");
const modal = new bootstrap.Modal(document.getElementById("modalBoletin"));

async function cargarBoletines() {
  tablaBoletines.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Cargando...</td></tr>`;
  const snapshot = await getDocs(collection(db, "boletin"));
  const boletines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  if (!boletines.length) {
    tablaBoletines.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No hay boletines registrados.</td></tr>`;
    return;
  }

  boletines.sort((a, b) => (a.fechaEvento?.seconds || 0) - (b.fechaEvento?.seconds || 0));

  tablaBoletines.innerHTML = boletines.map(b => {
    const fechaEvento = b.fechaEvento ? new Date(b.fechaEvento.seconds * 1000).toLocaleDateString() : "—";
    const fechaVisible = b.fechaVisible ? new Date(b.fechaVisible.seconds * 1000).toLocaleDateString() : "—";
    const img = b.imagenURL ? `<img src="${b.imagenURL}" class="preview-img">` : "—";
    return `
      <tr>
        <td>${b.titulo}</td>
        <td>${b.descripcion.slice(0, 60)}...</td>
        <td>${fechaEvento}</td>
        <td>${fechaVisible}</td>
        <td>${img}</td>
        <td>
          <button class="btn btn-sm btn-outline-success me-2" onclick="editarBoletin('${b.id}')">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" onclick="eliminarBoletin('${b.id}')">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

window.editarBoletin = async (id) => {
  const snapshot = await getDocs(collection(db, "boletin"));
  const docSnap = snapshot.docs.find(d => d.id === id);
  const b = docSnap.data();

  document.getElementById("idBoletin").value = id;
  document.getElementById("titulo").value = b.titulo;
  document.getElementById("descripcion").value = b.descripcion;
  document.getElementById("enlace").value = b.enlace || "";
  document.getElementById("imagenURL").value = b.imagenURL || "";

  if (b.fechaEvento) document.getElementById("fechaEvento").value = new Date(b.fechaEvento.seconds * 1000).toISOString().slice(0, 16);
  if (b.fechaVisible) document.getElementById("fechaVisible").value = new Date(b.fechaVisible.seconds * 1000).toISOString().slice(0, 16);

  document.getElementById("modalBoletinLabel").textContent = "Editar boletín";
  modal.show();
};

window.eliminarBoletin = async (id) => {
  if (confirm("¿Deseas eliminar este boletín?")) {
    await deleteDoc(doc(db, "boletin", id));
    cargarBoletines();
  }
};

formBoletin.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("idBoletin").value;
  const nuevo = {
    titulo: titulo.value,
    descripcion: descripcion.value,
    enlace: enlace.value || "",
    imagenURL: imagenURL.value || "",
    fechaEvento: fechaEvento.value ? Timestamp.fromDate(new Date(fechaEvento.value)) : null,
    fechaVisible: fechaVisible.value ? Timestamp.fromDate(new Date(fechaVisible.value)) : null
  };

  if (id) {
    await updateDoc(doc(db, "boletin", id), nuevo);
  } else {
    await addDoc(collection(db, "boletin"), nuevo);
  }

  formBoletin.reset();
  modal.hide();
  cargarBoletines();
});

cargarBoletines();
