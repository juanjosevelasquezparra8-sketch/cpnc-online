// las fechas se guardan en UTC, por eso se muestran en UTC (si no, salen un dia antes)
export function fecha(valor) {
  if (!valor) return "—";
  return new Date(valor).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function dinero(valor) {
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(valor || 0);
}

// para llenar un <input type="date"> con una fecha que viene del backend
export function paraInputFecha(valor) {
  return valor ? new Date(valor).toISOString().slice(0, 10) : "";
}

export const NOMBRES_ESTADO = {
  reservada: "Reservada",
  confirmada: "Confirmada",
  asistio: "Asistió",
  no_asistio: "No asistió",
  cancelada: "Cancelada",
  abierto: "Abierto",
  lleno: "Lleno",
  finalizado: "Finalizado",
  cancelado: "Cancelado"
};
