import { useEffect, useState } from "react";
import { api } from "../api/api.js";
import { fecha, dinero, NOMBRES_ESTADO } from "../utils/formato.js";
import Modal from "../components/Modal.jsx";
import TallerForm from "../components/TallerForm.jsx";
import ReservaForm from "../components/ReservaForm.jsx";

function Talleres({ usuario }) {
  const esAdmin = usuario.rol === "admin";
  const [talleres, setTalleres] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [editando, setEditando] = useState(null);   // taller que se edita, o "nuevo"
  const [reservando, setReservando] = useState(null); // taller en el que se va a reservar

  const cargar = async () => {
    try {
      setTalleres(await api("/talleres/show"));
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  // al abrir la pagina se cargan los talleres
  useEffect(() => { cargar(); }, []);

  const eliminar = async (taller) => {
    if (!confirm(`¿Eliminar el taller de ${taller.ciudad}?`)) return;
    try {
      await api(`/talleres/delete/${taller._id}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const listo = (mensaje) => {
    setEditando(null);
    setReservando(null);
    setAviso(mensaje);
    cargar();
  };

  return (
    <section>
      {/* portada con foto real de un taller */}
      <div className="portada">
        <img src="/letrero.png" alt="Carpintería Para No Carpinteros" className="portada__letrero" />
        <div className="portada__texto">
          <h2>Construye tu futuro con tus propias manos</h2>
          <p>Carpintería en melamina · Tapicería · Luz LED</p>
        </div>
      </div>

      <div className="encabezado">
        <div>
          <h1>Próximos talleres</h1>
          <p className="texto-suave">Cada horario es un taller con sus propios cupos.</p>
        </div>
        {esAdmin && <button className="btn btn--primario" onClick={() => setEditando("nuevo")}>+ Nuevo taller</button>}
      </div>

      {error && <p className="alerta alerta--error" onClick={() => setError("")}>{error}</p>}
      {aviso && <p className="alerta alerta--ok" onClick={() => setAviso("")}>{aviso}</p>}
      {cargando && <p className="texto-suave">Cargando talleres...</p>}
      {!cargando && talleres.length === 0 && <p className="vacio">Todavía no hay talleres.</p>}

      <div className="rejilla">
        {talleres.map((t) => {
          const porcentaje = Math.min((t.cupos_ocupados / t.cupo_maximo) * 100, 100);
          return (
            <article key={t._id} className="tarjeta">
              <div className="tarjeta__top">
                <span className={`estado estado--${t.estado}`}>{NOMBRES_ESTADO[t.estado]}</span>
                <span className="texto-suave">{t.hora_inicio} – {t.hora_fin}</span>
              </div>
              <h2 className="tarjeta__ciudad">{t.ciudad}</h2>
              <p className="tarjeta__lugar">{t.lugar}{t.direccion && ` · ${t.direccion}`}</p>
              <p className="tarjeta__fecha">{fecha(t.fecha_inicio)} al {fecha(t.fecha_fin)}</p>

              <div className="precios">
                <div><span>Individual</span><strong>{dinero(t.precio_individual)}</strong></div>
                <div><span>En pareja (c/u)</span><strong>{dinero(t.precio_pareja)}</strong></div>
              </div>

              <div className="cupos">
                <div className="cupos__barra"><div style={{ width: `${porcentaje}%` }} /></div>
                <span><strong>{t.cupos_disponibles}</strong> de {t.cupo_maximo} cupos libres</span>
              </div>

              <div className="tarjeta__acciones">
                <button className="btn btn--primario" disabled={t.estado !== "abierto"} onClick={() => setReservando(t)}>Reservar</button>
                {esAdmin && <button className="btn btn--borde" onClick={() => setEditando(t)}>Editar</button>}
                {esAdmin && <button className="btn btn--peligro" onClick={() => eliminar(t)}>Eliminar</button>}
              </div>
            </article>
          );
        })}
      </div>

      {editando && (
        <Modal titulo={editando === "nuevo" ? "Nuevo taller" : "Editar taller"} onCerrar={() => setEditando(null)}>
          <TallerForm taller={editando === "nuevo" ? null : editando} onGuardado={() => listo("Taller guardado")} />
        </Modal>
      )}

      {reservando && (
        <Modal titulo="Reservar cupo" onCerrar={() => setReservando(null)}>
          <ReservaForm taller={reservando} usuario={usuario} onGuardado={() => listo("Reserva creada. Los recordatorios quedaron programados.")} />
        </Modal>
      )}
    </section>
  );
}

export default Talleres;
