const express = require("express");

const deliveryPartnerRoutes = require("./routes/deliveryPartnerRoutes");
const deliveryRoutes = require("./routes/deliveryRoutes");

const app = express();

app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
    res.json({
        service: "delivery-service",
        status: "ok"
    });
});

app.use("/delivery-partners", deliveryPartnerRoutes);
app.use("/deliveries", deliveryRoutes);

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

module.exports = app;
