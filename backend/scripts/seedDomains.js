require("dotenv").config();
const mongoose = require("mongoose");
const path = require("path");
const Domain = require("../models/Domain"); // ✅ create this model below

const toSlug = (s) => s.toLowerCase().replace(/\s+/g, "-");

const domains = [
  { name: "Network", icon: "🕸️", description: "Network assessments and reviews" },
  { name: "Cloud", icon: "☁️", description: "Cloud posture and configuration audits" },
  { name: "WebApp", icon: "🌐", description: "Web application security testing" },
  { name: "MobileApp", icon: "📱", description: "Mobile application security testing" },
  { name: "Secure Code Review", icon: "🧪", description: "Static/dynamic secure code analysis" },
  { name: "API", icon: "🔗", description: "API security testing and validation" },
  { name: "Configuration Audit", icon: "⚙️", description: "Infrastructure configuration audits" },
  { name: "Firewall Review", icon: "🧱", description: "Firewall ruleset and policy review" },
  { name: "Architecture Review", icon: "🏗️", description: "Design and threat modeling review" },
];

(async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI;
    if (!MONGODB_URI) {
      console.error("❌ MONGODB_URI not set in .env");
      process.exit(1);
    }

    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    await Domain.deleteMany({});
    console.log("🗑️  Cleared old domains");

    const domainDocs = domains.map((d) => ({
      ...d,
      slug: toSlug(d.name),
    }));

    await Domain.insertMany(domainDocs);
    console.log(`✅ Inserted ${domains.length} domains successfully`);
  } catch (err) {
    console.error("❌ Error seeding domains:", err);
  } finally {
    await mongoose.disconnect();
    console.log("📤 Disconnected from MongoDB");
  }
})();
