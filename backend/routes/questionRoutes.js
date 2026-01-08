// routes/questionRoutes.js
const express = require('express');
const router = express.Router();
const Question = require('../models/Question');

// ✅ POST /api/questions
// Fetch questions matching selected focus areas (case-insensitive + synonyms + category fallback)
router.post('/', async (req, res) => {
  try {
    const { focusAreas } = req.body;

    if (!focusAreas || !Array.isArray(focusAreas) || focusAreas.length === 0) {
      return res.status(400).json({ message: 'Focus areas are required.' });
    }

    const escape = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const normalized = focusAreas.map((fa) => String(fa).trim().toLowerCase());
    const patterns = [];

    const synonymsFor = (k) => {
      const toks = [];
      // Frameworks
      if (k.includes('dpdp') || k.includes('dpdpa')) toks.push('dpdp', 'dpdpa');
      if (k.includes('gdpr')) toks.push('gdpr');
      if (k.includes('9001') || k.includes('qms')) toks.push('9001', 'qms', 'iso 9001', 'iso9001');
      if (k.includes('27001') || k.includes('isms')) toks.push('27001', 'isms', 'iso 27001', 'iso27001');
      // Security assessment domains
      if (k.includes('web') && k.includes('app')) toks.push('webapp', 'web application', 'web-app');
      if (k.includes('api')) toks.push('api', 'apis', 'web services', 'rest', 'graphql');
      if (k.includes('mobile') && k.includes('app')) toks.push('mobileapp', 'mobile application', 'android', 'ios');
      if (k.includes('cloud')) toks.push('cloud', 'aws', 'azure', 'gcp', 'saas', 'paas', 'iaas');
      if (k.includes('network')) toks.push('network', 'networking', 'lan', 'wan', 'vpn');
      if (k.includes('configuration') && k.includes('audit')) toks.push('configuration audit', 'config audit', 'configuration');
      if (k.includes('firewall')) toks.push('firewall review', 'firewall');
      if (k.includes('architecture')) toks.push('architecture review', 'architecture');
      return Array.from(new Set(toks));
    };

    for (const k of normalized) {
      const syns = synonymsFor(k);
      // add synonyms as regex patterns
      for (const s of syns) {
        patterns.push(new RegExp(escape(s), 'i'));
      }
      // always include the raw token
      patterns.push(new RegExp(escape(k), 'i'));
    }

    // ✅ Match by focusAreas (regex) or by category (regex) in case dataset uses category strings
    const questions = await Question.find({
      status: 'active',
      $or: [
        { focusAreas: { $in: patterns } },
        { category: { $in: patterns } }
      ]
    }).sort({ priority: 1, displayOrder: 1 });

    if (!questions.length) {
      return res.status(200).json({
        message: 'No questions found for the selected focus areas.',
        questions: []
      });
    }

    res.status(200).json({ success: true, questions });
  } catch (error) {
    console.error('❌ Error fetching questions:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
