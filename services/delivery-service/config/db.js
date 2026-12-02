const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB database connected successfully");
    } catch (err) {
        console.error("Database connection failed:", err);

        throw err;
    }
};

module.exports = connectDB;
