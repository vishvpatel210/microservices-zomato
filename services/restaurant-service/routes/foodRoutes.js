
const express = require("express");

const {
    createFood,
    getFoods,
    getFoodsByRestaurant,
    getFoodById,
    updateFood,
    deleteFood
} = require("../controllers/foodController");

const router = express.Router();

// Create food
router.post("/", createFood);

// Get all foods
router.get("/", getFoods);

// Get foods by restaurant
router.get("/restaurant/:restaurantId", getFoodsByRestaurant);

// Get food by ID
router.get("/:id", getFoodById);

// Update food
router.put("/:id", updateFood);

// Delete food
router.delete("/:id", deleteFood);

module.exports = router;
