const express = require("express");
const router = express.Router();
const userDataController = require("../controllers/userDataController");
const authMiddleware = require("../middleware/authMiddleware");

// All user data routes are protected
router.use(authMiddleware);

// Scan History
router.get("/history", userDataController.getHistory);
router.post("/history", userDataController.addHistory);
router.delete("/history/:id", userDataController.deleteHistoryItem);
router.delete("/history", userDataController.clearAllHistory);

// Saved Diseases
router.get("/saved-diseases", userDataController.getSavedDiseases);
router.post("/saved-diseases", userDataController.addSavedDisease);
router.delete("/saved-diseases/:id", userDataController.removeSavedDisease);

// Reports
router.get("/reports", userDataController.getReports);
router.post("/reports", userDataController.addReport);
router.delete("/reports/:id", userDataController.deleteReport);

module.exports = router;
