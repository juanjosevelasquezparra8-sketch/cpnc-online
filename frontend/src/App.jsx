import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { obtenerUsuario, cerrarSesion } from "./api/api.js";
import Navbar from "./components/Navbar.jsx";
import Login from "./pages/Login.jsx";
import Talleres from "./pages/Talleres.jsx";
import Reservas from "./pages/Reservas.jsx";
import Recordatorios from "./pages/Recordatorios.jsx";
import Usuarios from "./pages/Usuarios.jsx";

function App() {
  // el usuario que inicio sesion (o null si nadie)
  const [usuario, setUsuario] = useState(obtenerUsuario());

  const salir = () => {
    cerrarSesion();
    setUsuario(null);
  };

  // si no hay sesion, todo lleva al login
  if (!usuario) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={setUsuario} />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  const esEquipo = usuario.rol === "admin" || usuario.rol === "asesor";

  return (
    <>
      <Navbar usuario={usuario} onSalir={salir} />
      <main className="contenedor">
        <Routes>
          <Route path="/" element={<Talleres usuario={usuario} />} />
          <Route path="/reservas" element={<Reservas usuario={usuario} />} />
          {esEquipo && <Route path="/recordatorios" element={<Recordatorios />} />}
          {usuario.rol === "admin" && <Route path="/usuarios" element={<Usuarios />} />}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
