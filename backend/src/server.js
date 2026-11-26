import app from "./app.js";
import { conectarDB } from "./config/database.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "localhost";
const APP_NAME = process.env.APP_NAME || "CPNC Online API";

async function startServer() {
    try {
        // primero conectar MongoDB
        await conectarDB();
        console.log("Database connection established successfully.");

        app.listen(PORT, HOST, () => {
            console.log(`server running on http://${HOST}:${PORT} (${APP_NAME})`);
        });
    } catch (error) {
        console.error("Error al conectar a la base de datos (revisa que MongoDB este prendido en Compass):", error.message);
    }
}

startServer();
