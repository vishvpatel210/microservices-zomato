const mongoose = require("mongoose");

const Food = require("../model/Food");
const Restaurant = require("../model/Restaurant");

const UPDATABLE_FIELDS = ["restaurantId", "name", "description", "price", "category", "image", "isAvailable"];

const isValidObjectId = (id) => mongoose.isValidObjectId(id);

const pickUpdates = (body) => {
    const updates = {};

    for (const field of UPDATABLE_FIELDS) {
        if (body[field] !== undefined) {
            updates[field] = body[field];
        }
    }

    return updates;
};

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

        if (!isValidObjectId(restaurantId)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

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

const getFoods = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

        const foods = await Food.find()
            .populate("restaurantId", "name city")
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Food.countDocuments();

        return res.status(200).json({
            count: foods.length,
            total,
            page,
            limit,
            foods
        });

    } catch (error) {
        console.error("Get foods error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getFoodsByRestaurant = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.restaurantId)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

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

const getFoodById = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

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

const updateFood = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

        const updates = pickUpdates(req.body);

        if (updates.restaurantId !== undefined && !isValidObjectId(updates.restaurantId)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update"
            });
        }

        const food = await Food.findByIdAndUpdate(
            req.params.id,
            updates,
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

const deleteFood = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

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
