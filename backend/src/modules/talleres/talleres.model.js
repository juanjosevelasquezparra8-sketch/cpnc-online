import mongoose from "mongoose";

// Molde de un taller. Cada horario (A, B o C) es un taller aparte.
const tallerSchema = new mongoose.Schema({
    ciudad: { type: String, required: true },
    lugar: { type: String, required: true },
    direccion: { type: String },
    fecha_inicio: { type: Date, required: true },
    fecha_fin: { type: Date, required: true },
    hora_inicio: { type: String, required: true }, // ej: "08:00"
    hora_fin: { type: String, required: true },    // ej: "12:00"
    cupo_maximo: { type: Number, required: true },
    precio_individual: { type: Number, required: true },
    precio_pareja: { type: Number, required: true }, // lo que paga CADA uno con la promo
    estado: {
        type: String,
        enum: ["abierto", "lleno", "finalizado", "cancelado"],
        default: "abierto"
    }
}, { timestamps: true, versionKey: false }); // timestamps agrega solito createdAt y updatedAt

// el tercer dato es el nombre de la coleccion en MongoDB
const Taller = mongoose.model("Taller", tallerSchema, "talleres");

export default Taller;
