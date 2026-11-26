import jwt from "jsonwebtoken";

/*
  Va ANTES de las rutas protegidas. Revisa que la peticion traiga:
      Authorization: Bearer EL_TOKEN
  Si esta bien deja pasar, si no responde 401.
*/
export function verificarToken(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({
            statusCode: 401,
            success: false,
            message: "No hay token, primero inicia sesión"
        });
    }

    const token = header.split(" ")[1]; /* quitamos la palabra "Bearer" */

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET); /* si es falso o vencio, salta al catch */
        next(); /* todo bien, que siga a la ruta */
    } catch (error) {
        return res.status(401).json({
            statusCode: 401,
            success: false,
            message: "Token inválido o vencido, vuelve a iniciar sesión"
        });
    }
}
