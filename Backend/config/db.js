const mongoose = require('mongoose');
const dns = require('dns');

// Fix for querySrv ECONNREFUSED issues in certain network environments
// This forces Node.js to use Google's Public DNS for SRV record resolution
try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (err) {
    console.warn('Could not set DNS servers, proceeding with default:', err.message);
}

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        // Provide more helpful error for DNS issues
        if (error.message.includes('querySrv ECONNREFUSED')) {
            console.error('\nHINT: This is a DNS error. Your network might be blocking MongoDB Atlas SRV records.');
            console.error('Try switching to a different network or use a standard connection string (not mongodb+srv).');
        }
        process.exit(1);
    }
};

module.exports = connectDB;
