import mongoose from "mongoose";

/* un recordatorio es un mensaje o una llamada que el asesor le hace a una reserva */
const recordatorioSchema = new mongoose.Schema({
    reserva: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reserva",
        required: true
    },

    tipo: {
        type: String,
        enum: ["mensaje", "llamada"],
        required: true
    },

    fecha_programada: {
        type: Date,
        required: true
    },

    enviado: {
        type: Boolean,
        default: false
    },

    /* lo que paso cuando se escribio o se llamo */
    resultado: {
        type: String,
        enum: ["pendiente", "confirmo", "no_contesto", "cancelo"],
        default: "pendiente"
    }
},
   {
    timestamps: true,
    versionKey: false
   }
);

const Recordatorio = mongoose.model("Recordatorio", recordatorioSchema, "recordatorios");

export default Recordatorio;
