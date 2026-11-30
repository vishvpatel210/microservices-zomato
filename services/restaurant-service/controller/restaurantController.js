
const Restaurant = require("../models/Restaurant");

// =====================================
// CREATE RESTAURANT
// =====================================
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


// =====================================
// GET ALL RESTAURANTS
// =====================================
const getRestaurants = async (req, res) => {
    try {
        const restaurants = await Restaurant.find();

        return res.status(200).json({
            count: restaurants.length,
            restaurants
        });

    } catch (error) {
        console.error("Get restaurants error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// =====================================
// GET SINGLE RESTAURANT
// =====================================
const getRestaurantById = async (req, res) => {
    try {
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


// =====================================
// UPDATE RESTAURANT
// =====================================
const updateRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findByIdAndUpdate(
            req.params.id,
            req.body,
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


// =====================================
// DELETE RESTAURANT
// =====================================
const deleteRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findByIdAndDelete(
            req.params.id
        );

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
