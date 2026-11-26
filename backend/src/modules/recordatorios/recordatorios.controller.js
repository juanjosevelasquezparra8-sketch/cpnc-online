import mongoose from "mongoose";
import * as RecordatoriosService from "./recordatorios.service.js";
import * as ReservasService from "../reservas/reservas.service.js";

const TIPOS = ["mensaje", "llamada"];
const RESULTADOS = ["pendiente", "confirmo", "no_contesto", "cancelo"];

function idValido(id) {
    return mongoose.isValidObjectId(id);
}

/*
  Filtros opcionales:
  /api/recordatorios/show?hoy=true        -> los que toca hacer hasta hoy y no se han hecho (la lista del asesor)
  /api/recordatorios/show?tipo=llamada
  /api/recordatorios/show?reserva=ID
*/
export async function listarRecordatorios(req, res) {
    try {
        const filtro = {};
        if (req.query.tipo) filtro.tipo = req.query.tipo;
        if (req.query.reserva) filtro.reserva = req.query.reserva;
        if (req.query.hoy === "true") {
            const finDeHoy = new Date();
            finDeHoy.setHours(23, 59, 59, 999);
            filtro.fecha_programada = { $lte: finDeHoy };
            filtro.enviado = false;
        }

        const recordatorios = await RecordatoriosService.listarRecordatorios(filtro);
        res.json({
            statusCode: 200,
            success: true,
            message: "Recordatorios listados correctamente",
            data: recordatorios
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al listar los recordatorios",
        });
    }
}

export async function obtenerRecordatorioPorId(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de recordatorio inválido",
            });
        }

        const recordatorio = await RecordatoriosService.obtenerRecordatorioPorId(id);
        if (!recordatorio) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Recordatorio no encontrado",
            });
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Recordatorio obtenido correctamente",
            data: recordatorio
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al obtener el recordatorio",
        });
    }
}

/* crear uno a mano (los normales se crean solos al hacer la reserva) */
export async function crearRecordatorio(req, res) {
    try {
        const { reserva, tipo, fecha_programada } = req.body;

        if (reserva === undefined || tipo === undefined || fecha_programada === undefined) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "Los campos 'reserva', 'tipo' y 'fecha_programada' son obligatorios",
            });
        }

        if (!idValido(reserva)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de reserva inválido",
            });
        }

        if (!TIPOS.includes(tipo)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "El tipo debe ser 'mensaje' o 'llamada'",
            });
        }

        if (isNaN(new Date(fecha_programada).getTime())) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "La fecha programada no es válida (usa formato 2026-12-01)",
            });
        }

        const existeReserva = await ReservasService.obtenerReservaPorId(reserva);
        if (!existeReserva) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "La reserva no existe",
            });
        }

        const recordatorio = await RecordatoriosService.crearRecordatorio({ reserva, tipo, fecha_programada });
        res.status(201).json({
            statusCode: 201,
            success: true,
            message: "Recordatorio creado correctamente",
            data: recordatorio
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al crear el recordatorio",
        });
    }
}

/*
  El asesor marca que ya escribio o llamo, y que respondio la persona.
  Body: { "resultado": "confirmo" | "no_contesto" | "cancelo", "enviado": true, "fecha_programada" }
  - confirmo -> la reserva pasa a "confirmada"
  - cancelo  -> la reserva pasa a "cancelada" y se libera el cupo
*/
export async function actualizarRecordatorio(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de recordatorio inválido",
            });
        }

        const actual = await RecordatoriosService.obtenerRecordatorioPorId(id);
        if (!actual) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Recordatorio no encontrado",
            });
        }

        const { resultado, enviado, fecha_programada } = req.body;
        const cambios = {};

        if (resultado !== undefined) {
            if (!RESULTADOS.includes(resultado)) {
                return res.status(400).json({
                    statusCode: 400,
                    success: false,
                    message: `El resultado debe ser uno de estos: ${RESULTADOS.join(", ")}`,
                });
            }
            cambios.resultado = resultado;
            if (resultado !== "pendiente") cambios.enviado = true; /* si ya hay resultado, es porque ya se hizo */
        }
        if (enviado !== undefined) cambios.enviado = Boolean(enviado);
        if (fecha_programada !== undefined) cambios.fecha_programada = fecha_programada;

        if (Object.keys(cambios).length === 0) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "No mandaste nada para actualizar (resultado, enviado o fecha_programada)",
            });
        }

        const recordatorio = await RecordatoriosService.actualizarRecordatorio(id, cambios);

        /* lo que contesto la persona cambia el estado de su reserva */
        const reserva = actual.reserva;
        if (reserva && resultado === "confirmo" && reserva.estado === "reservada") {
            await ReservasService.actualizarReserva(reserva._id, { estado: "confirmada" });
        }
        if (reserva && resultado === "cancelo" && reserva.estado !== "cancelada") {
            await ReservasService.actualizarReserva(reserva._id, { estado: "cancelada" });
            await RecordatoriosService.eliminarPendientesDeReserva(reserva._id);
            await ReservasService.actualizarEstadoTaller(reserva.taller._id);
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Recordatorio actualizado correctamente",
            data: recordatorio
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al actualizar el recordatorio",
        });
    }
}

export async function eliminarRecordatorio(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de recordatorio inválido",
            });
        }

        const recordatorio = await RecordatoriosService.eliminarRecordatorio(id);
        if (!recordatorio) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Recordatorio no encontrado",
            });
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Recordatorio eliminado correctamente",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al eliminar el recordatorio",
        });
    }
}
