import { useEffect, useState } from "react";
import { api } from "../api/api.js";
import { fecha, NOMBRES_ESTADO } from "../utils/formato.js";

const RESULTADOS = { pendiente: "Pendiente", confirmo: "Confirmó", no_contesto: "No contestó", cancelo: "Canceló" };

function Recordatorios() {
  const [soloHoy, setSoloHoy] = useState(true); // por defecto, la lista de lo que toca hoy
  const [recordatorios, setRecordatorios] = useState([]);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const cargar = async () => {
    try {
      setRecordatorios(await api(`/recordatorios/show${soloHoy ? "?hoy=true" : ""}`));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { cargar(); }, [soloHoy]);

  const marcar = async (recordatorio, cambios, mensaje) => {
    setError("");
    try {
      await api(`/recordatorios/update/${recordatorio._id}`, { method: "PUT", body: cambios });
      setAviso(mensaje);
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const eliminar = async (recordatorio) => {
    if (!confirm("¿Eliminar este recordatorio?")) return;
    try {
      await api(`/recordatorios/delete/${recordatorio._id}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <div className="encabezado">
        <div>
          <h1>Recordatorios</h1>
          <p className="texto-suave">Mensajes 4 días y 1 día antes, y la llamada para confirmar el día anterior.</p>
        </div>
        <div className="pestanas pestanas--chicas">
          <button className={soloHoy ? "activa" : ""} onClick={() => setSoloHoy(true)}>Para hoy</button>
          <button className={!soloHoy ? "activa" : ""} onClick={() => setSoloHoy(false)}>Todos</button>
        </div>
      </div>

      {error && <p className="alerta alerta--error" onClick={() => setError("")}>{error}</p>}
      {aviso && <p className="alerta alerta--ok" onClick={() => setAviso("")}>{aviso}</p>}
      {recordatorios.length === 0 && <p className="vacio">{soloHoy ? "No hay nada pendiente para hoy." : "No hay recordatorios."}</p>}

      <div className="lista">
        {recordatorios.map((r) => {
          const estudiante = r.reserva?.estudiante;
          const taller = r.reserva?.taller;
          // link de WhatsApp con el numero (se le agrega el 57 de Colombia)
          const whatsapp = estudiante ? `https://wa.me/57${estudiante.telefono.replace(/\D/g, "")}` : null;

          return (
            <article key={r._id} className={`recordatorio ${r.enviado ? "recordatorio--hecho" : ""}`}>
              <div className={`recordatorio__tipo recordatorio__tipo--${r.tipo}`}>{r.tipo === "llamada" ? "📞" : "💬"}</div>

              <div className="recordatorio__info">
                <strong>{r.tipo === "llamada" ? "Llamar para confirmar" : "Enviar mensaje"} · {fecha(r.fecha_programada)}</strong>
                <span>{estudiante?.nombre_completo || "Reserva borrada"} · {estudiante?.telefono}</span>
                <span className="sub">
                  {taller && `${taller.ciudad} · ${taller.lugar} · ${fecha(taller.fecha_inicio)} ${taller.hora_inicio}`}
                  {r.reserva && ` · Reserva ${NOMBRES_ESTADO[r.reserva.estado]?.toLowerCase()}`}
                </span>
              </div>

              <div className="recordatorio__acciones">
                {r.enviado ? (
                  <span className={`etiqueta etiqueta--${r.resultado}`}>{RESULTADOS[r.resultado]}</span>
                ) : (
                  <>
                    {whatsapp && <a className="btn btn--chico btn--borde" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>}
                    {r.tipo === "mensaje" ? (
                      <button className="btn btn--chico" onClick={() => marcar(r, { enviado: true }, "Mensaje marcado como enviado")}>Enviado</button>
                    ) : (
                      <>
                        <button className="btn btn--chico" onClick={() => marcar(r, { resultado: "confirmo" }, "Asistencia confirmada")}>Confirmó</button>
                        <button className="btn btn--chico btn--borde" onClick={() => marcar(r, { resultado: "no_contesto" }, "Marcado: no contestó")}>No contestó</button>
                        <button className="btn btn--chico btn--peligro" onClick={() => marcar(r, { resultado: "cancelo" }, "Reserva cancelada, el cupo quedó libre")}>Canceló</button>
                      </>
                    )}
                  </>
                )}
                <button className="btn-icono" title="Eliminar" onClick={() => eliminar(r)}>🗑</button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default Recordatorios;
