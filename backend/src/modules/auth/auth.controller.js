import * as AuthService from "./auth.service.js";
import * as UsuariosService from "../usuarios/usuarios.service.js";

/* crear cuenta: queda como estudiante (el primero que se registra, si no hay admin, queda como admin) */
export async function registrar(req, res) {
    try {
        const { nombre_completo, telefono, correo, password } = req.body;

        if (!nombre_completo || !telefono || !correo || !password) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "Los campos 'nombre_completo', 'telefono', 'correo' y 'password' son obligatorios"
            });
        }

        if (nombre_completo.trim().length < 3 || nombre_completo.trim().length > 150) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "El campo 'nombre_completo' debe tener entre 3 y 150 caracteres"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "El correo no tiene un formato válido"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "La contraseña debe tener mínimo 8 caracteres"
            });
        }

        const existe = await UsuariosService.buscarUsuarioPorCorreo(correo);
        if (existe) {
            return res.status(409).json({
                statusCode: 409,
                success: false,
                message: "Ya existe un usuario con ese correo"
            });
        }

        const hayAdmin = await UsuariosService.contarPorRol("admin");
        const rol = hayAdmin > 0 ? "estudiante" : "admin";

        const usuario = await UsuariosService.crearUsuario({ nombre_completo, telefono, correo, password, rol });
        res.status(201).json({
            statusCode: 201,
            success: true,
            message: "Usuario registrado correctamente",
            data: usuario
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al registrar el usuario"
        });
    }
}

/* iniciar sesion: si correo y contraseña estan bien, devuelve el token */
export async function login(req, res) {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                statusCode: 400,
                success: false,
                message: "Los campos 'correo' y 'password' son obligatorios"
            });
        }

        const usuario = await UsuariosService.buscarUsuarioPorCorreo(correo, true);

        /* mismo mensaje si no existe o si la contraseña esta mal, asi no se dan pistas */
        const passwordCorrecta = usuario?.password ? await UsuariosService.compararPassword(password, usuario.password) : false;
        if (!usuario || !passwordCorrecta) {
            return res.status(401).json({
                statusCode: 401,
                success: false,
                message: "Correo o contraseña incorrectos"
            });
        }

        const token = AuthService.generarToken(usuario);
        res.json({
            statusCode: 200,
            success: true,
            message: "Inicio de sesión correcto",
            data: {
                token,
                usuario: { _id: usuario._id, nombre_completo: usuario.nombre_completo, correo: usuario.correo, rol: usuario.rol }
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al iniciar sesión"
        });
    }
}

/* datos del usuario que tiene la sesion iniciada (sale del token) */
export async function perfil(req, res) {
    try {
        const usuario = await UsuariosService.obtenerUsuarioPorId(req.usuario.id);
        if (!usuario) {
            return res.status(404).json({
                statusCode: 404,
                success: false,
                message: "Usuario no encontrado"
            });
        }
        res.json({
            statusCode: 200,
            success: true,
            message: "Perfil obtenido correctamente",
            data: usuario
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            statusCode: 500,
            success: false,
            message: "Error al obtener el perfil"
        });
    }
}
