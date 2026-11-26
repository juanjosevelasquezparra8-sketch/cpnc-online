import { Router } from "express";

import {
    listarTalleres,
    obtenerTallerPorId,
    crearTaller,
    actualizarTaller,
    eliminarTaller
} from "./talleres.controller.js";

const router = Router();

router.get("/show/", listarTalleres);
router.get("/info/:id", obtenerTallerPorId);
router.post("/create/", crearTaller);
router.put("/update/:id", actualizarTaller);
router.delete("/delete/:id", eliminarTaller);

export default router;
