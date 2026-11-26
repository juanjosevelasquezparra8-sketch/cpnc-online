import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes.js";
import talleresRoutes from "./modules/talleres/talleres.routes.js";
import usuariosRoutes from "./modules/usuarios/usuarios.routes.js";
import reservasRoutes from "./modules/reservas/reservas.routes.js";
import recordatoriosRoutes from "./modules/recordatorios/recordatorios.routes.js";
import { verificarToken } from "./middlewares/auth.middleware.js";

const app = express();

app.use(cors());          /* deja que el frontend (React) le pida datos a la API */
app.use(express.json());  /* Middleware para leer el JSON que llega en el body */

/* login y registro: no necesitan token */
app.use("/api/auth", authRoutes);

/* los 4 CRUD: necesitan token (primero hay que iniciar sesion) */
app.use("/api/talleres", verificarToken, talleresRoutes);
app.use("/api/usuarios", verificarToken, usuariosRoutes);
app.use("/api/reservas", verificarToken, reservasRoutes);
app.use("/api/recordatorios", verificarToken, recordatoriosRoutes);

app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        success: true,
        message: "API functioning correctly",
        version: "1.0.0"
    });
});

export default app;
