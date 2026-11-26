import { useEffect, useState } from "react";
import { api } from "../api/api.js";
import { fecha, dinero, NOMBRES_ESTADO } from "../utils/formato.js";

const ESTADOS = ["reservada", "confirmada", "asistio", "no_asistio", "cancelada"];

function Reservas({ usuario }) {
  const esEquipo = usuario.rol === "admin" || usuario.rol === "asesor";
  const [reservas, setReservas] = useState([]);
  const [talleres, setTalleres] = useState([]);
  const [filtroTaller, setFiltroTaller] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [medios, setMedios] = useState({}); // medio de pago escogido en cada fila
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const cargar = async () => {
    try {
      // armamos los filtros que van en la URL (?taller=...&estado=...)
      const params = new URLSearchParams();
      if (filtroTaller) params.append("taller", filtroTaller);
      if (filtroEstado) params.append("estado", filtroEstado);
      if (!esEquipo) params.append("estudiante", usuario._id); // el estudiante solo ve las suyas
      setReservas(await api(`/reservas/show?${params}`));
    } catch (err) {
      setError(err.message);
    }
  };

  // se vuelve a cargar cada vez que cambia un filtro
  useEffect(() => { cargar(); }, [filtroTaller, filtroEstado]);

  useEffect(() => {
    if (esEquipo) api("/talleres/show").then(setTalleres).catch(() => {});
  }, [esEquipo]);

  const actualizar = async (reserva, cambios, mensaje) => {
    setError("");
    try {
      await api(`/reservas/update/${reserva._id}`, { method: "PUT", body: cambios });
      setAviso(mensaje);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const registrarPago = (reserva) => {
    const medio = medios[reserva._id] || "efectivo";
    actualizar(reserva, { estado: "asistio", medio_pago: medio }, `Pago registrado (${medio})`);
  };

  const eliminar = async (reserva) => {
    if (!confirm("¿Eliminar esta reserva? (mejor cancélala si quieres dejar el historial)")) return;
    try {
      await api(`/reservas/delete/${reserva._id}`, { method: "DELETE" });
      setAviso("Reserva eliminada");
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  // total recaudado de lo que se esta viendo
  const recaudado = reservas.reduce((suma, r) => suma + (r.valor_pagado || 0), 0);

  return (
    <section>
      <div className="encabezado">
        <div>
          <h1>{esEquipo ? "Reservas" : "Mis reservas"}</h1>
          <p className="texto-suave">El pago se registra el día del curso, en el lugar.</p>
        </div>
        {esEquipo && (
          <div className="dato-grande">
            <span>Recaudado</span>
            <strong>{dinero(recaudado)}</strong>
          </div>
        )}
      </div>

      <div className="filtros">
        {esEquipo && (
          <select value={filtroTaller} onChange={(e) => setFiltroTaller(e.target.value)}>
            <option value="">Todos los talleres</option>
            {talleres.map((t) => <option key={t._id} value={t._id}>{t.ciudad} · {fecha(t.fecha_inicio)} · {t.hora_inicio}</option>)}
          </select>
        )}
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => <option key={e} value={e}>{NOMBRES_ESTADO[e]}</option>)}
        </select>
      </div>

      {error && <p className="alerta alerta--error" onClick={() => setError("")}>{error}</p>}
      {aviso && <p className="alerta alerta--ok" onClick={() => setAviso("")}>{aviso}</p>}

      {reservas.length === 0 ? (
        <p className="vacio">No hay reservas para mostrar.</p>
      ) : (
        <div className="tabla-scroll">
          <table className="tabla">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Taller</th>
                <th>Estado</th>
                <th>Pago</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reservas.map((r) => (
                <tr key={r._id}>
                  <td>
                    <strong>{r.estudiante?.nombre_completo || "Usuario borrado"}</strong>
                    <span className="sub">{r.estudiante?.telefono}</span>
                    {r.reserva_amigo && <span className="etiqueta">Promo pareja</span>}
                  </td>
                  <td>
                    {r.taller ? `${r.taller.ciudad} · ${r.taller.lugar}` : "Taller borrado"}
                    <span className="sub">{r.taller && `${fecha(r.taller.fecha_inicio)} · ${r.taller.hora_inicio}`}</span>
                  </td>
                  <td>
                    {esEquipo ? (
                      <select className={`estado estado--${r.estado}`} value={r.estado}
                        onChange={(e) => actualizar(r, { estado: e.target.value }, "Estado actualizado")}>
                        {ESTADOS.map((e) => <option key={e} value={e}>{NOMBRES_ESTADO[e]}</option>)}
                      </select>
                    ) : (
                      <span className={`estado estado--${r.estado}`}>{NOMBRES_ESTADO[r.estado]}</span>
                    )}
                  </td>
                  <td>
                    {r.medio_pago ? (
                      <>
                        <strong>{dinero(r.valor_pagado)}</strong>
                        <span className="sub">{r.medio_pago} · {fecha(r.fecha_pago)}</span>
                      </>
                    ) : esEquipo && r.estado !== "cancelada" ? (
                      <div className="pago">
                        <select value={medios[r._id] || "efectivo"} onChange={(e) => setMedios({ ...medios, [r._id]: e.target.value })}>
                          <option value="efectivo">Efectivo</option>
                          <option value="nequi">Nequi</option>
                          <option value="daviplata">Daviplata</option>
                        </select>
                        <button className="btn btn--chico" onClick={() => registrarPago(r)}>Registrar pago</button>
                      </div>
                    ) : (
                      <span className="sub">Pendiente</span>
                    )}
                  </td>
                  <td className="acciones">
                    {!esEquipo && ["reservada", "confirmada"].includes(r.estado) && (
                      <button className="btn btn--chico btn--borde" onClick={() => actualizar(r, { estado: "cancelada" }, "Reserva cancelada")}>Cancelar</button>
                    )}
                    {usuario.rol === "admin" && (
                      <button className="btn btn--chico btn--peligro" onClick={() => eliminar(r)}>Eliminar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Reservas;
