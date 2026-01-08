const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const Question = require('../models/Question');
const ClientAnswer = require('../models/ClientAnswer');

// Helper function to safely get first and last names
function parseNames(userInfo) {
  const email = (userInfo.email || '').toLowerCase();
  const fullName = userInfo.name || '';
  const nameParts = fullName.trim().split(' ').filter(Boolean);
  const firstName =
    userInfo.firstName || nameParts[0] || (email ? email.split('@')[0] : 'Unknown');
  const lastName = userInfo.lastName || nameParts.slice(1).join(' ') || 'Unknown';
  return { firstName, lastName };
}

// POST auth callback
router.post('/auth/callback', async (req, res) => {
  try {
    const { workosUserId, workosOrganizationId, userInfo } = req.body || {};
    if (!workosUserId)
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'workosUserId is required',
      });

    const normalizedOrgId = workosOrganizationId || 'default-org';
    const safeUserInfo = userInfo || {};
    const email = (safeUserInfo.email || '').toLowerCase();
    const { firstName, lastName } = parseNames(safeUserInfo);

    const client = await Client.findOrCreateByWorkOS(workosUserId, normalizedOrgId, {
      email,
      firstName,
      lastName,
    });
    const adminEmails = String(process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
    const shouldBeAdmin = email === 'saranhp2004@gmail.com' || adminEmails.includes(email);
    if (shouldBeAdmin && client.isAdmin !== true) {
      client.isAdmin = true;
      await client.save();
    }

    res.json({
      success: true,
      client: {
        id: client._id,
        workosUserId: client.workosUserId,
        email: client.email,
        firstName: client.firstName,
        lastName: client.lastName,
        focusAreas: client.focusAreas,
        onboardingStatus: client.onboardingStatus,
        isFirstTime: client.isFirstTime,
        isAdmin: client.isAdmin === true,
        is_admin: client.isAdmin === true
      },
    });
  } catch (error) {
    console.error('Auth callback error:', error);
    res.status(500).json({
      error: 'Failed to process authentication',
      message: error.message,
    });
  }
});

// GET auth callback (for testing)
router.get('/auth/callback', async (req, res) => {
  try {
    const workosUserId = req.query.workosUserId;
    if (!workosUserId)
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'workosUserId is required',
      });

    const normalizedOrgId = req.query.workosOrganizationId || 'default-org';
    const email = (req.query.email || '').toLowerCase();
    const userInfo = {
      email,
      firstName: req.query.firstName,
      lastName: req.query.lastName,
      name: req.query.name,
    };
    const { firstName, lastName } = parseNames(userInfo);

    const client = await Client.findOrCreateByWorkOS(workosUserId, normalizedOrgId, {
      email,
      firstName,
      lastName,
    });
    const adminEmails = String(process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
    const shouldBeAdmin = email === 'saranhp2004@gmail.com' || adminEmails.includes(email);
    if (shouldBeAdmin && client.isAdmin !== true) {
      client.isAdmin = true;
      await client.save();
    }

    res.json({
      success: true,
      client: {
        id: client._id,
        workosUserId: client.workosUserId,
        email: client.email,
        firstName: client.firstName,
        lastName: client.lastName,
        focusAreas: client.focusAreas,
        onboardingStatus: client.onboardingStatus,
        isFirstTime: client.isFirstTime,
        isAdmin: client.isAdmin === true,
        is_admin: client.isAdmin === true
      },
    });
  } catch (error) {
    console.error('Auth callback (GET) error:', error);
    res.status(500).json({
      error: 'Failed to process authentication',
      message: error.message,
    });
  }
});

// ✅ PUT focus areas
router.put('/:id/focus-areas', async (req, res) => {
  try {
    const clientId = req.params.id;
    const { focusAreas } = req.body;

    if (!focusAreas || !Array.isArray(focusAreas)) {
      return res.status(400).json({ error: 'Invalid focus areas format' });
    }

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

  // Accept dynamic focus areas from Domain collection
  const sanitized = focusAreas
    .map(fa => String(fa).trim())
    .filter(Boolean);

    if (sanitized.length === 0) {
      return res.status(400).json({ error: 'No valid focus areas provided' });
    }

  client.focusAreas = sanitized;
  client.onboardingStatus = 'pending';
  await client.save();

    res.json({
      success: true,
      message: 'Focus areas updated successfully',
      client,
    });
  } catch (error) {
    console.error('Error updating focus areas:', error);
    res.status(500).json({
      error: 'Failed to update focus areas',
      message: error.message,
    });
  }
});

// ✅ GET questions for a client
router.get('/:id/questions', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    const clientId = req.params.id;
    const client = await Client.findById(clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const normalizedFocusAreas = (client.focusAreas || []).map((fa) => String(fa).trim().toLowerCase());
    const escape = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const patterns = [];
    for (const k of normalizedFocusAreas) {
      if (k.includes('dpdp') || k.includes('dpdpa')) {
        patterns.push(/dpdpa/i, /dpdp/i);
      } else if (k.includes('gdpr')) {
        patterns.push(/gdpr/i);
      } else if (k.includes('9001')) {
        patterns.push(/9001/i, /qms/i);
      } else if (k.includes('27001')) {
        patterns.push(/27001/i, /isms/i);
      }
      patterns.push(new RegExp(escape(k), 'i'));
    }

    const questions = await Question.find({
      status: 'active',
      $or: [
        { focusAreas: { $in: patterns } },
        { category: { $in: patterns } }
      ]
    }).sort({ displayOrder: 1, priority: 1 });

    res.json({ success: true, questions });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({
      error: 'Failed to fetch questions',
      message: error.message,
    });
  }
});

// ✅ POST client answers
router.post('/:id/answers', async (req, res) => {
  try {
    const clientId = req.params.id;
    const { questionId, answer } = req.body;
    if (!clientId || !questionId || answer === undefined)
      return res.status(400).json({ error: 'Missing fields' });

    const clientAnswer = await ClientAnswer.findOneAndUpdate(
      { client: clientId, question: questionId },
      { answer },
      { upsert: true, new: true }
    );

    res.json({ success: true, clientAnswer });
  } catch (error) {
    console.error('Error saving answer:', error);
    res.status(500).json({
      error: 'Failed to save answer',
      message: error.message,
    });
  }
});

// ✅ POST complete onboarding
router.post('/:id/complete-onboarding', async (req, res) => {
  try {
    const clientId = req.params.id;
    const { sessionId } = req.body;

    if (!sessionId || String(sessionId).trim().length === 0) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    const client = await Client.findById(clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    await ClientAnswer.upsertAnswer(clientId, '__session_status__', 'pending', sessionId);
    await ClientAnswer.upsertAnswer(clientId, '__session_submitted_at__', new Date().toISOString(), sessionId);
    client.onboardingStatus = 'pending';
    await client.save();

    res.json({ success: true, clientId, sessionId, status: 'pending' });
  } catch (error) {
    console.error('Error completing onboarding:', error);
    res.status(500).json({
      error: 'Failed to complete onboarding',
      message: error.message,
    });
  }
});

module.exports = router;
