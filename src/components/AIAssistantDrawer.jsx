import React, { useState } from 'react';
import { Sparkles, X, Send, Bot } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { backendApi } from '../services/api';
import { answerHRQuery } from '../utils/calculations';

const QUICK_PROMPTS = [
  'Show pending leaves',
  'What is the payroll estimate?',
  'Summarize attendance status',
  'Draft a leave approval note',
];

export default function AIAssistantDrawer() {
  const {
    aiDrawerOpen,
    setAiDrawerOpen,
    currentUser,
    aiStatus,
    employees,
    attendance,
    leaves,
    payrollRows,
  } = useApp();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Hi! I am the PayPulse AI Assistant connected to your backend. Ask me about pending leaves, attendance insights, payroll totals, or drafting HR notes.',
    },
  ]);

  if (!aiDrawerOpen) return null;

  const sendPrompt = async (promptText) => {
    const text = (promptText ?? input).trim();
    if (!text || sending) return;
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await backendApi.askAi(text, currentUser?.backendRole || 'employee');
      const replyText = res.reply || res.answer || res.message || JSON.stringify(res);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, sender: 'ai', text: replyText }]);
    } catch {
      const fallback = answerHRQuery(text, { employees, attendance, leaves, payrollRows });
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, sender: 'ai', text: fallback }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs no-print">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-sm font-bold">PayPulse AI Assistant</h3>
              <p className="text-[11px] text-indigo-100 truncate max-w-[230px]">
                {aiStatus?.providerLabel || 'Smart HR & Payroll Copilot'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAiDrawerOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
            aria-label="Close AI Assistant"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-xs'
                }`}
              >
                {m.sender === 'ai' && (
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600 mb-1">
                    <Bot className="w-3.5 h-3.5" />
                    PayPulse AI
                  </div>
                )}
                {m.text}
              </div>
            </div>
          ))}
          {sending && (
            <div className="text-xs text-slate-400 italic px-2">Thinking...</div>
          )}
        </div>

        {/* Quick prompts */}
        <div className="px-4 py-2.5 border-t border-slate-200 bg-white flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendPrompt(q)}
              className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200/70 font-medium transition cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt();
          }}
          className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about leaves, attendance, payroll..."
            className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={sending}
            className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl transition cursor-pointer"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
