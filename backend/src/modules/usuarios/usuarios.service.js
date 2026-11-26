import bcrypt from "bcryptjs";
import Usuario from "./usuarios.model.js";

// El service es el que habla con la base de datos

/* quita la contraseña antes de devolver el usuario */
function sinPassword(usuario) {
    if (!usuario) return usuario;
    const { password, ...resto } = usuario.toObject();
    return resto;
}

export async function listarUsuarios(rol) {
    // si nos mandan un rol, solo traemos esos (ej: solo asesores)
    const filtro = rol ? { rol } : {};
    return await Usuario.find(filtro).sort({ nombre_completo: 1 });
}

export async function obtenerUsuarioPorId(id) {
    return await Usuario.findById(id);
}

/* con conPassword trae tambien la contraseña (solo para el login) */
export async function buscarUsuarioPorCorreo(correo, conPassword = false) {
    const consulta = Usuario.findOne({ correo: correo.trim().toLowerCase() });
    return conPassword ? await consulta.select("+password") : await consulta;
}

/* cuantos usuarios hay con ese rol (para saber si ya existe un admin) */
export async function contarPorRol(rol) {
    return await Usuario.countDocuments({ rol });
}

export async function crearUsuario(datos) {
    /* si trae contraseña, se guarda encriptada */
    if (datos.password) datos.password = await bcrypt.hash(datos.password, 10);
    const usuario = await Usuario.create(datos);
    return sinPassword(usuario);
}

export async function actualizarUsuario(id, datos) {
    if (datos.password) datos.password = await bcrypt.hash(datos.password, 10);
    return await Usuario.findByIdAndUpdate(id, datos, { new: true, runValidators: true });
}

export async function eliminarUsuario(id) {
    return await Usuario.findByIdAndDelete(id);
}

export async function compararPassword(password, passwordEncriptada) {
    return await bcrypt.compare(password, passwordEncriptada);
}
