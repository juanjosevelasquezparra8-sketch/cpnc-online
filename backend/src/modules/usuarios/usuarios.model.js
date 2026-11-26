import mongoose from "mongoose";

// Molde de un usuario: admin, asesor o estudiante
const usuarioSchema = new mongoose.Schema({
    nombre_completo: { type: String, required: true, trim: true },
    telefono: { type: String, required: true, trim: true },
    correo: {
        type: String,
        trim: true,
        lowercase: true,
        unique: true,
        sparse: true       /* deja que varios usuarios no tengan correo, pero si lo tienen no se repite */
    },
    password: {
        type: String,
        select: false      /* la contraseña NO sale cuando se consulta el usuario */
    },
    rol: {
        type: String,
        enum: ["admin", "asesor", "estudiante"],
        default: "estudiante"
    }
}, { timestamps: true, versionKey: false }); // createdAt hace de fecha de registro

const Usuario = mongoose.model("Usuario", usuarioSchema, "usuarios");

export default Usuario;
