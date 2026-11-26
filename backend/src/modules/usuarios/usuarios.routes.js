import { Router } from "express";

import {
    listarUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario
} from "./usuarios.controller.js";

const router = Router();

router.get("/show/", listarUsuarios);
router.get("/info/:id", obtenerUsuarioPorId);
router.post("/create/", crearUsuario);
router.put("/update/:id", actualizarUsuario);
router.delete("/delete/:id", eliminarUsuario);

export default router;
