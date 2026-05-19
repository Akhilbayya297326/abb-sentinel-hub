const mongoose = require('mongoose');

const alarmSchema = new mongoose.Schema({
    machineId: { type: String, required: true },
    sensorType: { type: String, required: true },
    severity: { type: String, enum: ['Info', 'Warning', 'Critical'], required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alarm', alarmSchema);