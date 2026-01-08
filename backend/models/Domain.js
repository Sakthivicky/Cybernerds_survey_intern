const mongoose = require("mongoose");

const domainSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true }, // e.g. "WebApp"
    slug: { type: String, required: true, trim: true, unique: true },  // e.g. "webapp"
    description: { type: String, trim: true, default: "" },
    icon: { type: String, trim: true, default: "🌐" }, // simple emoji or later an icon key
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Domain", domainSchema);
