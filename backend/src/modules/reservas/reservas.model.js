import mongoose from 'mongoose';

const reservaSchema = new mongoose.Schema({
    taller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Taller",
        required: true
    },

    estudiante: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    },

    reserva_amigo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reserva",
        default: null      /* solo se llena si vino con la promo de pareja */
    },

    estado: {
        type: String,
        enum: ["reservada", "confirmada", "asistio", "no_asistio", "cancelada"],
        default: "reservada"
    },

    /* el pago se registra el dia del curso, en el lugar */
    fecha_pago: {
        type: Date,
        default: null
    },

    medio_pago: {
        type: String,
        enum: ["efectivo", "nequi", "daviplata", null],
        default: null
    },

    valor_pagado: {
        type: Number,
        default: 0,
        min: 0
    }
},
   {
    timestamps: true,   /* createdAt es la fecha de la reserva */
    versionKey: false
   }
);

const Reserva = mongoose.model("Reserva", reservaSchema, "reservas");

export default Reserva;
