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
  
  const tablaUsuarios = document.getElementById("tablaUsuarios");
  const formUsuario = document.getElementById("formUsuario");
  const modal = new bootstrap.Modal(document.getElementById("modalUsuario"));
  
  async function cargarUsuarios() {
    tablaUsuarios.innerHTML = `<tr><td colspan="5" class="text-center text-muted">Cargando...</td></tr>`;
    const snapshot = await getDocs(collection(db, "usuarios"));
    const usuarios = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
    if (!usuarios.length) {
      tablaUsuarios.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No hay usuarios registrados.</td></tr>`;
      return;
    }
  
    usuarios.sort((a, b) => a.fechaRegistro.seconds - b.fechaRegistro.seconds);
  
    tablaUsuarios.innerHTML = usuarios.map(u => {
      const fecha = new Date(u.fechaRegistro.seconds * 1000);
      return `
        <tr>
          <td>${u.nombre}</td>
          <td>${u.correo}</td>
          <td>${fecha.toLocaleDateString()}</td>
          <td>
            <span class="badge ${u.activo ? "bg-success" : "bg-secondary"}">
              ${u.activo ? "Activo" : "Inactivo"}
            </span>
          </td>
          <td>
            <button class="btn btn-sm btn-outline-success me-2" onclick="editarUsuario('${u.id}')">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="eliminarUsuario('${u.id}')">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }
  
  window.editarUsuario = async (id) => {
    const snapshot = await getDocs(collection(db, "usuarios"));
    const docSnap = snapshot.docs.find(d => d.id === id);
    const u = docSnap.data();
  
    document.getElementById("idUsuario").value = id;
    document.getElementById("nombre").value = u.nombre;
    document.getElementById("correo").value = u.correo;
    document.getElementById("activo").checked = !!u.activo;
  
    const fecha = new Date(u.fechaRegistro.seconds * 1000);
    document.getElementById("fechaRegistro").value = fecha.toISOString().slice(0, 16);
  
    document.getElementById("modalUsuarioLabel").textContent = "Editar usuario";
    modal.show();
  };
  
  window.eliminarUsuario = async (id) => {
    if (confirm("¿Deseas eliminar este usuario?")) {
      await deleteDoc(doc(db, "usuarios", id));
      cargarUsuarios();
    }
  };
  
  formUsuario.addEventListener("submit", async (e) => {
    e.preventDefault();
  
    const id = document.getElementById("idUsuario").value;
    const fechaTimestamp = Timestamp.fromDate(new Date(fechaRegistro.value));
  
    const nuevo = {
      nombre: nombre.value,
      correo: correo.value,
      fechaRegistro: fechaTimestamp,
      activo: activo.checked
    };
  
    if (id) {
      await updateDoc(doc(db, "usuarios", id), nuevo);
    } else {
      await addDoc(collection(db, "usuarios"), nuevo);
    }
  
    formUsuario.reset();
    modal.hide();
    cargarUsuarios();
  });
  
  cargarUsuarios();
  