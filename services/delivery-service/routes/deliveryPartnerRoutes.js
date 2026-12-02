const express = require("express");

const auth = require("../middleware/auth");

const {
    register,
    login,
    getAllPartners,
    getPartnerById,
    updatePartner,
    deletePartner,
    updateAvailability,
    updateLocation
} = require("../controllers/deliveryPartnerController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.use(auth);
router.get("/", getAllPartners);
router.get("/:partnerId", getPartnerById);
router.put("/:partnerId", updatePartner);
router.delete("/:partnerId", deletePartner);
router.patch("/:partnerId/availability", updateAvailability);
router.patch("/:partnerId/location", updateLocation);

module.exports = router;
