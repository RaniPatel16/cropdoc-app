const mongoose = require("mongoose");

const userScanHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    scanId: {
      type: String,
      required: true,
    },
    crop: {
      type: String,
      required: true,
      trim: true,
    },
    disease: {
      type: String,
      required: true,
      trim: true,
    },
    confidence: {
      type: Number,
      default: 0,
    },
    imageUri: {
      type: String,
      default: null,
    },
    date: {
      type: String,
      required: true,
    },
    diagnosisStatus: {
      type: String,
      default: "identified",
    },
    symptoms: {
      type: [String],
      default: [],
    },
    conditions: {
      type: [String],
      default: [],
    },
    treatment: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

userScanHistorySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("UserScanHistory", userScanHistorySchema);
