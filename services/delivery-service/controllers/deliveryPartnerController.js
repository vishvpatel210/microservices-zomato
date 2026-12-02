const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const Delivery = require("../model/Delivery");
const DeliveryPartner = require("../model/DeliveryPartner");

const isValidObjectId = (id) => mongoose.isValidObjectId(id);

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const sanitizePartner = (partner) => {
    const data = typeof partner.toObject === "function" ? partner.toObject() : { ...partner };

    delete data.password;

    return data;
};

const getPagination = (query) => {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);

    return { page, limit };
};

const syncAvailability = async (partnerId) => {
    const partner = await DeliveryPartner.findById(partnerId).select("isOnline");

    if (!partner) {
        return null;
    }

    const activeDelivery = await Delivery.exists({
        partnerId,
        isActive: true
    });

    return DeliveryPartner.findByIdAndUpdate(
        partnerId,
        { availability: partner.isOnline && !activeDelivery },
        { new: true }
    ).select("-password");
};

const register = async (req, res) => {
    try {
        const { name, email, password, phone, vehicleType, vehicleNumber } = req.body;

        if (
            !isNonEmptyString(name) ||
            !isNonEmptyString(email) ||
            !isNonEmptyString(password) ||
            !isNonEmptyString(phone)
        ) {
            return res.status(400).json({
                message: "Name, email, password and phone are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingPartner = await DeliveryPartner.findOne({
            email: normalizedEmail
        }).select("_id");

        if (existingPartner) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const partner = await DeliveryPartner.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim(),
            vehicleType,
            vehicleNumber
        });

        return res.status(201).json({
            message: "Delivery partner registered successfully",
            partner: sanitizePartner(partner)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const partner = await DeliveryPartner.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!partner) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(password, partner.password);

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: partner._id.toString(),
                email: partner.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.json({
            message: "Login successful",
            token,
            partner: {
                id: partner._id,
                name: partner.name,
                email: partner.email
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getAllPartners = async (req, res) => {
    try {
        const { page, limit } = getPagination(req.query);

        const partners = await DeliveryPartner.find()
            .select("-password")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await DeliveryPartner.countDocuments();

        return res.json({
            count: partners.length,
            total,
            page,
            limit,
            partners
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getPartnerById = async (req, res) => {
    try {
        const { partnerId } = req.params;

        if (!isValidObjectId(partnerId)) {
            return res.status(400).json({
                message: "Invalid partner ID"
            });
        }

        const partner = await DeliveryPartner.findById(partnerId).select("-password");

        if (!partner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        return res.json({
            partner
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const updatePartner = async (req, res) => {
    try {
        const { partnerId } = req.params;

        if (!isValidObjectId(partnerId)) {
            return res.status(400).json({
                message: "Invalid partner ID"
            });
        }

        const { name, email, password, phone, vehicleType, vehicleNumber } = req.body;

        const updates = {};

        if (name !== undefined) {
            if (!isNonEmptyString(name)) {
                return res.status(400).json({
                    message: "Name must be a non-empty string"
                });
            }

            updates.name = name.trim();
        }

        if (email !== undefined) {
            if (!isNonEmptyString(email)) {
                return res.status(400).json({
                    message: "Email must be a non-empty string"
                });
            }

            const normalizedEmail = email.toLowerCase().trim();

            const duplicateEmail = await DeliveryPartner.findOne({
                email: normalizedEmail,
                _id: { $ne: partnerId }
            }).select("_id");

            if (duplicateEmail) {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }

            updates.email = normalizedEmail;
        }

        if (password !== undefined) {
            if (!isNonEmptyString(password) || password.length < 6) {
                return res.status(400).json({
                    message: "Password must be at least 6 characters long"
                });
            }

            updates.password = await bcrypt.hash(password, 10);
        }

        if (phone !== undefined) {
            if (!isNonEmptyString(phone)) {
                return res.status(400).json({
                    message: "Phone must be a non-empty string"
                });
            }

            updates.phone = phone.trim();
        }

        if (vehicleType !== undefined) {
            if (typeof vehicleType !== "string") {
                return res.status(400).json({
                    message: "Vehicle type must be a string"
                });
            }

            updates.vehicleType = vehicleType.trim();
        }

        if (vehicleNumber !== undefined) {
            if (typeof vehicleNumber !== "string") {
                return res.status(400).json({
                    message: "Vehicle number must be a string"
                });
            }

            updates.vehicleNumber = vehicleNumber.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update"
            });
        }

        const partner = await DeliveryPartner.findByIdAndUpdate(
            partnerId,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!partner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        return res.json({
            message: "Delivery partner updated successfully",
            partner
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const deletePartner = async (req, res) => {
    try {
        const { partnerId } = req.params;

        if (!isValidObjectId(partnerId)) {
            return res.status(400).json({
                message: "Invalid partner ID"
            });
        }

        const activeDelivery = await Delivery.exists({
            partnerId,
            isActive: true
        });

        if (activeDelivery) {
            return res.status(409).json({
                message: "Partner has an active delivery"
            });
        }

        const partner = await DeliveryPartner.findByIdAndDelete(partnerId).select("-password");

        if (!partner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        return res.json({
            message: "Delivery partner deleted successfully",
            partner
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const updateAvailability = async (req, res) => {
    try {
        const { partnerId } = req.params;

        if (!isValidObjectId(partnerId)) {
            return res.status(400).json({
                message: "Invalid partner ID"
            });
        }

        const availability = req.body.isOnline ?? req.body.availability ?? req.body.available;

        if (typeof availability !== "boolean") {
            return res.status(400).json({
                message: "Availability must be a boolean"
            });
        }

        await DeliveryPartner.findByIdAndUpdate(partnerId, {
            isOnline: availability
        });

        const partner = await syncAvailability(partnerId);

        if (!partner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        return res.json({
            message: "Availability updated successfully",
            partner
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const updateLocation = async (req, res) => {
    try {
        const { partnerId } = req.params;

        if (!isValidObjectId(partnerId)) {
            return res.status(400).json({
                message: "Invalid partner ID"
            });
        }

        const source = req.body.location && typeof req.body.location === "object"
            ? req.body.location
            : req.body;

        const rawLatitude = source.latitude ?? source.lat;
        const rawLongitude = source.longitude ?? source.lng ?? source.long;

        const hasLatitude = rawLatitude !== undefined && rawLatitude !== null && String(rawLatitude).trim() !== "";
        const hasLongitude = rawLongitude !== undefined && rawLongitude !== null && String(rawLongitude).trim() !== "";

        if (!hasLatitude || !hasLongitude) {
            return res.status(400).json({
                message: "Valid latitude and longitude are required"
            });
        }

        const latitude = Number(rawLatitude);
        const longitude = Number(rawLongitude);

        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
            return res.status(400).json({
                message: "Valid latitude and longitude are required"
            });
        }

        const currentPartner = await DeliveryPartner.findById(partnerId).select("location.address");

        if (!currentPartner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        const address = typeof source.address === "string"
            ? source.address.trim()
            : currentPartner.location.address || "";

        const partner = await DeliveryPartner.findByIdAndUpdate(
            partnerId,
            {
                $set: {
                    location: {
                        latitude,
                        longitude,
                        address,
                        updatedAt: new Date()
                    }
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        return res.json({
            message: "Location updated successfully",
            partner
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    register,
    login,
    getAllPartners,
    getPartnerById,
    updatePartner,
    deletePartner,
    updateAvailability,
    updateLocation
};
