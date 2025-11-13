import {
  getFirestore, collection, getDocs, addDoc, deleteDoc, doc,
  updateDoc, Timestamp
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

const firebaseConfig = {
  apiKey: "AIzaSyCQB9jq6FqDFy65h-y-HJgIeHqABKquhZQ",
  authDomain: "ss-fime.firebaseapp.com",
  projectId: "ss-fime",
  storageBucket: "ss-fime.firebasestorage.app",
  messagingSenderId: "131181121961",
  appId: "1:131181121961:web:e671a553d99787c70174b8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let usuariosGlobal = []; // Para filtros

const tablaUsuarios = document.getElementById("tablaUsuarios");
const formUsuario = document.getElementById("formUsuario");
const modal = new bootstrap.Modal(document.getElementById("modalUsuario"));


// ===========================================================
// Cargar usuarios
// ===========================================================
async function cargarUsuarios() {
  tablaUsuarios.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Cargando...</td></tr>`;

  const snapshot = await getDocs(collection(db, "usuarios"));
  const usuarios = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  usuariosGlobal = usuarios; // Guardamos para filtros

  if (!usuarios.length) {
    tablaUsuarios.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No hay usuarios registrados.</td></tr>`;
    return;
  }

  usuarios.sort((a, b) => a.fechaRegistro.seconds - b.fechaRegistro.seconds);

  tablaUsuarios.innerHTML = usuarios.map(u => {
    const fecha = new Date(u.fechaRegistro.seconds * 1000);

    const cats = Object.entries(u.categorias || {})
      .filter(([k, v]) => v)
      .map(([k]) => k.replace(/([A-Z])/g, " $1"))
      .join(", ");

    return `
      <tr>
        <td>${u.nombre}</td>
        <td>${u.correo}</td>
        <td>${cats}</td>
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
      </tr>`;
  }).join('');
}


// ===========================================================
// Editar usuario
// ===========================================================
window.editarUsuario = async (id) => {
  const usuario = usuariosGlobal.find(u => u.id === id);
  const u = usuario;

  document.getElementById("idUsuario").value = id;
  document.getElementById("nombre").value = u.nombre;
  document.getElementById("correo").value = u.correo;

  document.getElementById("catFormReportes").checked = u.categorias?.reportesMensuales ?? false;
  document.getElementById("catFormEntregas").checked = u.categorias?.entregas ?? false;
  document.getElementById("catFormEventos").checked = u.categorias?.eventos ?? false;
  document.getElementById("catFormBoletin").checked = u.categorias?.boletin ?? false;

  const fecha = new Date(u.fechaRegistro.seconds * 1000);
  document.getElementById("fechaRegistro").value = fecha.toISOString().slice(0, 16);

  document.getElementById("activo").checked = !!u.activo;

  document.getElementById("modalUsuarioLabel").textContent = "Editar usuario";
  modal.show();
};


// ===========================================================
// Eliminar usuario
// ===========================================================
window.eliminarUsuario = async (id) => {
  if (confirm("¿Deseas eliminar este usuario?")) {
    await deleteDoc(doc(db, "usuarios", id));
    cargarUsuarios();
  }
};


// ===========================================================
// Guardar usuario (nuevo o editar)
// ===========================================================
formUsuario.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("idUsuario").value;

  const fechaTimestamp = Timestamp.fromDate(new Date(fechaRegistro.value));

  const categorias = {
    reportesMensuales: document.getElementById("catFormReportes").checked,
    entregas: document.getElementById("catFormEntregas").checked,
    eventos: document.getElementById("catFormEventos").checked,
    boletin: document.getElementById("catFormBoletin").checked,
  };

  const nuevo = {
    nombre: nombre.value,
    correo: correo.value,
    categorias,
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


// ===========================================================
// Filtrar correos por categoría
// ===========================================================
document.getElementById("btnFiltrarCorreos").addEventListener("click", () => {
  const filtros = {
    reportesMensuales: document.getElementById("catReportes").checked,
    entregas: document.getElementById("catEntregas").checked,
    eventos: document.getElementById("catEventos").checked,
    boletin: document.getElementById("catBoletin").checked,
  };

  const correos = usuariosGlobal
    .filter(u => {
      if (!u.categorias) return false;
      return Object.entries(filtros).some(([k, v]) => v && u.categorias[k]);
    })
    .map(u => u.correo)
    .join("; ");

  document.getElementById("correoLista").textContent = correos;
});


// ===========================================================
// Copiar correos
// ===========================================================
document.getElementById("btnCopiarCorreos").addEventListener("click", () => {
  const texto = document.getElementById("correoLista").textContent;
  navigator.clipboard.writeText(texto);
  alert("Correos copiados al portapapeles.");
});


cargarUsuarios();
