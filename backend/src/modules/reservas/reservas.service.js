import Reserva from "./reservas.model.js";
import Taller from "../talleres/talleres.model.js";

/* estas reservas son las que ocupan cupo (las canceladas y no_asistio no) */
export const ESTADOS_ACTIVOS = ["reservada", "confirmada", "asistio"];

/* datos que trae populate del taller y del estudiante */
const DATOS_TALLER = "ciudad lugar fecha_inicio fecha_fin hora_inicio hora_fin precio_individual precio_pareja";
const DATOS_ESTUDIANTE = "nombre_completo telefono correo";

export async function listarReservas(filtro) {
    return await Reserva.find(filtro)
        .populate("taller", DATOS_TALLER)
        .populate("estudiante", DATOS_ESTUDIANTE)
        .sort({ createdAt: -1 });  /* la mas nueva primero */
}

export async function obtenerReservaPorId(id) {
    return await Reserva.findById(id)
        .populate("taller", DATOS_TALLER)
        .populate("estudiante", DATOS_ESTUDIANTE);
}

/* cuantos cupos estan ocupados en un taller */
export async function contarReservasActivas(tallerId) {
    return await Reserva.countDocuments({ taller: tallerId, estado: { $in: ESTADOS_ACTIVOS } });
}

/* revisa si esa persona ya tiene una reserva activa en ese taller */
export async function buscarReservaActiva(tallerId, estudianteId) {
    return await Reserva.findOne({ taller: tallerId, estudiante: estudianteId, estado: { $in: ESTADOS_ACTIVOS } });
}

/* cuenta todas las reservas de un taller o de un usuario (para no dejar borrarlos si tienen) */
export async function contarReservas(filtro) {
    return await Reserva.countDocuments(filtro);
}

export async function crearReserva(datos) {
    return await Reserva.create(datos);
}

export async function actualizarReserva(id, datos) {
    return await Reserva.findByIdAndUpdate(id, datos, { new: true, runValidators: true })
        .populate("taller", DATOS_TALLER)
        .populate("estudiante", DATOS_ESTUDIANTE);
}

export async function eliminarReserva(id) {
    return await Reserva.findByIdAndDelete(id);
}

/* si se borra una reserva de pareja, a la otra se le quita el enlace */
export async function quitarAmigo(reservaId) {
    await Reserva.updateMany({ reserva_amigo: reservaId }, { reserva_amigo: null });
}

/* pone el taller en "lleno" o "abierto" segun los cupos ocupados */
export async function actualizarEstadoTaller(tallerId) {
    const taller = await Taller.findById(tallerId);
    if (!taller || !["abierto", "lleno"].includes(taller.estado)) return; /* finalizado o cancelado no se tocan */

    const ocupados = await contarReservasActivas(tallerId);
    taller.estado = ocupados >= taller.cupo_maximo ? "lleno" : "abierto";
    await taller.save();
}
