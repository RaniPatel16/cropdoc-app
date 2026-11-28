const mongoose = require("mongoose");

const userSavedDiseaseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    diseaseId: {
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
    symptoms: {
      type: [String],
      default: [],
    },
    savedAt: {
      type: String,
      default: () => new Date().toISOString(),
    },
  },
  {
    timestamps: true,
  }
);

userSavedDiseaseSchema.index({ user: 1, diseaseId: 1 }, { unique: true });

module.exports = mongoose.model("UserSavedDisease", userSavedDiseaseSchema);
