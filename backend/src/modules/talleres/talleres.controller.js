import mongoose from "mongoose";
import * as TalleresService from "./talleres.service.js";
import * as ReservasService from "../reservas/reservas.service.js";

/* le agrega al taller cuantos cupos le quedan (no se guarda, se calcula) */
async function conCupos(taller) {
    const ocupados = await ReservasService.contarReservasActivas(taller._id);
    return { ...taller.toObject(), cupos_ocupados: ocupados, cupos_disponibles: Math.max(taller.cupo_maximo - ocupados, 0) };
}

// El controller recibe la peticion, revisa los datos y responde

const CAMPOS_OBLIGATORIOS = [
    "ciudad", "lugar", "fecha_inicio", "fecha_fin",
    "hora_inicio", "hora_fin", "cupo_maximo", "precio_individual", "precio_pareja"
];

// en Mongo los id no son numeros, son textos raros tipo "6720f1a2b3c4..."
// esta funcion revisa que el id tenga ese formato
function idValido(id) {
    return mongoose.isValidObjectId(id);
}

export async function listarTalleres(req, res) {
    try {
        const lista = await TalleresService.listarTalleres();
        const talleres = await Promise.all(lista.map(conCupos)); /* a cada taller le sumamos sus cupos */
        res.json({
            statusCode: 200,
            success: true,
            message: "Talleres listados correctamente",
            data: talleres
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al listar talleres",
        });
    }
}

export async function obtenerTallerPorId(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de taller inválido",
            });
        }

        const taller = await TalleresService.obtenerTallerPorId(id);
        if (!taller) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Taller no encontrado",
            });
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Taller obtenido correctamente",
            data: await conCupos(taller)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al obtener el taller",
        });
    }
}

export async function crearTaller(req, res) {
    try {
        // revisamos que no falte ningun campo obligatorio
        const faltantes = CAMPOS_OBLIGATORIOS.filter((campo) => req.body[campo] === undefined);
        if (faltantes.length > 0) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: `Faltan campos obligatorios: ${faltantes.join(", ")}`,
            });
        }

        if (Number(req.body.cupo_maximo) <= 0) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "El cupo máximo debe ser mayor a 0",
            });
        }

        const taller = await TalleresService.crearTaller(req.body);
        res.status(201).json({
            statusCode: 201,
            success: true,
            message: "Taller creado correctamente",
            data: taller
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al crear el taller",
        });
    }
}

export async function actualizarTaller(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de taller inválido",
            });
        }

        const taller = await TalleresService.actualizarTaller(id, req.body);
        if (!taller) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Taller no encontrado",
            });
        }

        await ReservasService.actualizarEstadoTaller(id); /* si cambio el cupo, puede pasar a lleno o abierto */

        res.json({
            statusCode: 200,
            success: true,
            message: "Taller actualizado correctamente",
            data: taller
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al actualizar el taller",
        });
    }
}

export async function eliminarTaller(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de taller inválido",
            });
        }

        /* no se puede borrar un taller que ya tiene reservas */
        const reservas = await ReservasService.contarReservas({ taller: id });
        if (reservas > 0) {
            return res.status(409).json({
                statusCode: 409,
                success: false,
                message: "No se puede eliminar: el taller tiene reservas (mejor cámbialo a 'cancelado')",
            });
        }

        const taller = await TalleresService.eliminarTaller(id);
        if (!taller) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Taller no encontrado",
            });
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Taller eliminado correctamente",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al eliminar el taller",
        });
    }
}
