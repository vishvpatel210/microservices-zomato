
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");

// =====================================
// CREATE FOOD
// =====================================
const createFood = async (req, res) => {
    try {
        const {
            restaurantId,
            name,
            description,
            price,
            category,
            image
        } = req.body;

        if (
            !restaurantId ||
            !name ||
            !description ||
            price === undefined ||
            !category
        ) {
            return res.status(400).json({
                message: "All required fields must be provided"
            });
        }

        // Check whether restaurant exists
        const restaurant = await Restaurant.findById(restaurantId);

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        const food = await Food.create({
            restaurantId,
            name,
            description,
            price,
            category,
            image
        });

        return res.status(201).json({
            message: "Food created successfully",
            food
        });

    } catch (error) {
        console.error("Create food error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// GET ALL FOOD
// =====================================
const getFoods = async (req, res) => {
    try {
        const foods = await Food.find()
            .populate("restaurantId", "name city");

        return res.status(200).json({
            count: foods.length,
            foods
        });

    } catch (error) {
        console.error("Get foods error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// GET FOOD BY RESTAURANT
// =====================================
const getFoodsByRestaurant = async (req, res) => {
    try {
        const foods = await Food.find({
            restaurantId: req.params.restaurantId
        });

        return res.status(200).json({
            count: foods.length,
            foods
        });

    } catch (error) {
        console.error("Get restaurant foods error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// GET SINGLE FOOD
// =====================================
const getFoodById = async (req, res) => {
    try {
        const food = await Food.findById(req.params.id)
            .populate("restaurantId", "name city");

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        return res.status(200).json({
            food
        });

    } catch (error) {
        console.error("Get food error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// UPDATE FOOD
// =====================================
const updateFood = async (req, res) => {
    try {
        const food = await Food.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        return res.status(200).json({
            message: "Food updated successfully",
            food
        });

    } catch (error) {
        console.error("Update food error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// DELETE FOOD
// =====================================
const deleteFood = async (req, res) => {
    try {
        const food = await Food.findByIdAndDelete(req.params.id);

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        return res.status(200).json({
            message: "Food deleted successfully"
        });

    } catch (error) {
        console.error("Delete food error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


module.exports = {
    createFood,
    getFoods,
    getFoodsByRestaurant,
    getFoodById,
    updateFood,
    deleteFood
};
