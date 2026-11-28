/**
 * CropDoc - User Data Controller (userDataController.js)
 * 
 * WHY THIS FILE EXISTS:
 * This controller manages private, user-specific data operations:
 * 1. Scan History Logs (getHistory, addHistory, deleteHistoryItem, clearAllHistory)
 * 2. Saved / Bookmarked Diseases (getSavedDiseases, addSavedDisease, removeSavedDisease)
 * 3. Generated PDF Reports (getReports, saveReport, deleteReport)
 * 
 * WHY WE WROTE THIS CODE:
 * - Data Privacy & Multi-Tenancy: Every query filters by `{ user: req.user._id }`.
 *   The user ID is extracted from the verified JWT token by `authMiddleware.js`.
 *   This ensures a farmer can never access or delete another farmer's crop records.
 * - Mongoose `.lean()`: Returns lightweight plain JavaScript objects to maximize query speed.
 */

const mongoose = require("mongoose");
const UserScanHistory = require("../models/UserScanHistory");
const UserSavedDisease = require("../models/UserSavedDisease");
const UserReport = require("../models/UserReport");

// ----------------------------------------------------
// 1. Scan History Endpoints (User-Specific)
// ----------------------------------------------------
exports.getHistory = async (req, res) => {
  try {
    const history = await UserScanHistory.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    // Map to frontend HistoryRecord shape
    const formatted = history.map((item) => ({
      id: item.scanId || String(item._id),
      imageUri: item.imageUri,
      crop: item.crop,
      disease: item.disease,
      confidence: item.confidence,
      date: item.date,
      diagnosisStatus: item.diagnosisStatus,
    }));

    return res.json({ success: true, history: formatted });
  } catch (error) {
    console.error("Get history error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve history." });
  }
};

exports.addHistory = async (req, res) => {
  try {
    const { id, scanId, crop, disease, confidence, imageUri, date, diagnosisStatus, symptoms, conditions, treatment } = req.body;

    if (!crop || !disease) {
      return res.status(400).json({ success: false, message: "Crop and disease are required." });
    }

    const record = new UserScanHistory({
      user: req.user._id,
      scanId: scanId || id || Date.now().toString(),
      crop,
      disease,
      confidence: confidence || 0,
      imageUri: imageUri || null,
      date: date || new Date().toISOString(),
      diagnosisStatus: diagnosisStatus || "identified",
      symptoms: Array.isArray(symptoms) ? symptoms : [],
      conditions: Array.isArray(conditions) ? conditions : [],
      treatment: Array.isArray(treatment) ? treatment : [],
    });

    await record.save();

    return res.status(201).json({
      success: true,
      record: {
        id: record.scanId,
        imageUri: record.imageUri,
        crop: record.crop,
        disease: record.disease,
        confidence: record.confidence,
        date: record.date,
      },
    });
  } catch (error) {
    console.error("Add history error:", error);
    return res.status(500).json({ success: false, message: "Failed to save scan record." });
  }
};

exports.deleteHistoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    const query = { user: req.user._id };
    if (mongoose.Types.ObjectId.isValid(id)) {
      query.$or = [{ scanId: id }, { _id: id }];
    } else {
      query.scanId = id;
    }
    await UserScanHistory.findOneAndDelete(query);
    return res.json({ success: true, message: "History record deleted." });
  } catch (error) {
    console.error("Delete history item error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete history record." });
  }
};

exports.clearAllHistory = async (req, res) => {
  try {
    await UserScanHistory.deleteMany({ user: req.user._id });
    return res.json({ success: true, message: "History cleared successfully." });
  } catch (error) {
    console.error("Clear history error:", error);
    return res.status(500).json({ success: false, message: "Failed to clear history." });
  }
};

// ----------------------------------------------------
// 2. Saved / Favorite Diseases Endpoints (User-Specific)
// ----------------------------------------------------
exports.getSavedDiseases = async (req, res) => {
  try {
    const list = await UserSavedDisease.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = list.map((item) => ({
      id: item.diseaseId,
      crop: item.crop,
      disease: item.disease,
      symptoms: item.symptoms,
      savedAt: item.savedAt,
    }));

    return res.json({ success: true, savedDiseases: formatted });
  } catch (error) {
    console.error("Get saved diseases error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve saved diseases." });
  }
};

exports.addSavedDisease = async (req, res) => {
  try {
    const { id, crop, disease, symptoms } = req.body;

    if (!crop || !disease) {
      return res.status(400).json({ success: false, message: "Crop and disease are required." });
    }

    const diseaseId = id || `${crop.trim().toLowerCase()}_${disease.trim().toLowerCase()}`;

    // Upsert or prevent duplicate
    const existing = await UserSavedDisease.findOne({ user: req.user._id, diseaseId });
    if (existing) {
      return res.json({ success: true, message: "Disease already saved in favorites.", savedDisease: existing });
    }

    const record = new UserSavedDisease({
      user: req.user._id,
      diseaseId,
      crop,
      disease,
      symptoms: Array.isArray(symptoms) ? symptoms : [],
      savedAt: new Date().toISOString(),
    });

    await record.save();

    return res.status(201).json({
      success: true,
      savedDisease: {
        id: record.diseaseId,
        crop: record.crop,
        disease: record.disease,
        symptoms: record.symptoms,
        savedAt: record.savedAt,
      },
    });
  } catch (error) {
    console.error("Add saved disease error:", error);
    return res.status(500).json({ success: false, message: "Failed to save disease." });
  }
};

exports.removeSavedDisease = async (req, res) => {
  try {
    const { id } = req.params;
    const query = { user: req.user._id };
    if (mongoose.Types.ObjectId.isValid(id)) {
      query.$or = [{ diseaseId: id }, { _id: id }];
    } else {
      query.diseaseId = id;
    }
    await UserSavedDisease.findOneAndDelete(query);
    return res.json({ success: true, message: "Favorite removed successfully." });
  } catch (error) {
    console.error("Remove saved disease error:", error);
    return res.status(500).json({ success: false, message: "Failed to remove favorite." });
  }
};

// ----------------------------------------------------
// 3. User Reports Endpoints (User-Specific)
// ----------------------------------------------------
exports.getReports = async (req, res) => {
  try {
    const reports = await UserReport.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const formatted = reports.map((item) => ({
      id: item.reportId,
      crop: item.crop,
      disease: item.disease,
      confidence: item.confidence,
      isHealthy: item.isHealthy,
      date: item.date,
      reportData: item.reportData,
    }));

    return res.json({ success: true, reports: formatted });
  } catch (error) {
    console.error("Get reports error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve reports." });
  }
};

exports.addReport = async (req, res) => {
  try {
    const { id, crop, disease, confidence, isHealthy, date, reportData } = req.body;

    if (!crop || !disease) {
      return res.status(400).json({ success: false, message: "Crop and disease are required." });
    }

    const reportId = id || `report_${Date.now()}`;

    // Upsert or update existing report for this user
    let record = await UserReport.findOne({ user: req.user._id, reportId });
    if (record) {
      record.crop = crop;
      record.disease = disease;
      record.confidence = confidence || 0;
      record.isHealthy = !!isHealthy;
      record.date = date || new Date().toISOString();
      record.reportData = reportData || {};
      await record.save();
    } else {
      record = new UserReport({
        user: req.user._id,
        reportId,
        crop,
        disease,
        confidence: confidence || 0,
        isHealthy: !!isHealthy,
        date: date || new Date().toISOString(),
        reportData: reportData || {},
      });
      await record.save();
    }

    return res.status(201).json({
      success: true,
      report: {
        id: record.reportId,
        crop: record.crop,
        disease: record.disease,
        confidence: record.confidence,
        isHealthy: record.isHealthy,
        date: record.date,
        reportData: record.reportData,
      },
    });
  } catch (error) {
    console.error("Add report error:", error);
    return res.status(500).json({ success: false, message: "Failed to save report." });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const { id } = req.params;
    const query = { user: req.user._id };
    if (mongoose.Types.ObjectId.isValid(id)) {
      query.$or = [{ reportId: id }, { _id: id }];
    } else {
      query.reportId = id;
    }
    await UserReport.findOneAndDelete(query);
    return res.json({ success: true, message: "Report deleted successfully." });
  } catch (error) {
    console.error("Delete report error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete report." });
  }
};
