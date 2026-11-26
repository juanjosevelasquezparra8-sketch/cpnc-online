/*
  Carga datos de prueba en la base: talleres en Medellin, Bogota y Pereira (fines de semana),
  10 usuarios, algunas reservas para que se vean cupos ocupados
  y unos recordatorios para HOY (para que se vea la lista del asesor).
  - NO borra nada y NO toca al admin.
  - Si se corre dos veces no repite datos (revisa antes de crear).
  Se corre con:  npm run seed
*/
import { conectarDB } from "../src/config/database.js";
import mongoose from "mongoose";
import Taller from "../src/modules/talleres/talleres.model.js";
import Usuario from "../src/modules/usuarios/usuarios.model.js";
import * as UsuariosService from "../src/modules/usuarios/usuarios.service.js";
import * as ReservasService from "../src/modules/reservas/reservas.service.js";
import * as RecordatoriosService from "../src/modules/recordatorios/recordatorios.service.js";
import Recordatorio from "../src/modules/recordatorios/recordatorios.model.js";
import Reserva from "../src/modules/reservas/reservas.model.js";

const HORARIOS = [
    { hora_inicio: "08:00", hora_fin: "12:00", cupo_maximo: 20 },  /* horario A */
    { hora_inicio: "13:00", hora_fin: "17:00", cupo_maximo: 20 },  /* horario B */
    { hora_inicio: "18:00", hora_fin: "22:00", cupo_maximo: 15 }   /* horario C */
];

/* cada ciudad un fin de semana (sabado y domingo) */
const CIUDADES = [
    { ciudad: "Medellín", lugar: "Hotel Dann Carlton", direccion: "Cra. 43A #7-50, El Poblado", fecha_inicio: "2026-12-05", fecha_fin: "2026-12-06" },
    { ciudad: "Bogotá", lugar: "Hotel Tequendama", direccion: "Cra. 10 #26-21", fecha_inicio: "2026-12-12", fecha_fin: "2026-12-13" },
    { ciudad: "Pereira", lugar: "Hotel Movich", direccion: "Cra. 13 #15-73", fecha_inicio: "2026-12-19", fecha_fin: "2026-12-20" }
];

/* 10 usuarios: 9 estudiantes y 1 asesor (ninguno admin) */
const USUARIOS = [
    { nombre_completo: "Carlos Andrés Restrepo", telefono: "3104567821", correo: "carlos.restrepo@correo.com", rol: "estudiante" },
    { nombre_completo: "María Fernanda Ospina", telefono: "3157894512", correo: "maria.ospina@correo.com", rol: "estudiante" },
    { nombre_completo: "Jhon Fredy Cardona", telefono: "3002345698", correo: "jhon.cardona@correo.com", rol: "estudiante" },
    { nombre_completo: "Luisa Fernanda Gómez", telefono: "3216549873", correo: "luisa.gomez@correo.com", rol: "estudiante" },
    { nombre_completo: "Andrés Felipe Zuluaga", telefono: "3128765432", correo: "andres.zuluaga@correo.com", rol: "estudiante" },
    { nombre_completo: "Diana Marcela Ríos", telefono: "3014567890", correo: "diana.rios@correo.com", rol: "estudiante" },
    { nombre_completo: "Sebastián Henao", telefono: "3187654321", correo: "sebastian.henao@correo.com", rol: "estudiante" },
    { nombre_completo: "Paola Andrea Castaño", telefono: "3045678123", correo: "paola.castano@correo.com", rol: "estudiante" },
    { nombre_completo: "Jorge Iván Mejía", telefono: "3112233445", correo: "jorge.mejia@correo.com", rol: "estudiante" },
    { nombre_completo: "Sandra Milena Arango", telefono: "3209876543", correo: "sandra.arango@correo.com", rol: "asesor" }
];
const PASSWORD = "Prueba2026!"; /* la misma para todos los de prueba */

/* reservas: [ciudad, horario (0=A 1=B 2=C), estudiante, amigo opcional] */
const RESERVAS = [
    ["Medellín", 0, 0, 1],   /* pareja */
    ["Medellín", 0, 2],
    ["Medellín", 0, 3],
    ["Medellín", 1, 4, 5],   /* pareja */
    ["Medellín", 2, 6],
    ["Bogotá", 0, 7],
    ["Bogotá", 1, 8, 0],     /* pareja */
    ["Bogotá", 1, 3],
    ["Pereira", 0, 1],
    ["Pereira", 0, 2, 6],    /* pareja */
    ["Pereira", 2, 5]
];

async function crearTalleres() {
    const talleres = {};
    for (const c of CIUDADES) {
        talleres[c.ciudad] = [];
        for (const h of HORARIOS) {
            let taller = await Taller.findOne({ ciudad: c.ciudad, fecha_inicio: c.fecha_inicio, hora_inicio: h.hora_inicio });
            if (!taller) {
                taller = await Taller.create({ ...c, ...h, precio_individual: 350000, precio_pareja: 300000 });
                console.log(`  + Taller ${c.ciudad} ${h.hora_inicio}`);
            }
            talleres[c.ciudad].push(taller);
        }
    }
    return talleres;
}

async function crearUsuarios() {
    const usuarios = [];
    for (const u of USUARIOS) {
        let usuario = await Usuario.findOne({ correo: u.correo });
        if (!usuario) {
            usuario = await UsuariosService.crearUsuario({ ...u, password: PASSWORD });
            console.log(`  + Usuario ${u.nombre_completo} (${u.rol})`);
        }
        usuarios.push(usuario);
    }
    return usuarios;
}

async function crearReservas(talleres, usuarios) {
    for (const [ciudad, horario, iEst, iAmigo] of RESERVAS) {
        const taller = talleres[ciudad][horario];
        const estudiante = usuarios[iEst];
        if (await ReservasService.buscarReservaActiva(taller._id, estudiante._id)) continue; /* ya existe */

        const reserva = await ReservasService.crearReserva({ taller: taller._id, estudiante: estudiante._id });
        const creadas = [reserva];

        if (iAmigo !== undefined) {
            const amigo = usuarios[iAmigo];
            const reservaAmigo = await ReservasService.crearReserva({ taller: taller._id, estudiante: amigo._id, reserva_amigo: reserva._id });
            reserva.reserva_amigo = reservaAmigo._id;
            await reserva.save();
            creadas.push(reservaAmigo);
        }

        for (const r of creadas) {
            await RecordatoriosService.crearRecordatoriosDeReserva(r._id, taller.fecha_inicio);
        }
        await ReservasService.actualizarEstadoTaller(taller._id);
        console.log(`  + Reserva ${ciudad} horario ${"ABC"[horario]} (${creadas.length === 2 ? "pareja" : "individual"})`);
    }
}

/* recordatorios para hoy: se reparten entre las primeras reservas activas */
async function crearRecordatoriosDeHoy() {
    const hoy = new Date();
    hoy.setUTCHours(0, 0, 0, 0);
    const manana = new Date(hoy.getTime() + 24 * 60 * 60 * 1000);

    const reservas = await Reserva.find({ estado: { $in: ["reservada", "confirmada"] } }).sort({ createdAt: 1 }).limit(6);
    const tipos = ["llamada", "mensaje", "llamada", "mensaje", "llamada", "mensaje"];

    for (const [i, reserva] of reservas.entries()) {
        /* si ya tiene uno para hoy, no se repite */
        const yaExiste = await Recordatorio.findOne({ reserva: reserva._id, fecha_programada: { $gte: hoy, $lt: manana } });
        if (yaExiste) continue;

        await RecordatoriosService.crearRecordatorio({ reserva: reserva._id, tipo: tipos[i], fecha_programada: hoy });
        console.log(`  + Recordatorio para hoy (${tipos[i]})`);
    }
}

try {
    await conectarDB();
    console.log("Conectado. Cargando datos de prueba...");
    const talleres = await crearTalleres();
    const usuarios = await crearUsuarios();
    await crearReservas(talleres, usuarios);
    await crearRecordatoriosDeHoy();
    console.log("Listo. Contraseña de los usuarios de prueba:", PASSWORD);
} catch (error) {
    console.error("Error cargando los datos:", error.message);
} finally {
    await mongoose.disconnect();
}
