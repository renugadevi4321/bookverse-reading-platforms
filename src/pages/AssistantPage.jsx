import React, { useState } from 'react';
import { Bot, Send, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAllBooks, getRecommendedBooks } from '../services/bookService';
import { generateId } from '../services/storageService';

const PROMPTS = [
  'Recommend a book for personal growth.',
  'Suggest books to improve communication.',
  'Help me choose my next book.',
  'Help me create a reading plan.',
  'Summarize my personal reading notes.',
  'Suggest ways to apply a lesson from my journal.',
  'Recommend beginner-friendly books in psychology.',
];

/**
 * Isolated demo response generator so future real LLM/API integration
 * can replace only this module without touching UI or core app state.
 */
function generateDemoAssistantResponse(prompt, state) {
  const lower = prompt.toLowerCase();
  const recs = getRecommendedBooks(state, 3);
  const allBooks = getAllBooks(state.customBooks);
  const journal = state.journalEntries || [];
  const knowledge = state.knowledgeCards || [];
  const dailyMins = state.settings?.dailyMinutesGoal || 30;

  if (lower.includes('communication')) {
    const comm = allBooks.filter((b) => b.genre === 'Communication' || b.tags?.includes('communication'));
    return `[Demo Mode] To build stronger communication skills, consider:\n• "${
      comm[0]?.title || 'Crucial Conversations'
    }" by ${comm[0]?.author || 'Kerry Patterson et al.'} — ${
      comm[0]?.learningBenefit || 'Frameworks for calm, constructive dialogue.'
    }\n\nTip: Practice one active-listening takeaway from a chapter during your next group discussion.`;
  }

  if (lower.includes('psychology') || lower.includes('beginner')) {
    const psych = allBooks.filter((b) => b.genre === 'Psychology' && b.difficulty === 'Beginner');
    const pick = psych[0] || allBooks.find((b) => b.genre === 'Psychology');
    return `[Demo Mode] Great beginner-friendly psychology pick:\n• "${pick?.title}" by ${pick?.author}\nWhy it helps: ${pick?.learningBenefit}`;
  }

  if (lower.includes('summarize') || lower.includes('notes') || lower.includes('journal') || lower.includes('apply')) {
    if (journal.length === 0 && knowledge.length === 0) {
      return '[Demo Mode] You have not saved any journal entries or knowledge cards yet. Add a reflection in Reading Journal or Knowledge Vault, and I can summarize them locally for you!';
    }
    const latestJ = journal[0];
    const latestK = knowledge[0];
    return `[Demo Mode] Local summary of your recent notes:\n${
      latestJ ? `• Journal ("${latestJ.title}"): ${latestJ.content.slice(0, 130)}…\n` : ''
    }${
      latestK
        ? `• Knowledge Card ("${latestK.title}"): ${latestK.idea.slice(0, 120)}…\nSuggested Action: Try scheduling 10 minutes this week to test "${latestK.applicationExample || latestK.title}".`
        : ''
    }`;
  }

  if (lower.includes('plan')) {
    return `[Demo Mode] Personalized ${dailyMins}-Minute Reading Plan:\n• Morning/Evening Anchor: Read ${dailyMins} minutes right after an existing daily habit.\n• Mid-Week Check: Log pages in Reading Tracker to maintain your streak.\n• Sunday Reflection (10m): Save 1 key takeaway in your Knowledge Vault so you remember what you read.`;
  }

  return `[Demo Mode] Based on your BookVerse interests (${(state.user?.interests || []).slice(0, 3).join(', ')}), here are your top local picks:\n${recs
    .map((b, i) => `${i + 1}. "${b.title}" (${b.genre}) — ${b.learningBenefit}`)
    .join('\n')}`;
}

export default function AssistantPage() {
  const { state, appendAiMessages, clearAiHistory } = useApp();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);

  const history = state.aiChatHistory || [];

  const handleSend = (text) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    const userMsg = {
      id: generateId('u'),
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    appendAiMessages([userMsg]);
    setInput('');
    setThinking(true);

    setTimeout(() => {
      const replyMsg = {
        id: generateId('a'),
        role: 'assistant',
        text: generateDemoAssistantResponse(trimmed, state),
        createdAt: new Date().toISOString(),
      };
      appendAiMessages([replyMsg]);
      setThinking(false);
    }, 350);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Reading Assistant</h1>
          <p className="page-subtitle">
            Frontend preview powered by local rule-based suggestions (Demo Mode — ready for future backend AI integration).
          </p>
        </div>
        <div className="page-actions">
          <span className="badge badge-purple" style={{ padding: '7px 12px' }}>
            <Sparkles size={14} /> Demo Mode (Local Rules)
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={clearAiHistory}>
            <Trash2 size={14} /> Clear Conversation
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card col-span-8" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)' }}>
            <div
              className="avatar-circle"
              style={{ width: 42, height: 42, background: 'linear-gradient(135deg, var(--primary), var(--indigo))' }}
            >
              <Bot size={21} />
            </div>
            <div>
              <strong>BookVerse Companion (Demo Preview)</strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Reads your local interests, goals, and saved notes without external API calls.
              </div>
            </div>
          </div>

          <div className="chat-window">
            {history.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 24 }}>
                Ask a question below or pick a suggested prompt to start!
              </div>
            ) : (
              history.map((msg) => (
                <div key={msg.id} className={`chat-bubble ${msg.role}`}>
                  {msg.text}
                </div>
              ))
            )}
            {thinking && (
              <div className="chat-bubble assistant" style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                Preparing local suggestion…
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            style={{ display: 'flex', gap: 10 }}
          >
            <input
              className="form-control"
              placeholder="Ask for book picks, reading plans, or note summaries..."
              aria-label="Message AI Reading Assistant"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={thinking}>
              <Send size={16} /> Send
            </button>
          </form>
        </div>

        <aside className="col-span-4">
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 12 }}>Suggested Prompts</h2>
            <div className="list-stack" style={{ gap: 8 }}>
              {PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className="dropdown-item"
                  style={{
                    border: '1px solid var(--border-color)',
                    fontSize: '0.84rem',
                    fontWeight: 500,
                  }}
                  onClick={() => handleSend(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
