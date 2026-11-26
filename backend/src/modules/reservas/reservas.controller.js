import mongoose from "mongoose";
import * as ReservasService from "./reservas.service.js";
import * as TalleresService from "../talleres/talleres.service.js";
import * as UsuariosService from "../usuarios/usuarios.service.js";
import * as RecordatoriosService from "../recordatorios/recordatorios.service.js";

const ESTADOS = ["reservada", "confirmada", "asistio", "no_asistio", "cancelada"];
const MEDIOS_PAGO = ["efectivo", "nequi", "daviplata"];

function idValido(id) {
    return mongoose.isValidObjectId(id);
}

export async function listarReservas(req, res) {
    try {
        /* filtros opcionales: /api/reservas/show?taller=ID&estado=confirmada */
        const filtro = {};
        if (req.query.taller) filtro.taller = req.query.taller;
        if (req.query.estudiante) filtro.estudiante = req.query.estudiante;
        if (req.query.estado) filtro.estado = req.query.estado;

        const reservas = await ReservasService.listarReservas(filtro);
        res.json({
            statusCode: 200,
            success: true,
            message: "Reservas listadas correctamente",
            data: reservas
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al listar las reservas",
        });
    }
}

export async function obtenerReservaPorId(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de reserva inválido",
            });
        }

        const reserva = await ReservasService.obtenerReservaPorId(id);
        if (!reserva) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Reserva no encontrada",
            });
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Reserva obtenida correctamente",
            data: reserva
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al obtener la reserva",
        });
    }
}

/*
  Body: { "taller": ID, "estudiante": ID, "amigo": ID (opcional) }
  Si viene "amigo" se crean 2 reservas unidas entre si (promo de pareja).
*/
export async function crearReserva(req, res) {
    try {
        const { taller, estudiante, amigo } = req.body;

        if (taller === undefined || estudiante === undefined) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "Los campos 'taller' y 'estudiante' son obligatorios",
            });
        }

        if (!idValido(taller) || !idValido(estudiante) || (amigo !== undefined && !idValido(amigo))) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "Algún ID (taller, estudiante o amigo) no es válido",
            });
        }

        if (amigo !== undefined && amigo === estudiante) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "El amigo no puede ser la misma persona que reserva",
            });
        }

        /* el taller tiene que existir y estar abierto */
        const tallerEncontrado = await TalleresService.obtenerTallerPorId(taller);
        if (!tallerEncontrado) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "El taller no existe",
            });
        }
        if (tallerEncontrado.estado !== "abierto") {
            return res.status(409).json({
                statusCode: 409,
                success: false,
                message: `El taller no está recibiendo reservas (está ${tallerEncontrado.estado})`,
            });
        }

        /* las personas tienen que existir */
        const personas = amigo !== undefined ? [estudiante, amigo] : [estudiante];
        for (const personaId of personas) {
            const persona = await UsuariosService.obtenerUsuarioPorId(personaId);
            if (!persona) {
                return res.status(404).json({
                    statusCode: 404,
                    success: false,
                    message: `El usuario ${personaId} no existe`,
                });
            }

            /* nadie puede tener 2 reservas activas en el mismo taller */
            const repetida = await ReservasService.buscarReservaActiva(taller, personaId);
            if (repetida) {
                return res.status(409).json({
                    statusCode: 409,
                    success: false,
                    message: `${persona.nombre_completo} ya tiene una reserva en este taller`,
                });
            }
        }

        /* revisamos que alcancen los cupos (1 o 2 segun si viene con amigo) */
        const ocupados = await ReservasService.contarReservasActivas(taller);
        const libres = tallerEncontrado.cupo_maximo - ocupados;
        if (libres < personas.length) {
            return res.status(409).json({
                statusCode: 409,
                success: false,
                message: `No hay cupos suficientes. Quedan ${libres}`,
            });
        }

        /* creamos la reserva (y la del amigo si viene) */
        const reserva = await ReservasService.crearReserva({ taller, estudiante });
        const creadas = [reserva];

        if (amigo !== undefined) {
            const reservaAmigo = await ReservasService.crearReserva({ taller, estudiante: amigo, reserva_amigo: reserva._id });
            reserva.reserva_amigo = reservaAmigo._id;
            await reserva.save();
            creadas.push(reservaAmigo);
        }

        /* a cada reserva se le programan sus recordatorios */
        for (const r of creadas) {
            await RecordatoriosService.crearRecordatoriosDeReserva(r._id, tallerEncontrado.fecha_inicio);
        }

        await ReservasService.actualizarEstadoTaller(taller);

        res.status(201).json({
            statusCode: 201,
            success: true,
            message: creadas.length === 2 ? "Reservas de pareja creadas correctamente" : "Reserva creada correctamente",
            data: creadas.length === 2 ? creadas : reserva
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al crear la reserva",
        });
    }
}

/*
  Sirve para cambiar el estado y para registrar el pago el dia del curso.
  Body (todo opcional): { "estado", "medio_pago", "valor_pagado", "fecha_pago" }
*/
export async function actualizarReserva(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de reserva inválido",
            });
        }

        const actual = await ReservasService.obtenerReservaPorId(id);
        if (!actual) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Reserva no encontrada",
            });
        }

        const { estado, medio_pago, valor_pagado, fecha_pago } = req.body;
        const cambios = {};
        let reactivando = false;

        if (estado !== undefined) {
            if (!ESTADOS.includes(estado)) {
                return res.status(400).json({
                    statusCode: 400,
                    success: false,
                    message: `El estado debe ser uno de estos: ${ESTADOS.join(", ")}`,
                });
            }

            /* si estaba cancelada y la vuelven a activar, tiene que haber cupo */
            reactivando = ["cancelada", "no_asistio"].includes(actual.estado) && ReservasService.ESTADOS_ACTIVOS.includes(estado);
            if (reactivando) {
                const ocupados = await ReservasService.contarReservasActivas(actual.taller._id);
                const taller = await TalleresService.obtenerTallerPorId(actual.taller._id);
                if (ocupados >= taller.cupo_maximo) {
                    return res.status(409).json({
                        statusCode: 409,
                        success: false,
                        message: "No se puede reactivar: el taller ya no tiene cupos",
                    });
                }
            }
            cambios.estado = estado;
        }

        /* registrar el pago (se hace en el lugar, el dia del curso) */
        if (medio_pago !== undefined) {
            if (!MEDIOS_PAGO.includes(medio_pago)) {
                return res.status(400).json({
                    statusCode: 400,
                    success: false,
                    message: `El medio de pago debe ser uno de estos: ${MEDIOS_PAGO.join(", ")}`,
                });
            }
            cambios.medio_pago = medio_pago;
            cambios.fecha_pago = fecha_pago ?? new Date();

            /* si no mandan el valor, se cobra segun si vino solo o con amigo */
            cambios.valor_pagado = valor_pagado ?? (actual.reserva_amigo ? actual.taller.precio_pareja : actual.taller.precio_individual);
        } else if (valor_pagado !== undefined) {
            cambios.valor_pagado = valor_pagado;
        }

        if (Object.keys(cambios).length === 0) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "No mandaste nada para actualizar (estado, medio_pago o valor_pagado)",
            });
        }

        const reserva = await ReservasService.actualizarReserva(id, cambios);

        /* si la volvieron a activar, se le programan otra vez los recordatorios */
        if (reactivando) {
            await RecordatoriosService.crearRecordatoriosDeReserva(id, actual.taller.fecha_inicio);
        }

        /* si se cancelo, ya no hay que recordarle nada */
        if (cambios.estado === "cancelada") {
            await RecordatoriosService.eliminarPendientesDeReserva(id);
        }

        await ReservasService.actualizarEstadoTaller(actual.taller._id);

        res.json({
            statusCode: 200,
            success: true,
            message: "Reserva actualizada correctamente",
            data: reserva
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al actualizar la reserva",
        });
    }
}

export async function eliminarReserva(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de reserva inválido",
            });
        }

        const reserva = await ReservasService.eliminarReserva(id);
        if (!reserva) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Reserva no encontrada",
            });
        }

        /* limpiamos lo que dependia de esa reserva */
        await RecordatoriosService.eliminarDeReserva(id);
        await ReservasService.quitarAmigo(id);
        await ReservasService.actualizarEstadoTaller(reserva.taller);

        res.json({
            statusCode: 200,
            success: true,
            message: "Reserva eliminada correctamente",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al eliminar la reserva",
        });
    }
}
