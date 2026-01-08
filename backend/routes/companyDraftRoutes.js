const express = require("express");
const router = express.Router();
const CompanyDraft = require("../models/CompanyDraft");
const ClientAnswer = require("../models/ClientAnswer");
const Client = require("../models/Client");

// ✅ Middleware: extract WorkOS user ID from request
router.use((req, res, next) => {
  const workosUserId = req.body.workosUserId || req.query.workosUserId;
  const email = req.body.email || req.query.email;
  if (!workosUserId) {
    return res.status(401).json({ error: "Missing WorkOS user ID" });
  }
  req.user = { id: workosUserId, email };
  next();
});

// ✅ GET: Fetch saved draft
router.get("/", async (req, res) => {
  try {
    const draft = await CompanyDraft.findOne({ userId: req.user.id });
    res.json({ draft });
  } catch (err) {
    console.error("❌ Error loading draft:", err);
    res.status(500).json({ error: "Failed to load draft" });
  }
});

// ✅ POST: Auto-save draft
router.post("/", async (req, res) => {
  try {
    const data = req.body;
    const draft = await CompanyDraft.findOneAndUpdate(
      { userId: req.user.id },
      { ...data, email: req.user.email, status: "draft", lastUpdated: new Date() },
      { upsert: true, new: true }
    );
    res.json({ success: true, draft });
  } catch (err) {
    console.error("❌ Error saving draft:", err);
    res.status(500).json({ error: "Failed to save draft" });
  }
});

// ✅ POST: Final submission
router.post("/submit", async (req, res) => {
  try {
    const data = req.body;

    await CompanyDraft.findOneAndUpdate(
      { userId: req.user.id },
      { ...data, email: req.user.email, status: "submitted", lastUpdated: new Date() },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: "Company info draft submitted. Answers will be saved with session on completion.",
    });
  } catch (err) {
    console.error("❌ Error submitting company info:", err);
    res.status(500).json({ error: "Submission failed", details: err.message });
  }
});

// ✅ POST: Flush draft into ClientAnswers with provided sessionId and delete draft
router.post("/flush", async (req, res) => {
  try {
    const { sessionId, clientId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ error: "sessionId is required" });
    }
    // Find client either by provided clientId or workos user id
    let client = null;
    if (clientId) {
      client = await Client.findById(clientId);
    }
    if (!client) {
      client = await Client.findOne({ workosUserId: req.user.id });
    }
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }
    const draft = await CompanyDraft.findOne({ userId: req.user.id });
    if (!draft) {
      return res.json({ success: true, flushed: 0, message: "No draft to flush" });
    }
    const items = [
      { id: "company_name", value: draft.companyName },
      { id: "industry", value: draft.industry },
      { id: "company_size", value: draft.companySize },
      { id: "contact_name", value: draft.contactName },
      { id: "email", value: draft.email },
      { id: "primary_location", value: draft.primaryLocation },
      { id: "phone", value: draft.phone },
      { id: "target_audience", value: draft.targetAudience },
    ].filter(i => i.value != null && i.value !== "");
    const ops = items.map(i => ClientAnswer.upsertAnswer(client._id, i.id, i.value, sessionId));
    await Promise.all(ops);
    await CompanyDraft.deleteOne({ _id: draft._id });
    res.json({ success: true, flushed: items.length });
  } catch (err) {
    console.error("❌ Error flushing draft:", err);
    res.status(500).json({ error: "Flush failed", details: err.message });
  }
});

module.exports = router;
