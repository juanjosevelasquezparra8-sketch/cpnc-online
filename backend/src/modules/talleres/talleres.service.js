import Taller from "./talleres.model.js";

// El service es el que habla con la base de datos (como las consultas SQL de clase)

export async function listarTalleres() {
    // .sort ordena por fecha: el mas cercano primero (1 = ascendente)
    return await Taller.find().sort({ fecha_inicio: 1 });
}

export async function obtenerTallerPorId(id) {
    return await Taller.findById(id);
}

export async function crearTaller(datos) {
    return await Taller.create(datos);
}

export async function actualizarTaller(id, datos) {
    // new: true -> devuelve el taller ya cambiado
    // runValidators: true -> revisa que los datos nuevos cumplan el molde
    return await Taller.findByIdAndUpdate(id, datos, { new: true, runValidators: true });
}

export async function eliminarTaller(id) {
    return await Taller.findByIdAndDelete(id);
}
