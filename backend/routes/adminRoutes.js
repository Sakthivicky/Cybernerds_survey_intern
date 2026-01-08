const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const ClientAnswer = require('../models/ClientAnswer');
const Question = require('../models/Question');
const CompanyDraft = require('../models/CompanyDraft');

// Admin authentication middleware
router.use(async (req, res, next) => {
  try {
    const headerUserId = req.headers['x-workos-user-id'] || req.headers['x-workos-user-id'.toLowerCase()];
    const headerEmail = req.headers['x-user-email'] || req.headers['x-user-email'.toLowerCase()];
    const workosUserId = req.body.workosUserId || req.query.workosUserId || headerUserId;
    const email = (req.body.email || req.query.email || headerEmail || '').toLowerCase();
    if (!workosUserId && !email) {
      return res.status(401).json({ error: 'Missing credentials' });
    }
    let client = null;
    if (workosUserId) {
      client = await Client.findOne({ workosUserId });
    }
    if (!client && email) {
      client = await Client.findOne({ email });
    }
    const isAdmin = client && client.isAdmin === true;
    if (!isAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    req.adminClient = client;
    next();
  } catch (err) {
    return res.status(500).json({ error: 'Admin authentication failed' });
  }
});

// GET /api/admin/clients
// Fetch all clients
router.get('/clients', async (req, res) => {
  try {
    const clients = await Client.find().sort({ createdAt: -1 });
    // Attach companyName from ClientAnswers or CompanyDraft
    const clientWithCompany = await Promise.all(
      clients.map(async (c) => {
        let companyName = null;
        try {
          const ans = await ClientAnswer.findOne({ clientId: c._id, questionId: 'company_name' });
          if (ans && ans.answer) companyName = ans.answer;
          if (!companyName) {
            const draft = await require('../models/CompanyDraft').findOne({
              $or: [{ userId: c.workosUserId }, { email: c.email }]
            });
            if (draft && draft.companyName) companyName = draft.companyName;
          }
        } catch {}
        const obj = c.toObject();
        obj.companyName = companyName || null;
        return obj;
      })
    );
    res.json({ success: true, clients: clientWithCompany });
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

// GET /api/admin/requests
// Return each client's sessions as separate "requests"
router.get('/requests', async (req, res) => {
  try {
    const clients = await Client.find().sort({ createdAt: -1 });
    const requests = [];
    for (const c of clients) {
      const answers = await ClientAnswer.find({ clientId: c._id });
      const allQuestionIds = answers.map(a => a.questionId);
      const qDocs = await Question.find({ questionId: { $in: allQuestionIds } }).select('questionId focusAreas');
      const qFocusMap = {};
      qDocs.forEach(q => { qFocusMap[q.questionId] = Array.isArray(q.focusAreas) ? q.focusAreas.filter(Boolean) : []; });
      const sessionsMap = {};
      for (const a of answers) {
        const sid = a.sessionId || 'default';
        if (!sessionsMap[sid]) sessionsMap[sid] = [];
        sessionsMap[sid].push(a);
      }
      const overallFocusAreas = (() => {
        const set = new Set();
        Object.values(sessionsMap).forEach(arr => {
          const focusMeta = arr.find(x => x.questionId === '__session_focus_areas__');
          const metaFocusAreas = Array.isArray(focusMeta?.answer) ? focusMeta.answer.filter(Boolean) : [];
          metaFocusAreas.forEach(f => set.add(f));
          const derived = arr.map(x => qFocusMap[x.questionId] || []).flat().filter(Boolean);
          derived.forEach(f => set.add(f));
        });
        return Array.from(set);
      })();
      const globalCompanyName = answers.find(x => x.questionId === 'company_name')?.answer || null;
      for (const [sid, arr] of Object.entries(sessionsMap)) {
        const nameAns = arr.find(x => x.questionId === 'company_name');
        const companyName = nameAns ? nameAns.answer : globalCompanyName;
        const statusAns = arr.find(x => x.questionId === '__session_status__');
        const sessionStatus = ['pending', 'completed'].includes(String(statusAns?.answer)) ? String(statusAns.answer) : 'pending';
        const submittedAt = (() => {
          const submittedMeta = arr.find(x => x.questionId === '__session_submitted_at__');
          const fromMeta = submittedMeta?.answeredAt || (submittedMeta?.answer ? new Date(submittedMeta.answer) : null);
          if (fromMeta) return new Date(fromMeta);
          const times = arr.map(x => x.answeredAt).filter(Boolean);
          if (times.length === 0) return c.createdAt;
          const maxTs = Math.max(...times.map(t => new Date(t).getTime()));
          return new Date(maxTs);
        })();
        const derivedFocusAreas = Array.from(new Set(arr.map(x => qFocusMap[x.questionId] || []).flat().filter(Boolean)));
        const focusMeta = arr.find(x => x.questionId === '__session_focus_areas__');
        const metaFocusAreas = Array.isArray(focusMeta?.answer) ? focusMeta.answer.filter(Boolean) : [];
        const focusAreas = Array.from(new Set([
          ...metaFocusAreas,
          ...derivedFocusAreas
        ].filter(Boolean)));
        requests.push({
          clientId: c._id,
          sessionId: sid,
          companyName,
          clientEmail: c.email,
          clientFirstName: c.firstName,
          clientLastName: c.lastName,
          onboardingStatus: sessionStatus,
          focusAreas,
          overallFocusAreas,
          createdAt: c.createdAt,
          submittedAt
        });
      }
    }
    res.json({ success: true, requests });
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// PUT /api/admin/sessions/:clientId/:sessionId/status
// Update status per session (stored as a meta answer)
router.put('/sessions/:clientId/:sessionId/status', async (req, res) => {
  try {
    const { clientId, sessionId } = req.params;
    const { status } = req.body;
    const validStatuses = ['pending', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    await ClientAnswer.upsertAnswer(clientId, '__session_status__', status, sessionId);
    res.json({ success: true, clientId, sessionId, status });
  } catch (error) {
    console.error('Error updating session status:', error);
    res.status(500).json({ error: 'Failed to update session status' });
  }
});

// PUT /api/admin/clients/:id/status
// Update a client's onboarding status
router.put('/clients/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const client = await Client.findByIdAndUpdate(
      req.params.id,
      { onboardingStatus: status },
      { new: true }
    );
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json({ success: true, client });
  } catch (error) {
    console.error('Error updating client status:', error);
    res.status(500).json({ error: 'Failed to update client status' });
  }
});

// GET /api/admin/clients/:id
// Fetch single client with answers
  router.get('/clients/:id', async (req, res) => {
    try {
      const clientId = req.params.id;
      const filterSessionId = req.query.sessionId;
      const client = await Client.findById(clientId);
      
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      // Fetch answers
      const answers = await ClientAnswer.find({ clientId });
    
    // Fetch questions for these answers to get the text
    const questionIds = answers.map(a => a.questionId);
    const questions = await Question.find({ questionId: { $in: questionIds } });
    
    // Map questions by ID for easy lookup
    const questionMap = {};
    questions.forEach(q => {
      questionMap[q.questionId] = q;
    });

    // Combine answer with question details
      let enrichedAnswers = answers.map(answer => {
        const question = questionMap[answer.questionId];

        // Company Information fields
        const companyInfoIds = [
          "company_name", "industry", "company_size", 
          "contact_name", "email", "phone", "target_audience", "primary_location",
          "companyName", "companySize", "contactName", "primaryLocation", "targetAudience"
        ];

        // Handle "Company Information" answers
        if (companyInfoIds.includes(answer.questionId)) {
          
          const readableLabels = {
            "company_name": "Company Name",
            "companyName": "Company Name",
            "industry": "Industry",
            "company_size": "Company Size",
            "companySize": "Company Size",
            "contact_name": "Contact Name",
            "contactName": "Contact Name",
            "email": "Email Address",
            "phone": "Phone Number",
            "target_audience": "Target Audience",
            "targetAudience": "Target Audience",
            "primary_location": "Primary Location",
            "primaryLocation": "Primary Location"
          };

          return {
            ...answer.toObject(),
            questionText: readableLabels[answer.questionId] || answer.questionId,
            questionCategory: "Company Information",
            questionType: "text"
          };
        }

        return {
          ...answer.toObject(),
          questionText: question ? question.question : 'Unknown Question',
          questionCategory: question ? question.category : 'Unknown',
          questionType: question ? question.questionType : 'text',
          questionFocusAreas: question ? question.focusAreas : [],
          questionDisplayOrder: question ? (question.displayOrder || 0) : 0
        };
      });

      // Group answers by sessionId
      const sessionsMap = {};
      enrichedAnswers.forEach(a => {
        const sid = a.sessionId || 'default';
        if (!sessionsMap[sid]) sessionsMap[sid] = { sessionId: sid, focusAreas: new Set(), answers: [] };
        (a.questionFocusAreas || []).forEach(fa => sessionsMap[sid].focusAreas.add(fa));
        sessionsMap[sid].answers.push(a);
      });
      let sessions = Object.values(sessionsMap).map(s => {
        const statusAns = s.answers.find(a => a.questionId === '__session_status__');
        const sessionStatus = ['pending', 'completed'].includes(String(statusAns?.answer)) ? String(statusAns.answer) : 'pending';
        const visibleAnswers = s.answers
          .filter(a => !String(a.questionId || '').startsWith('__'))
          .sort((a, b) => (a.questionDisplayOrder || 0) - (b.questionDisplayOrder || 0));
        return {
          sessionId: s.sessionId,
          focusAreas: Array.from(s.focusAreas),
          status: sessionStatus,
          answers: visibleAnswers
        };
      });

      const companyInfoAnswers = enrichedAnswers.filter(a => a.questionCategory === 'Company Information');
      if (companyInfoAnswers.length > 0) {
        sessions = sessions.map(s => {
          const hasCompanyInfo = s.answers.some(a => a.questionCategory === 'Company Information');
          if (!hasCompanyInfo) {
            const cloned = companyInfoAnswers.map(a => ({
              ...a,
              sessionId: s.sessionId
            }));
            return { ...s, answers: [...cloned, ...s.answers] };
          }
          return s;
        });
      }

      // If a specific sessionId is requested, filter to that session only
      if (filterSessionId) {
        sessions = sessions.filter(s => String(s.sessionId) === String(filterSessionId));
        enrichedAnswers = sessions.length ? sessions[0].answers : [];
      }

      // Fallback: if no company info answers found, try pulling latest CompanyDraft
      const hasCompanyInfo = enrichedAnswers.some(a => a.questionCategory === 'Company Information');
      let companyInfo = {};
      if (!hasCompanyInfo) {
        // Try by WorkOS ID first, then by email
        const draft = await CompanyDraft.findOne({
          $or: [{ userId: client.workosUserId }, { email: client.email }]
        });
        if (draft) {
          const fallbackCompanyInfo = [
            { id: "company_name", value: draft.companyName },
            { id: "industry", value: draft.industry },
            { id: "company_size", value: draft.companySize },
            { id: "contact_name", value: draft.contactName },
            { id: "email", value: draft.email },
            { id: "primary_location", value: draft.primaryLocation },
            { id: "phone", value: draft.phone },
            { id: "target_audience", value: draft.targetAudience },
          ].filter(item => item.value != null && item.value !== "");

          const readableLabels = {
            "company_name": "Company Name",
            "industry": "Industry",
            "company_size": "Company Size",
            "contact_name": "Contact Name",
            "email": "Email Address",
            "primary_location": "Primary Location",
            "phone": "Phone Number",
            "target_audience": "Target Audience"
          };

          fallbackCompanyInfo.forEach(item => {
            enrichedAnswers.push({
              clientId: clientId,
              questionId: item.id,
              answer: item.value,
              answeredAt: draft.lastUpdated || draft.updatedAt || draft.createdAt,
              questionText: readableLabels[item.id],
              questionCategory: "Company Information",
              questionType: "text",
            });
            companyInfo[item.id] = item.value;
          });
        }
      } else {
        enrichedAnswers.filter(a => a.questionCategory === 'Company Information').forEach(a => {
          companyInfo[a.questionId] = a.answer;
        });
      }

      const displayAnswers = enrichedAnswers.filter(a => !String(a.questionId || '').startsWith('__'));
      res.json({
        success: true,
        client,
        answers: displayAnswers,
        sessions,
        companyInfo
      });
  } catch (error) {
    console.error('Error fetching client details:', error);
    res.status(500).json({ error: 'Failed to fetch client details' });
  }
});

module.exports = router;
