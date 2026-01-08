import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@workos-inc/authkit-react';
import QuestionFlow from './QuestionFlow';

const QuestionFlowPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { questions = [], client, sessionId, selectedTopics = [], pendingSteps = [], selectedServices = [], accumulatedAnswers = {} } = location.state || {};
  const [answers, setAnswers] = useState({});
  const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
  const uid = user?.id || user?.userId || user?.uid || user?.sub || 'anon';
  const getKey = React.useCallback((k) => `${uid}:${k}`, [uid]);
  React.useEffect(() => {
    try {
      if (Array.isArray(selectedServices)) {
        sessionStorage.setItem(getKey("selectedServices"), JSON.stringify(selectedServices));
      }
      sessionStorage.setItem(getKey("pendingSteps"), JSON.stringify(pendingSteps || []));
      try { window.dispatchEvent(new Event("navUpdate")); } catch {}
    } catch {}
  }, [selectedServices, pendingSteps, getKey]);

  // Save each answer locally
  const handleAnswerSubmit = async (questionId, answer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  // When all questions are completed
  const handleComplete = async (finalAnswers) => {
    const clientId = client?.id || client?._id;
    const workosUserId = client?.workosUserId;
    const hasPendingGrc = Array.isArray(pendingSteps) && pendingSteps.includes('grc');
    const current = finalAnswers && typeof finalAnswers === 'object' ? finalAnswers : answers;
    const mergedLocal = { ...(accumulatedAnswers || {}), ...(current || {}) };
    if (clientId) {
      try {
        // Require company information before allowing completion
        if (workosUserId) {
          try {
            const q = new URLSearchParams({
              workosUserId,
              email: client?.email || ""
            }).toString();
            const draftResp = await fetch(`${API_BASE_URL}/api/company-draft?${q}`);
            const draftJson = await draftResp.json();
            const d = draftJson?.draft || {};
            const required = ["companyName", "industry", "companySize", "contactName", "email", "phone"];
            const missing = required.filter(k => !d[k] || String(d[k]).trim() === "");
            if (missing.length > 0) {
              alert("Please complete Company Information before submitting.");
              navigate("/company-info");
              return;
            }
          } catch {}
        }
        const payload = Object.entries(mergedLocal).map(([qid, ans]) => ({ questionId: qid, answer: ans }));
        if (Array.isArray(selectedTopics) && selectedTopics.length > 0) {
          payload.push({ questionId: '__session_focus_areas__', answer: selectedTopics });
        }
        payload.push({ questionId: '__session_status__', answer: 'pending' });
        payload.push({ questionId: '__session_submitted_at__', answer: new Date().toISOString() });
        if (payload.length > 0) {
          await fetch(`${API_BASE_URL}/api/answers/bulk`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clientId, sessionId, answers: payload }),
          });
        }
        if (selectedTopics.length > 0) {
          try {
            let existing = [];
            try {
              const resp = await fetch(`${API_BASE_URL}/api/admin/clients/${clientId}`);
              if (resp.ok) {
                const data = await resp.json();
                existing = Array.isArray(data?.client?.focusAreas) ? data.client.focusAreas : [];
              }
            } catch {}
            const union = Array.from(new Set([...(existing || []), ...selectedTopics]));
            await fetch(`${API_BASE_URL}/api/clients/${clientId}/focus-areas`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ focusAreas: union }),
            });
          } catch {}
        }
        // Only flush company draft and mark onboarding complete when this is the final step
        if (!hasPendingGrc) {
          if (workosUserId) {
            try {
              await fetch(`${API_BASE_URL}/api/company-draft/flush`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ workosUserId, clientId, sessionId }),
              });
            } catch {}
          }
          await fetch(`${API_BASE_URL}/api/clients/${clientId}/complete-onboarding`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId }),
          });
        }
      } catch (e) {
        console.warn('Failed to mark onboarding complete:', e);
      }
    }
    if (hasPendingGrc) {
      const nextPending = pendingSteps.filter(s => s !== 'grc');
      try {
        sessionStorage.setItem(getKey("pendingSteps"), JSON.stringify(nextPending));
        sessionStorage.setItem(getKey("currentPhase"), "grc");
      } catch {}
      navigate('/grc', { state: { client, pendingSteps: nextPending, selectedServices, sessionId, accumulatedAnswers: mergedLocal, accumulatedTopics: selectedTopics } });
      return;
    }
    try {
      sessionStorage.setItem(getKey("pendingSteps"), JSON.stringify([]));
      sessionStorage.setItem(getKey("currentPhase"), "");
      // Clear selected services and domains after completion
      sessionStorage.removeItem(getKey("selectedServices"));
      sessionStorage.removeItem(getKey("selectedTopics"));
      sessionStorage.removeItem(getKey("selectedTopicSlugs"));
      // Clear any other onboarding-related data
      sessionStorage.removeItem(getKey("accumulatedAnswers"));
      // Clear localStorage draft data
      const draftKey = `questionnaire:${user?.id || user?.userId || user?.uid || user?.sub || 'anon'}:${client?.id || client?._id || 'anon'}:${sessionId || 'default'}`;
      localStorage.removeItem(draftKey);
      localStorage.removeItem(`${draftKey}:page`);
    } catch {}
    navigate('/onboarding-complete', { state: { client, sessionId, answers: mergedLocal, focusAreas: selectedTopics } });
  };

  return (
    <div
      className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 flex flex-col items-center px-4 sm:px-6 py-6 transition-all duration-300 overflow-y-auto"
    >
      {/* Content Section */}
      <div
        className="w-full max-w-3xl bg-white dark:bg-gray-800 rounded-2xl shadow-md p-5 sm:p-8 border border-gray-200 dark:border-gray-700 transition-all duration-300 mb-6"
      >
        <QuestionFlow
          questions={questions}
          answers={answers}
          onAnswerSubmit={handleAnswerSubmit}
          onComplete={handleComplete}
          client={client}
        />
      </div>
    </div>
  );
};

export default QuestionFlowPage;
