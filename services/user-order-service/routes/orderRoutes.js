
const express = require("express");

const auth = require("../middleware/auth");

const {
    createOrder,
    getOrders,
    getOrderById,
    cancelOrder
} = require("../controllers/orderController");

const router = express.Router();

// Protect all order routes
router.use(auth);

// Create a new order
router.post("/", createOrder);

// Get all orders of logged-in user
router.get("/", getOrders);

// Get a single order
router.get("/:id", getOrderById);

// Cancel an order
router.patch("/:id/cancel", cancelOrder);

module.exports = router;
