const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema(
    {
        orderId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        partnerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "DeliveryPartner",
            required: true,
            index: true
        },

        status: {
            type: String,
            enum: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "CANCELLED"],
            default: "ASSIGNED"
        },

        isActive: {
            type: Boolean,
            default: true
        },

        assignedAt: {
            type: Date,
            default: Date.now
        },

        pickedUpAt: {
            type: Date,
            default: null
        },

        deliveredAt: {
            type: Date,
            default: null
        },

        cancelledAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

deliverySchema.index(
    { partnerId: 1 },
    {
        unique: true,
        partialFilterExpression: { isActive: true }
    }
);

const Delivery = mongoose.model("Delivery", deliverySchema);

module.exports = Delivery;
