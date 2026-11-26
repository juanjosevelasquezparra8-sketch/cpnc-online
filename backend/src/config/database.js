import mongoose from "mongoose";

// usamos 127.0.0.1 y no "localhost" porque en Windows a veces Node no conecta con "localhost"
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/cpnc";

export async function conectarDB() {
    // si en 5 segundos no conecta, lanza el error (en vez de quedarse pegado)
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
}

export default mongoose;
