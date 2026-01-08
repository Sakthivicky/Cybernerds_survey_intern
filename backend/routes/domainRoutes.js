const express = require("express");
const router = express.Router();
const Domain = require("../models/Domain");

// util: make slug from name
const toSlug = (s) => s.toLowerCase().replace(/\s+/g, "-");

// GET all (active only by default)
router.get("/", async (req, res) => {
  try {
    const includeInactive = req.query.all === "true";
    const filter = includeInactive ? {} : { isActive: true };
    const domains = await Domain.find(filter);
    res.json(domains);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch domains" });
  }
});

// POST create
router.post("/", async (req, res) => {
  try {
    const { name, description = "", icon = "🌐", isActive = true } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });

    const slug = toSlug(name);
    const exists = await Domain.findOne({ $or: [{ name }, { slug }] });
    if (exists) return res.status(409).json({ error: "Domain already exists" });

    const domain = await Domain.create({ name, slug, description, icon, isActive });
    res.status(201).json(domain);
  } catch (err) {
    res.status(500).json({ error: "Failed to add domain" });
  }
});

// PUT update by id
router.put("/:id", async (req, res) => {
  try {
    const { name, description, icon, isActive } = req.body;
    const patch = {};
    if (name) { patch.name = name; patch.slug = toSlug(name); }
    if (description !== undefined) patch.description = description;
    if (icon !== undefined) patch.icon = icon;
    if (isActive !== undefined) patch.isActive = isActive;

    const updated = await Domain.findByIdAndUpdate(req.params.id, patch, { new: true });
    if (!updated) return res.status(404).json({ error: "Domain not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update domain" });
  }
});

// DELETE hard delete by id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Domain.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Domain not found" });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete domain" });
  }
});

module.exports = router;
