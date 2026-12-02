const mongoose = require("mongoose");

const Restaurant = require("../model/Restaurant");

const UPDATABLE_FIELDS = ["name", "description", "address", "city", "image", "rating", "isOpen"];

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

const createRestaurant = async (req, res) => {
    try {
        const {
            name,
            description,
            address,
            city,
            image
        } = req.body;

        if (!name || !description || !address || !city) {
            return res.status(400).json({
                message: "All required fields must be provided"
            });
        }

        const restaurant = await Restaurant.create({
            name,
            description,
            address,
            city,
            image
        });

        return res.status(201).json({
            message: "Restaurant created successfully",
            restaurant
        });

    } catch (error) {
        console.error("Create restaurant error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getRestaurants = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

        const restaurants = await Restaurant.find()
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Restaurant.countDocuments();

        return res.status(200).json({
            count: restaurants.length,
            total,
            page,
            limit,
            restaurants
        });

    } catch (error) {
        console.error("Get restaurants error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getRestaurantById = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

        const restaurant = await Restaurant.findById(req.params.id);

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        return res.status(200).json({
            restaurant
        });

    } catch (error) {
        console.error("Get restaurant error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const updateRestaurant = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

        const updates = pickUpdates(req.body);

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update"
            });
        }

        const restaurant = await Restaurant.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        return res.status(200).json({
            message: "Restaurant updated successfully",
            restaurant
        });

    } catch (error) {
        console.error("Update restaurant error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const deleteRestaurant = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

        const restaurant = await Restaurant.findByIdAndDelete(req.params.id);

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        return res.status(200).json({
            message: "Restaurant deleted successfully"
        });

    } catch (error) {
        console.error("Delete restaurant error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    createRestaurant,
    getRestaurants,
    getRestaurantById,
    updateRestaurant,
    deleteRestaurant
};
