
const express = require("express");

const {
    createRestaurant,
    getRestaurants,
    getRestaurantById,
    updateRestaurant,
    deleteRestaurant
} = require("../controllers/restaurantController");

const router = express.Router();

// Create restaurant
router.post("/", createRestaurant);

// Get all restaurants
router.get("/", getRestaurants);

// Get restaurant by ID
router.get("/:id", getRestaurantById);

// Update restaurant
router.put("/:id", updateRestaurant);

// Delete restaurant
router.delete("/:id", deleteRestaurant);

module.exports = router;
