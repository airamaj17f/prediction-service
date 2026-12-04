require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./src/app");
const predictionService = require("./src/services/prediction.service");

const PORT = process.env.PORT || 3002;

async function iniciar() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Conectado a MongoDB");

    app.listen(PORT, async () => {
        console.log(`Servidor en http://localhost:${PORT}`);

        try {
            await predictionService.initModel();
        } catch (error) {
            console.error("Error al cargar el modelo:", error.message);
        }
    });
}

iniciar().catch(error => {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
});