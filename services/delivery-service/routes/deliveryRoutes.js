const express = require("express");

const auth = require("../middleware/auth");

const {
    assignDelivery,
    getAllDeliveries,
    getDeliveryById,
    getDeliveriesByPartner,
    getDeliveryByOrder,
    updateDeliveryStatus,
    cancelDelivery
} = require("../controllers/deliveryController");

const router = express.Router();

router.use(auth);

router.post("/assign", assignDelivery);
router.get("/", getAllDeliveries);
router.get("/partner/:partnerId", getDeliveriesByPartner);
router.get("/order/:orderId", getDeliveryByOrder);
router.get("/:deliveryId", getDeliveryById);
router.patch("/:deliveryId/status", updateDeliveryStatus);
router.patch("/:deliveryId/cancel", cancelDelivery);

module.exports = router;
