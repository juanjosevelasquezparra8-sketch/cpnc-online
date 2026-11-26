// Aqui esta todo lo que habla con el backend

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ---- sesion (se guarda en el navegador) ----
export function guardarSesion(token, usuario) {
  localStorage.setItem("token", token);
  localStorage.setItem("usuario", JSON.stringify(usuario));
}

export function obtenerUsuario() {
  const usuario = localStorage.getItem("usuario");
  return usuario ? JSON.parse(usuario) : null;
}

export function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}

// ---- peticiones ----
// hace el fetch, le pone el token y devuelve el "data" de la respuesta
export async function api(ruta, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const respuesta = await fetch(API_URL + ruta, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const json = await respuesta.json();

  // si el token vencio, se cierra la sesion y se manda al login
  if (respuesta.status === 401 && token) {
    cerrarSesion();
    window.location.href = "/login";
  }

  if (!json.success) {
    throw new Error(json.message || "Algo salió mal");
  }
  return json.data;
}
