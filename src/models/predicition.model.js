const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema({
    dataId: { type: String, required: true },
    features: { type: [Number], required: true },
    featureCount: { type: Number, required: true },
    prediction: { type: Number, required: true },
    source: String,
    correlationId: String,
    latencyMs: { type: Number, required: true }
}, {
    timestamps: true,
    collection: "predictions"
});

module.exports = mongoose.model("Prediction", predictionSchema);