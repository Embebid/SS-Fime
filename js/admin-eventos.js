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
  
  const tablaEventos = document.getElementById("tablaEventos");
  const formEvento = document.getElementById("formEvento");
  const modal = new bootstrap.Modal(document.getElementById("modalEvento"));
  
  async function cargarEventos() {
    tablaEventos.innerHTML = `<tr><td colspan="5" class="text-center text-muted">Cargando...</td></tr>`;
    const snapshot = await getDocs(collection(db, "eventos"));
    const eventos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
    if (!eventos.length) {
      tablaEventos.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No hay eventos registrados.</td></tr>`;
      return;
    }
  
    // Ordenar por fecha ascendente
    eventos.sort((a, b) => a.fechaEvento.seconds - b.fechaEvento.seconds);
  
    tablaEventos.innerHTML = eventos.map(ev => `
      <tr>
        <td>${ev.titulo}</td>
        <td>${ev.tipo}</td>
        <td>${ev.semestre}</td>
        <td>${new Date(ev.fechaEvento.seconds * 1000).toLocaleDateString()}</td>
        <td>
          <button class="btn btn-sm btn-outline-success me-2" onclick="editarEvento('${ev.id}')">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" onclick="eliminarEvento('${ev.id}')">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `).join('');
  }
  
  window.editarEvento = async (id) => {
    const snapshot = await getDocs(collection(db, "eventos"));
    const docSnap = snapshot.docs.find(d => d.id === id);
    const evento = docSnap.data();
  
    document.getElementById("idEvento").value = id;
    document.getElementById("titulo").value = evento.titulo;
    document.getElementById("tipo").value = evento.tipo;
    document.getElementById("semestre").value = evento.semestre;
    document.getElementById("descripcion").value = evento.descripcion || '';
    document.getElementById("enlace").value = evento.enlace || '';
  
    const fecha = new Date(evento.fechaEvento.seconds * 1000);
    document.getElementById("fechaEvento").value = fecha.toISOString().slice(0, 16);
  
    document.getElementById("modalEventoLabel").textContent = "Editar evento";
    modal.show();
  };
  
  window.eliminarEvento = async (id) => {
    if (confirm("¿Deseas eliminar este evento?")) {
      await deleteDoc(doc(db, "eventos", id));
      cargarEventos();
    }
  };
  
  formEvento.addEventListener("submit", async (e) => {
    e.preventDefault();
  
    const id = document.getElementById("idEvento").value;
    const nuevo = {
      titulo: titulo.value,
      descripcion: descripcion.value,
      fechaEvento: Timestamp.fromDate(new Date(fechaEvento.value)),
      tipo: tipo.value,
      semestre: semestre.value,
      enlace: enlace.value
    };
  
    if (id) {
      await updateDoc(doc(db, "eventos", id), nuevo);
    } else {
      await addDoc(collection(db, "eventos"), nuevo);
    }
  
    formEvento.reset();
    modal.hide();
    cargarEventos();
  });
  
  cargarEventos();
  