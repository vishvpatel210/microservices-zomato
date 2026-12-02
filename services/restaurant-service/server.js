require("dotenv").config()

const express = require("express");
const connectDB = require("./config/db")
const restaurantRoutes = require("./routes/restaurantRoutes");
const foodRoutes = require("./routes/foodRoutes");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
    res.json({
        service: "restaurant-service",
        status: "ok"
    });
});

app.use("/restaurants", restaurantRoutes);
app.use("/foods", foodRoutes);

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 3000

        app.listen(PORT, () => {
            console.log("restaurant service server is running succesfully", PORT);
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
