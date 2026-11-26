import Recordatorio from "./recordatorios.model.js";

const UN_DIA = 24 * 60 * 60 * 1000; /* un dia en milisegundos */

/* trae la reserva y, dentro de ella, el estudiante y el taller */
const POPULATE_RESERVA = {
    path: "reserva",
    select: "estado taller estudiante",
    populate: [
        { path: "estudiante", select: "nombre_completo telefono" },
        { path: "taller", select: "ciudad lugar fecha_inicio hora_inicio" }
    ]
};

export async function listarRecordatorios(filtro) {
    return await Recordatorio.find(filtro).populate(POPULATE_RESERVA).sort({ fecha_programada: 1 });
}

export async function obtenerRecordatorioPorId(id) {
    return await Recordatorio.findById(id).populate(POPULATE_RESERVA);
}

export async function crearRecordatorio(datos) {
    return await Recordatorio.create(datos);
}

/*
  Cuando se hace una reserva se programan solos:
  - mensaje 4 dias antes del curso
  - mensaje 1 dia antes
  - llamada 1 dia antes (para confirmar asistencia)
  Si alguno ya paso (porque reservo muy cerca del curso), ese no se crea.
  Los de hoy si se crean, para que salgan en la lista del asesor.
*/
export async function crearRecordatoriosDeReserva(reservaId, fechaInicio) {
    const inicio = new Date(fechaInicio).getTime();
    const inicioDeHoy = new Date();
    inicioDeHoy.setUTCHours(0, 0, 0, 0); /* las fechas se guardan en UTC */

    const programados = [
        { tipo: "mensaje", fecha_programada: new Date(inicio - 4 * UN_DIA) },
        { tipo: "mensaje", fecha_programada: new Date(inicio - UN_DIA) },
        { tipo: "llamada", fecha_programada: new Date(inicio - UN_DIA) }
    ].filter((r) => r.fecha_programada.getTime() >= inicioDeHoy.getTime());

    const datos = programados.map((r) => ({ ...r, reserva: reservaId }));
    return await Recordatorio.insertMany(datos);
}

export async function actualizarRecordatorio(id, datos) {
    return await Recordatorio.findByIdAndUpdate(id, datos, { new: true, runValidators: true }).populate(POPULATE_RESERVA);
}

export async function eliminarRecordatorio(id) {
    return await Recordatorio.findByIdAndDelete(id);
}

/* borra los recordatorios que aun no se han hecho (cuando la reserva se cancela) */
export async function eliminarPendientesDeReserva(reservaId) {
    await Recordatorio.deleteMany({ reserva: reservaId, enviado: false });
}

/* borra todos los recordatorios de una reserva (cuando la reserva se elimina) */
export async function eliminarDeReserva(reservaId) {
    await Recordatorio.deleteMany({ reserva: reservaId });
}
