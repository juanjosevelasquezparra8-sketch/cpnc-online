import { useEffect, useState } from "react";
import { api } from "../api/api.js";
import { fecha } from "../utils/formato.js";
import Modal from "../components/Modal.jsx";

const VACIO = { nombre_completo: "", telefono: "", correo: "", rol: "estudiante", password: "" };

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [filtroRol, setFiltroRol] = useState("");
  const [editando, setEditando] = useState(null); // usuario que se edita, o "nuevo"
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState("");
  const [errorForm, setErrorForm] = useState("");

  const cargar = async () => {
    try {
      setUsuarios(await api(`/usuarios/show${filtroRol ? `?rol=${filtroRol}` : ""}`));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { cargar(); }, [filtroRol]);

  const abrir = (usuario) => {
    setErrorForm("");
    setEditando(usuario || "nuevo");
    setForm(usuario ? { ...usuario, correo: usuario.correo || "", password: "" } : VACIO);
  };

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setErrorForm("");
    const datos = { nombre_completo: form.nombre_completo, telefono: form.telefono, rol: form.rol };
    if (form.correo) datos.correo = form.correo;
    if (form.password) datos.password = form.password; // solo si escribieron una nueva
    try {
      if (editando === "nuevo") {
        await api("/usuarios/create", { method: "POST", body: datos });
      } else {
        await api(`/usuarios/update/${editando._id}`, { method: "PUT", body: datos });
      }
      setEditando(null);
      cargar();
    } catch (err) {
      setErrorForm(err.message);
    }
  };

  const eliminar = async (usuario) => {
    if (!confirm(`¿Eliminar a ${usuario.nombre_completo}?`)) return;
    try {
      await api(`/usuarios/delete/${usuario._id}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <div className="encabezado">
        <div>
          <h1>Usuarios</h1>
          <p className="texto-suave">Administradores, asesores y estudiantes.</p>
        </div>
        <button className="btn btn--primario" onClick={() => abrir(null)}>+ Nuevo usuario</button>
      </div>

      <div className="filtros">
        <select value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)}>
          <option value="">Todos los roles</option>
          <option value="admin">Administradores</option>
          <option value="asesor">Asesores</option>
          <option value="estudiante">Estudiantes</option>
        </select>
      </div>

      {error && <p className="alerta alerta--error" onClick={() => setError("")}>{error}</p>}

      <div className="tabla-scroll">
        <table className="tabla">
          <thead>
            <tr><th>Nombre</th><th>Teléfono</th><th>Correo</th><th>Rol</th><th>Registro</th><th></th></tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u._id}>
                <td><strong>{u.nombre_completo}</strong></td>
                <td>{u.telefono}</td>
                <td>{u.correo || "—"}</td>
                <td><span className={`etiqueta etiqueta--${u.rol}`}>{u.rol}</span></td>
                <td>{fecha(u.createdAt)}</td>
                <td className="acciones">
                  <button className="btn btn--chico btn--borde" onClick={() => abrir(u)}>Editar</button>
                  <button className="btn btn--chico btn--peligro" onClick={() => eliminar(u)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editando && (
        <Modal titulo={editando === "nuevo" ? "Nuevo usuario" : "Editar usuario"} onCerrar={() => setEditando(null)}>
          <form onSubmit={guardar} className="formulario">
            <label>Nombre completo<input name="nombre_completo" value={form.nombre_completo} onChange={cambiar} required /></label>
            <label>Teléfono<input name="telefono" value={form.telefono} onChange={cambiar} required /></label>
            <label>Correo<input type="email" name="correo" value={form.correo} onChange={cambiar} /></label>
            <label>Rol
              <select name="rol" value={form.rol} onChange={cambiar}>
                <option value="estudiante">Estudiante</option>
                <option value="asesor">Asesor</option>
                <option value="admin">Administrador</option>
              </select>
            </label>
            <label>{editando === "nuevo" ? "Contraseña (opcional)" : "Nueva contraseña (déjala vacía para no cambiarla)"}
              <input type="password" name="password" value={form.password} onChange={cambiar} minLength={8} />
            </label>
            {errorForm && <p className="alerta alerta--error">{errorForm}</p>}
            <button className="btn btn--primario btn--ancho">Guardar</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default Usuarios;
