const express = require('express');
const router = express.Router();
const ClientAnswer = require('../models/ClientAnswer');
const Client = require('../models/Client');

// POST /api/answers
// Save or update a client's answer to a question
router.post('/', async (req, res) => {
  try {
  const { clientId, questionId, answer, sessionId } = req.body;

    if (!clientId || !questionId || answer === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        message: 'clientId, questionId, and answer are required'
      });
    }

    // Verify client exists
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Save answer
    const savedAnswer = await ClientAnswer.upsertAnswer(clientId, questionId, answer, sessionId || null);

    res.json({
      success: true,
      answer: savedAnswer
    });
  } catch (error) {
    console.error('Error saving answer:', error);
    res.status(500).json({ 
      error: 'Failed to save answer',
      message: error.message 
    });
  }
});

router.post('/bulk', async (req, res) => {
  try {
    const { clientId, sessionId, answers } = req.body;
    if (!clientId || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'Invalid payload' });
    }
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    const ops = answers
      .filter(a => a && a.questionId && a.answer !== undefined)
      .map(a => ClientAnswer.upsertAnswer(clientId, a.questionId, a.answer, sessionId || null));
    const results = await Promise.all(ops);
    res.json({ success: true, count: results.length });
  } catch (error) {
    console.error('Error saving bulk answers:', error);
    res.status(500).json({ error: 'Failed to save bulk answers', message: error.message });
  }
});

module.exports = router;
