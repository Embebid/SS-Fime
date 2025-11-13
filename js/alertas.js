import { 
  getFirestore, collection, addDoc, Timestamp 
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

// Configuración Firebase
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


// Guardar usuario en Firestore
async function guardarUsuario(nombre, correo, categorias) {
  try {
    const usuarioRef = collection(db, "usuarios");

    const nuevoUsuario = {
      nombre,
      correo,
      categorias,             // ← lista de alertas seleccionadas
      fechaRegistro: Timestamp.now(),
      activo: true
    };

    await addDoc(usuarioRef, nuevoUsuario);
    return true;

  } catch (error) {
    console.error("Error al registrar:", error);
    return false;
  }
}


// Manejo del formulario
const form = document.getElementById("alertForm");
const mensaje = document.getElementById("mensaje");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();

  // Obtener listas seleccionadas
  const categorias = {
    reportesMensuales: document.getElementById("alertReportes").checked,
    entregas: document.getElementById("alertEntregas").checked,
    eventos: document.getElementById("alertEventos").checked,
    boletin: document.getElementById("alertBoletin").checked
  };

  const exito = await guardarUsuario(nombre, correo, categorias);

  if (exito) {
    mensaje.textContent = "✅ Registro exitoso. Recibirás alertas en tu correo.";
    mensaje.classList.add("text-success");
    mensaje.classList.remove("text-danger");
    form.reset();
  } else {
    mensaje.textContent = "⚠️ Error al registrar la información.";
    mensaje.classList.add("text-danger");
    mensaje.classList.remove("text-success");
  }
});
