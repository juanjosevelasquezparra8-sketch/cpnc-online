import mongoose from "mongoose";
import * as UsuariosService from "./usuarios.service.js";
import * as ReservasService from "../reservas/reservas.service.js";

// El controller recibe la peticion, revisa los datos y responde

const ROLES = ["admin", "asesor", "estudiante"];

/* revisa correo, contraseña y rol (cuando vienen). Devuelve el mensaje de error o null */
async function validarDatosOpcionales({ correo, password, rol }, idActual = null) {
    if (correo !== undefined && correo !== null && correo !== "") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) { /* algo@algo.algo */
            return "El correo no tiene un formato válido";
        }
        const existe = await UsuariosService.buscarUsuarioPorCorreo(correo);
        if (existe && String(existe._id) !== String(idActual)) {
            return "Ya existe un usuario con ese correo";
        }
    }
    if (password !== undefined && password.length < 8) {
        return "La contraseña debe tener mínimo 8 caracteres";
    }
    if (rol !== undefined && !ROLES.includes(rol)) {
        return `El rol debe ser uno de estos: ${ROLES.join(", ")}`;
    }
    return null;
}

// en Mongo los id no son numeros, son textos raros tipo "6720f1a2b3c4..."
// esta funcion revisa que el id tenga ese formato
function idValido(id) {
    return mongoose.isValidObjectId(id);
}

export async function listarUsuarios(req, res) {
    try {
        // se puede filtrar por rol: /api/usuarios/show?rol=asesor
        const usuarios = await UsuariosService.listarUsuarios(req.query.rol);
        res.json({
            statusCode: 200,
            success: true,
            message: "Usuarios listados correctamente",
            data: usuarios
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al listar usuarios",
        });
    }
}

export async function obtenerUsuarioPorId(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de usuario inválido",
            });
        }

        const usuario = await UsuariosService.obtenerUsuarioPorId(id);
        if (!usuario) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Usuario no encontrado",
            });
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Usuario obtenido correctamente",
            data: usuario
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al obtener el usuario",
        });
    }
}

export async function crearUsuario(req, res) {
    try {
        const { nombre_completo, telefono } = req.body;

        if (nombre_completo === undefined || telefono === undefined) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "Los campos 'nombre_completo' y 'telefono' son obligatorios",
            });
        }

        if (nombre_completo.length < 3 || nombre_completo.length > 150) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "El campo 'nombre_completo' debe tener entre 3 y 150 caracteres",
            });
        }

        const error = await validarDatosOpcionales(req.body);
        if (error) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: error,
            });
        }

        const usuario = await UsuariosService.crearUsuario(req.body);
        res.status(201).json({
            statusCode: 201,
            success: true,
            message: "Usuario creado correctamente",
            data: usuario
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al crear el usuario",
        });
    }
}

export async function actualizarUsuario(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de usuario inválido",
            });
        }

        const error = await validarDatosOpcionales(req.body, id);
        if (error) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: error,
            });
        }

        const usuario = await UsuariosService.actualizarUsuario(id, req.body);
        if (!usuario) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Usuario no encontrado",
            });
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Usuario actualizado correctamente",
            data: usuario
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al actualizar el usuario",
        });
    }
}

export async function eliminarUsuario(req, res) {
    const { id } = req.params;
    try {
        if (!idValido(id)) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "ID de usuario inválido",
            });
        }

        /* no se puede borrar si tiene reservas (se perderia el historial) */
        const reservas = await ReservasService.contarReservas({ estudiante: id });
        if (reservas > 0) {
            return res.status(409).json({
                statusCode: 409,
                success: false,
                message: "No se puede eliminar: el usuario tiene reservas",
            });
        }

        const usuario = await UsuariosService.eliminarUsuario(id);
        if (!usuario) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Usuario no encontrado",
            });
        }

        res.json({
            statusCode: 200,
            success: true,
            message: "Usuario eliminado correctamente",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al eliminar el usuario",
        });
    }
}
