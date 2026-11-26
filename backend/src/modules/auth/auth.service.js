import jwt from "jsonwebtoken";

/* crea el token con el id, el correo y el rol; dura lo que diga JWT_EXPIRES_IN */
export function generarToken(usuario) {
    return jwt.sign(
        { id: usuario._id, correo: usuario.correo, rol: usuario.rol },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
    );
}
