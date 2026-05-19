const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
    machineId: { type: String, required: true },
    type: { type: String, required: true }, 
    value: { type: Number, required: true },
    unit: { type: String, required: true },
    status: { type: String, enum: ['Optimal', 'Warning', 'Critical'], default: 'Optimal' },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Sensor', sensorSchema);