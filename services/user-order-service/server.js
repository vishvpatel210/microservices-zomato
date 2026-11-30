require("dotenv").config()
const express = require("express");
const {connectDB,pool} = require("./config/db")
const {connectRabbitmq} = require("./rabbitmq/connection");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const app = express();
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/orders", orderRoutes);

const startServer = async () => {
    try {

        await connectDB();
        await connectRabbitmq();
        const PORT = process.env.PORT || 3001


        app.listen(PORT, () => {
            console.log("user service server is running succesfully",PORT);
        })
    }
    catch (err) {
        console.log("failed to connect server", err)
    }
}

startServer();