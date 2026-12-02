const mongoose = require("mongoose");

const deliveryPartnerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        vehicleType: {
            type: String,
            default: "",
            trim: true
        },

        vehicleNumber: {
            type: String,
            default: "",
            trim: true
        },

        isOnline: {
            type: Boolean,
            default: true
        },

        availability: {
            type: Boolean,
            default: true
        },

        location: {
            latitude: {
                type: Number,
                default: null
            },
            longitude: {
                type: Number,
                default: null
            },
            address: {
                type: String,
                default: "",
                trim: true
            },
            updatedAt: {
                type: Date,
                default: null
            }
        }
    },
    {
        timestamps: true
    }
);

const DeliveryPartner = mongoose.model("DeliveryPartner", deliveryPartnerSchema);

module.exports = DeliveryPartner;
