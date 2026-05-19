require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');
const { startSimulator } = require('./simulator/industrialGen');
const { summarizeAlarms } = require('./services/geminiService');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST"] } });

app.use(cors());
app.use(express.json());

connectDB();

let recentAlarms = [];

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: "Online", platform: "ABB Sentinel Core" });
});

app.get('/api/ai-diagnostic', async (req, res) => {
    if (recentAlarms.length === 0) {
        return res.json({ diagnosis: "All systems running optimally. Monitoring live operations..." });
    }
    const diagnosis = await summarizeAlarms(recentAlarms);
    res.json({ diagnosis });
});

io.on('connection', (socket) => {
    console.log(`[CONNECTED] Interface terminal linked to Core: ${socket.id}`);

    socket.on('telemetry_stream', (data) => {
        io.emit('ui_telemetry', data);
    });

    socket.on('alarm_trigger', (alarm) => {
        recentAlarms.unshift(alarm);
        if (recentAlarms.length > 5) recentAlarms.pop(); 
        io.emit('ui_alarm', alarm);
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`[SYSTEM READY] Enterprise engine booting on Port ${PORT}`);
    startSimulator(PORT);
});