const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Use MONGODB_ALTAS_URL as primary, fall back to MONGO_URI (local) if not available
        const mongoURI = process.env.MONGODB_ATLAS_URL || process.env.MONGO_URI;
        const conn = await mongoose.connect(mongoURI);

        if (process.env.MONGODB_ATLAS_URL) {
            console.log('몽고디비 연결 성공 (MongoDB Atlas)');
        } else {
            console.log('몽고디비 연결 성공 (로컬)');
        }
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
