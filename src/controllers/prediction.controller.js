const Prediction = require("../models/prediction.model");
const predictionService = require("../services/prediction.service");
function health(req, res) {
    res.status(200).json({
        status: "ok",
        service: "prediction-service"
    });
}

function ready(req, res) {
    if (!predictionService.isReady()) {
        return res.status(503).json({
            ready: false,
            modelVersion: "v1.0",
            message: "Model is not ready"
        });
    }

    res.status(200).json({
        ready: true,
        modelVersion: "v1.0"
    });
}
// Consultar características
function getFeatures(req, res) {
res.json({
features: predictionService.getFeatures()
});
}
// Procesar petición de predicción
async function predict(req, res) {
    try {
        if (!predictionService.isReady()) {
            return res.status(503).json({ error: "Model is not ready" });
        }

        const { features, meta } = req.body || {};

        if (!meta || typeof meta.dataId !== "string" || !meta.dataId.trim()) {
            return res.status(400).json({ error: "Falta meta.dataId" });
        }

        if (meta.featureCount !== undefined && meta.featureCount !== 7) {
            return res.status(400).json({ error: "Se esperan 7 características" });
        }

        const inicio = Date.now();
        const prediction = await predictionService.predict(features);
        const latencyMs = Date.now() - inicio;

        const documento = await Prediction.create({
            dataId: meta.dataId,
            features,
            featureCount: features.length,
            prediction,
            source: meta.source,
            correlationId: meta.correlationId,
            latencyMs
        });

        return res.status(201).json({
            predictionId: documento._id,
            prediction: documento.prediction,
            timestamp: documento.createdAt,
            latencyMs: documento.latencyMs
        });
    } catch (error) {
        console.error(error);
        const status = error.status || 500;
        return res.status(status).json({
            error: status === 400 ? error.message : "Error al ejecutar o guardar la predicción"
        });
    }
}

module.exports = {
    health,
    ready,
    getFeatures,
    predict
};