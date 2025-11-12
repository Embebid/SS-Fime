import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";

// Configuración de Firebase (reemplaza con tus credenciales)
const firebaseConfig = {
    apiKey: "AIzaSyCQB9jq6FqDFy65h-y-HJgIeHqABKquhZQ",
    authDomain: "ss-fime.firebaseapp.com",
    projectId: "ss-fime",
    storageBucket: "ss-fime.firebasestorage.app",
    messagingSenderId: "131181121961",
    appId: "1:131181121961:web:e671a553d99787c70174b8",
    measurementId: "G-2SY4YKD98C"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar Firestore
const db = getFirestore(app);

// Función para guardar el registro en Firestore
async function guardarUsuario(nombre, correo) {
  try {
    const usuarioRef = collection(db, "usuarios");  // Accede a la colección "usuarios"
    
    // Obtener la fecha y hora actual en formato ISO (UTC)
    const fechaRegistro = new Date().toISOString();

    // Crear un objeto con los datos a guardar
    const nuevoUsuario = {
      nombre: nombre,
      correo: correo,
      fechaRegistro: fechaRegistro,  // La fecha de registro en formato ISO
      activo: true  // El usuario está activo por defecto
    };

    // Agregar el nuevo usuario a la colección
    await addDoc(usuarioRef, nuevoUsuario);

    console.log("Usuario registrado exitosamente");

    return true;  // Regresamos `true` si el registro fue exitoso
  } catch (error) {
    console.error("Error al registrar usuario:", error);
    return false;  // En caso de error
  }
}

const form = document.getElementById("alertForm");
const mensaje = document.getElementById("mensaje");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();

  if (nombre && correo) {
    const exito = await guardarUsuario(nombre, correo);  // Llamar a la función para guardar los datos
    
    if (exito) {
      mensaje.textContent = "✅ Registro exitoso. Recibirás alertas en tu correo.";
      mensaje.classList.remove("text-danger");
      mensaje.classList.add("text-success");
      form.reset();
    } else {
      mensaje.textContent = "⚠️ Ocurrió un error al registrar tu información.";
      mensaje.classList.remove("text-success");
      mensaje.classList.add("text-danger");
    }
  } else {
    mensaje.textContent = "⚠️ Por favor completa todos los campos.";
    mensaje.classList.remove("text-success");
    mensaje.classList.add("text-danger");
  }
});
