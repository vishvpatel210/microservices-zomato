require("dotenv").config()
const express = require("express");
const {connectDB} = require("./config/db")
const {connectRabbitmq} = require("./rabbitmq/connection");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const app = express();
app.use(express.json({ limit: "1mb" }));

app.use("/auth", authRoutes);
app.use("/orders", orderRoutes);

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

const validateEnv = () => {
    const invalid = [];

    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes("replace_with")) {
        invalid.push("JWT_SECRET");
    }

    if (!process.env.DB_PASSWORD || process.env.DB_PASSWORD.includes("replace_with")) {
        invalid.push("DB_PASSWORD");
    }

    if (invalid.length > 0) {
        throw new Error(`Invalid or missing environment variables: ${invalid.join(", ")}`);
    }
};

const startServer = async () => {
    try {
        validateEnv();

        await connectDB();
        await connectRabbitmq();
        const PORT = process.env.PORT || 3001


        app.listen(PORT, () => {
            console.log("user service server is running succesfully",PORT);
        })
    }
    catch (err) {
        console.error("failed to connect server", err)

        process.exit(1);
    }
}

if (require.main === module) {
    startServer();
}

module.exports = app;