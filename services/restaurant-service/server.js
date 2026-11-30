require("dotenv").config()
const express = require("express");
const connectDB = require("./config/db")
const app = express();

const startServer = async () => {
    try {

        await connectDB();

        const PORT = process.env.PORT || 3001


        app.listen(PORT, () => {
            console.log("restuarant service server is running succesfully",PORT);
        })
    }
    catch (err) {
        console.log("failed to connect server", err)
    }
}

startServer();