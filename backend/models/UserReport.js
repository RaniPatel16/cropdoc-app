const mongoose = require("mongoose");

const userReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    reportId: {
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
    isHealthy: {
      type: Boolean,
      default: false,
    },
    date: {
      type: String,
      required: true,
    },
    reportData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

userReportSchema.index({ user: 1, reportId: 1 }, { unique: true });
userReportSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("UserReport", userReportSchema);
