import { Router } from "express";

import {
    listarRecordatorios,
    obtenerRecordatorioPorId,
    crearRecordatorio,
    actualizarRecordatorio,
    eliminarRecordatorio
} from "./recordatorios.controller.js";

const router = Router();

router.get("/show/", listarRecordatorios);
router.get("/info/:id", obtenerRecordatorioPorId);
router.post("/create/", crearRecordatorio);
router.put("/update/:id", actualizarRecordatorio);
router.delete("/delete/:id", eliminarRecordatorio);

export default router;
