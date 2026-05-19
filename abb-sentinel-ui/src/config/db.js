const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Connected with a timeout configuration to prevent system freezing if local Mongo isn't running
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 3000 
        });
        console.log(`[DATABASE] MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.log(`[DATABASE WARNING] Local MongoDB not running. Operating via Memory Caches.`);
    }
};

module.exports = connectDB;