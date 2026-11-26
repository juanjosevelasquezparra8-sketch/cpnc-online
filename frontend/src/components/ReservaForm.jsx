import { useEffect, useState } from "react";
import { api } from "../api/api.js";
import { fecha, dinero } from "../utils/formato.js";

// el equipo escoge a quien reservar (y si viene amigo); el estudiante reserva para el mismo
function ReservaForm({ taller, usuario, onGuardado }) {
  const esEquipo = usuario.rol === "admin" || usuario.rol === "asesor";
  const [usuarios, setUsuarios] = useState([]);
  const [estudiante, setEstudiante] = useState(esEquipo ? "" : usuario._id);
  const [amigo, setAmigo] = useState("");
  const [error, setError] = useState("");

  // el equipo necesita la lista de estudiantes para escoger
  useEffect(() => {
    if (esEquipo) {
      api("/usuarios/show?rol=estudiante").then(setUsuarios).catch((err) => setError(err.message));
    }
  }, [esEquipo]);

  const reservar = async (e) => {
    e.preventDefault();
    setError("");
    const datos = { taller: taller._id, estudiante };
    if (amigo) datos.amigo = amigo;
    try {
      await api("/reservas/create", { method: "POST", body: datos });
      onGuardado();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={reservar} className="formulario">
      <div className="resumen">
        <strong>{taller.ciudad} · {taller.lugar}</strong>
        <span>{fecha(taller.fecha_inicio)} · {taller.hora_inicio} a {taller.hora_fin}</span>
        <span>Quedan {taller.cupos_disponibles} cupos</span>
      </div>

      {esEquipo ? (
        <>
          <label>Estudiante
            <select value={estudiante} onChange={(e) => setEstudiante(e.target.value)} required>
              <option value="">Escoge un estudiante</option>
              {usuarios.map((u) => <option key={u._id} value={u._id}>{u.nombre_completo} · {u.telefono}</option>)}
            </select>
          </label>
          <label>Viene con un amigo (promo pareja)
            <select value={amigo} onChange={(e) => setAmigo(e.target.value)}>
              <option value="">No, viene solo</option>
              {usuarios.filter((u) => u._id !== estudiante).map((u) => <option key={u._id} value={u._id}>{u.nombre_completo}</option>)}
            </select>
          </label>
        </>
      ) : (
        <p className="texto-suave">La reserva queda a tu nombre. El pago se hace el día del curso, en el lugar.</p>
      )}

      <p className="precio-final">
        Valor a pagar el día del curso: <strong>{dinero(amigo ? taller.precio_pareja : taller.precio_individual)}</strong> {amigo && "por persona"}
      </p>

      {error && <p className="alerta alerta--error">{error}</p>}
      <button className="btn btn--primario btn--ancho">Confirmar reserva</button>
    </form>
  );
}

export default ReservaForm;
