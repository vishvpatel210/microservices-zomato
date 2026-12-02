const mongoose = require("mongoose");

const Delivery = require("../model/Delivery");
const DeliveryPartner = require("../model/DeliveryPartner");

const PARTNER_FIELDS = "name email phone vehicleType vehicleNumber isOnline availability location";
const UPDATABLE_STATUSES = ["PICKED_UP", "IN_TRANSIT", "DELIVERED"];
const TRANSITIONS = {
    ASSIGNED: ["PICKED_UP", "CANCELLED"],
    PICKED_UP: ["IN_TRANSIT", "CANCELLED"],
    IN_TRANSIT: ["DELIVERED", "CANCELLED"],
    DELIVERED: [],
    CANCELLED: []
};

const isValidObjectId = (id) => mongoose.isValidObjectId(id);

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const getPagination = (query) => {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);

    return { page, limit };
};

const withPartner = (query) => query.populate({
    path: "partnerId",
    select: PARTNER_FIELDS
});

const syncPartnerAvailability = async (partnerId) => {
    const partner = await DeliveryPartner.findById(partnerId).select("isOnline");

    if (!partner) {
        return;
    }

    const activeDelivery = await Delivery.exists({
        partnerId,
        isActive: true
    });

    await DeliveryPartner.findByIdAndUpdate(partnerId, {
        availability: partner.isOnline && !activeDelivery
    });
};

const assignDelivery = async (req, res) => {
    try {
        const { orderId, partnerId } = req.body;

        if (!isNonEmptyString(orderId) || !isNonEmptyString(partnerId)) {
            return res.status(400).json({
                message: "Order ID and partner ID are required"
            });
        }

        if (!isValidObjectId(partnerId)) {
            return res.status(400).json({
                message: "Invalid partner ID"
            });
        }

        const partner = await DeliveryPartner.findById(partnerId).select("availability");

        if (!partner) {
            return res.status(404).json({
                message: "Delivery partner not found"
            });
        }

        if (!partner.availability) {
            return res.status(409).json({
                message: "Delivery partner is not available"
            });
        }

        const normalizedOrderId = orderId.trim();

        const existingDelivery = await Delivery.findOne({
            orderId: normalizedOrderId
        }).select("_id");

        if (existingDelivery) {
            return res.status(409).json({
                message: "Delivery already assigned for this order"
            });
        }

        let delivery;

        try {
            delivery = await Delivery.create({
                orderId: normalizedOrderId,
                partnerId,
                status: "ASSIGNED",
                isActive: true
            });
        } catch (error) {
            if (error.code === 11000) {
                const message = error.keyPattern && error.keyPattern.partnerId
                    ? "Partner already has an active delivery"
                    : "Delivery already assigned for this order";

                return res.status(409).json({ message });
            }

            throw error;
        }

        let claimedPartner;

        try {
            claimedPartner = await DeliveryPartner.findOneAndUpdate(
                { _id: partnerId, availability: true },
                { availability: false },
                { new: true }
            );
        } catch (error) {
            await Delivery.deleteOne({ _id: delivery._id });

            throw error;
        }

        if (!claimedPartner) {
            await Delivery.deleteOne({ _id: delivery._id });

            return res.status(409).json({
                message: "Delivery partner is not available"
            });
        }

        const populatedDelivery = await withPartner(Delivery.findById(delivery._id));

        return res.status(201).json({
            message: "Delivery assigned successfully",
            delivery: populatedDelivery
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getAllDeliveries = async (req, res) => {
    try {
        const { page, limit } = getPagination(req.query);

        const deliveries = await withPartner(
            Delivery.find()
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
        );

        const total = await Delivery.countDocuments();

        return res.json({
            count: deliveries.length,
            total,
            page,
            limit,
            deliveries
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getDeliveryById = async (req, res) => {
    try {
        const { deliveryId } = req.params;

        if (!isValidObjectId(deliveryId)) {
            return res.status(400).json({
                message: "Invalid delivery ID"
            });
        }

        const delivery = await withPartner(Delivery.findById(deliveryId));

        if (!delivery) {
            return res.status(404).json({
                message: "Delivery not found"
            });
        }

        return res.json({
            delivery
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getDeliveriesByPartner = async (req, res) => {
    try {
        const { partnerId } = req.params;

        if (!isValidObjectId(partnerId)) {
            return res.status(400).json({
                message: "Invalid partner ID"
            });
        }

        const { page, limit } = getPagination(req.query);

        const deliveries = await withPartner(
            Delivery.find({ partnerId })
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
        );

        const total = await Delivery.countDocuments({ partnerId });

        return res.json({
            count: deliveries.length,
            total,
            page,
            limit,
            deliveries
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const getDeliveryByOrder = async (req, res) => {
    try {
        const orderId = String(req.params.orderId).trim();

        const delivery = await withPartner(
            Delivery.findOne({ orderId })
        );

        if (!delivery) {
            return res.status(404).json({
                message: "Delivery not found"
            });
        }

        return res.json({
            delivery
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const updateDeliveryStatus = async (req, res) => {
    try {
        const { deliveryId } = req.params;
        const { status } = req.body;

        if (!isValidObjectId(deliveryId)) {
            return res.status(400).json({
                message: "Invalid delivery ID"
            });
        }

        if (!UPDATABLE_STATUSES.includes(status)) {
            return res.status(400).json({
                message: "Status must be PICKED_UP, IN_TRANSIT or DELIVERED"
            });
        }

        const delivery = await Delivery.findById(deliveryId);

        if (!delivery) {
            return res.status(404).json({
                message: "Delivery not found"
            });
        }

        if (!TRANSITIONS[delivery.status].includes(status)) {
            return res.status(409).json({
                message: `Cannot change status from ${delivery.status} to ${status}`
            });
        }

        if (status === "PICKED_UP" && !delivery.pickedUpAt) {
            delivery.pickedUpAt = new Date();
        }

        if (status === "DELIVERED") {
            delivery.deliveredAt = new Date();
            delivery.isActive = false;
        }

        delivery.status = status;

        await delivery.save();

        if (status === "DELIVERED") {
            await syncPartnerAvailability(delivery.partnerId);
        }

        const updatedDelivery = await withPartner(Delivery.findById(delivery._id));

        return res.json({
            message: "Delivery status updated successfully",
            delivery: updatedDelivery
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

const cancelDelivery = async (req, res) => {
    try {
        const { deliveryId } = req.params;

        if (!isValidObjectId(deliveryId)) {
            return res.status(400).json({
                message: "Invalid delivery ID"
            });
        }

        const delivery = await Delivery.findById(deliveryId);

        if (!delivery) {
            return res.status(404).json({
                message: "Delivery not found"
            });
        }

        if (!TRANSITIONS[delivery.status].includes("CANCELLED")) {
            return res.status(409).json({
                message: "Only active deliveries can be cancelled"
            });
        }

        delivery.status = "CANCELLED";
        delivery.cancelledAt = new Date();
        delivery.isActive = false;

        await delivery.save();

        await syncPartnerAvailability(delivery.partnerId);

        const cancelledDelivery = await withPartner(Delivery.findById(delivery._id));

        return res.json({
            message: "Delivery cancelled successfully",
            delivery: cancelledDelivery
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    assignDelivery,
    getAllDeliveries,
    getDeliveryById,
    getDeliveriesByPartner,
    getDeliveryByOrder,
    updateDeliveryStatus,
    cancelDelivery
};
