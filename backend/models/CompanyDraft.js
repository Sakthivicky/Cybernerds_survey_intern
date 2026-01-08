const mongoose = require("mongoose");

const companyDraftSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  email: { type: String },
  companyName: { type: String, default: "" },
  industry: { type: String, default: "" },
  companySize: { type: String, default: "" },
  contactName: { type: String, default: "" },
  primaryLocation: { type: String, default: "" },
  phone: { type: String, default: "" },
  targetAudience: { type: String, default: "" },
  status: { type: String, enum: ["draft", "submitted"], default: "draft" },
  lastUpdated: { type: Date, default: Date.now },
});

module.exports = mongoose.model("CompanyDraft", companyDraftSchema);
