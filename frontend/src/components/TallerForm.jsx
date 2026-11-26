import { useState } from "react";
import { api } from "../api/api.js";
import { paraInputFecha } from "../utils/formato.js";

const VACIO = {
  ciudad: "", lugar: "", direccion: "", fecha_inicio: "", fecha_fin: "",
  hora_inicio: "08:00", hora_fin: "12:00", cupo_maximo: 20,
  precio_individual: 350000, precio_pareja: 300000, estado: "abierto"
};

// sirve para crear (si no llega taller) y para editar (si llega taller)
function TallerForm({ taller, onGuardado }) {
  const [form, setForm] = useState(
    taller
      ? { ...taller, fecha_inicio: paraInputFecha(taller.fecha_inicio), fecha_fin: paraInputFecha(taller.fecha_fin) }
      : VACIO
  );
  const [error, setError] = useState("");

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setError("");
    const datos = {
      ciudad: form.ciudad, lugar: form.lugar, direccion: form.direccion,
      fecha_inicio: form.fecha_inicio, fecha_fin: form.fecha_fin,
      hora_inicio: form.hora_inicio, hora_fin: form.hora_fin,
      cupo_maximo: Number(form.cupo_maximo),
      precio_individual: Number(form.precio_individual),
      precio_pareja: Number(form.precio_pareja),
      estado: form.estado
    };
    try {
      if (taller) {
        await api(`/talleres/update/${taller._id}`, { method: "PUT", body: datos });
      } else {
        await api("/talleres/create", { method: "POST", body: datos });
      }
      onGuardado();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={guardar} className="formulario formulario--dos">
      <label>Ciudad<input name="ciudad" value={form.ciudad} onChange={cambiar} required /></label>
      <label>Lugar<input name="lugar" value={form.lugar} onChange={cambiar} required /></label>
      <label className="todo-ancho">Dirección<input name="direccion" value={form.direccion || ""} onChange={cambiar} /></label>
      <label>Fecha de inicio<input type="date" name="fecha_inicio" value={form.fecha_inicio} onChange={cambiar} required /></label>
      <label>Fecha de fin<input type="date" name="fecha_fin" value={form.fecha_fin} onChange={cambiar} required /></label>
      <label>Hora de inicio<input type="time" name="hora_inicio" value={form.hora_inicio} onChange={cambiar} required /></label>
      <label>Hora de fin<input type="time" name="hora_fin" value={form.hora_fin} onChange={cambiar} required /></label>
      <label>Cupo máximo<input type="number" min="1" name="cupo_maximo" value={form.cupo_maximo} onChange={cambiar} required /></label>
      <label>Estado
        <select name="estado" value={form.estado} onChange={cambiar}>
          <option value="abierto">Abierto</option>
          <option value="lleno">Lleno</option>
          <option value="finalizado">Finalizado</option>
          <option value="cancelado">Cancelado</option>
        </select>
      </label>
      <label>Precio individual<input type="number" min="0" name="precio_individual" value={form.precio_individual} onChange={cambiar} required /></label>
      <label>Precio por persona en pareja<input type="number" min="0" name="precio_pareja" value={form.precio_pareja} onChange={cambiar} required /></label>

      {error && <p className="alerta alerta--error todo-ancho">{error}</p>}
      <button className="btn btn--primario todo-ancho">{taller ? "Guardar cambios" : "Crear taller"}</button>
    </form>
  );
}

export default TallerForm;
