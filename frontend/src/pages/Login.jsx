import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, guardarSesion } from "../api/api.js";

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [modo, setModo] = useState("login"); // "login" o "registro"
  const [form, setForm] = useState({ nombre_completo: "", telefono: "", correo: "", password: "" });
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(false);

  // actualiza el campo que se esta escribiendo
  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError("");
    setAviso("");
    setCargando(true);
    try {
      if (modo === "registro") {
        await api("/auth/register", { method: "POST", body: form });
        setAviso("Cuenta creada. Ahora inicia sesión.");
        setModo("login");
      } else {
        const data = await api("/auth/login", { method: "POST", body: { correo: form.correo, password: form.password } });
        guardarSesion(data.token, data.usuario);
        onLogin(data.usuario);
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login">
      {/* lado izquierdo: fotos reales de los talleres (van cambiando solas) */}
      <div className="login__fotos">
        <div className="login__foto login__foto--1" />
        <div className="login__foto login__foto--2" />
        <div className="login__texto">
          <img src="/letrero.png" alt="Carpintería Para No Carpinteros" className="login__letrero" />
          <h2>¡Aprende, crea y transforma tus ideas!</h2>
          <p>Cursos presenciales intensivos. No necesitas experiencia.</p>
          <ul className="login__temas">
            <li>Carpintería en melamina</li>
            <li>Tapicería</li>
            <li>Luz LED</li>
          </ul>
        </div>
      </div>

      <div className="login__tarjeta">
        <img src="/logo-cpnc.png" alt="Logo CPNC" className="login__logo" />
        <h1>CPNC Online</h1>
        <p className="texto-suave">Reservas de los talleres de Carpintería Para No Carpinteros</p>

        <div className="pestanas">
          <button className={modo === "login" ? "activa" : ""} onClick={() => setModo("login")}>Iniciar sesión</button>
          <button className={modo === "registro" ? "activa" : ""} onClick={() => setModo("registro")}>Crear cuenta</button>
        </div>

        <form onSubmit={enviar} className="formulario">
          {modo === "registro" && (
            <>
              <label>Nombre completo<input name="nombre_completo" value={form.nombre_completo} onChange={cambiar} required /></label>
              <label>Teléfono<input name="telefono" value={form.telefono} onChange={cambiar} required /></label>
            </>
          )}
          <label>Correo<input type="email" name="correo" value={form.correo} onChange={cambiar} required /></label>
          <label>Contraseña<input type="password" name="password" value={form.password} onChange={cambiar} required minLength={modo === "registro" ? 8 : undefined} /></label>

          {error && <p className="alerta alerta--error">{error}</p>}
          {aviso && <p className="alerta alerta--ok">{aviso}</p>}

          <button className="btn btn--primario btn--ancho" disabled={cargando}>
            {cargando ? "Un momento..." : modo === "login" ? "Entrar" : "Crear cuenta"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
