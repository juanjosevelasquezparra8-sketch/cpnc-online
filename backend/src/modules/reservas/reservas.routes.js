import { Router } from "express";

import {
    listarReservas,
    obtenerReservaPorId,
    crearReserva,
    actualizarReserva,
    eliminarReserva
} from "./reservas.controller.js";

const router = Router();

router.get("/show/", listarReservas);
router.get("/info/:id", obtenerReservaPorId);
router.post("/create/", crearReserva);
router.put("/update/:id", actualizarReserva);
router.delete("/delete/:id", eliminarReserva);

export default router;
