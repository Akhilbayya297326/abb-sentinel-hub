const ioClient = require('socket.io-client');

const startSimulator = (port) => {
    const socket = ioClient(`http://localhost:${port}`);
    const machines = ['Boiler_01', 'Turbine_A', 'Conveyor_04', 'Generator_X'];

    console.log('[SIMULATOR] Industrial Hardware Loops running smoothly.');

    setInterval(() => {
        const machine = machines[Math.floor(Math.random() * machines.length)];
        const temp = Math.floor(Math.random() * (130 - 60 + 1)) + 60; 

        let status = 'Optimal';
        if (temp > 115) status = 'Critical';
        else if (temp > 95) status = 'Warning';

        socket.emit('telemetry_stream', {
            machineId: machine,
            type: 'Temperature',
            value: temp,
            unit: '°C',
            status,
            timestamp: new Date()
        });

        if (status === 'Critical') {
            socket.emit('alarm_trigger', {
                machineId: machine,
                sensorType: 'Temperature',
                severity: 'Critical',
                message: `Thermal thresholds breached. System core registered dangerous spike at ${temp}°C. Immediate emergency cooling cycle required.`,
                timestamp: new Date()
            });
        }
    }, 2000); 
};

module.exports = { startSimulator };