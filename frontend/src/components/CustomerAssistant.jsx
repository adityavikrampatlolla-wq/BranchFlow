import React, { useState, useEffect } from 'react';
import {
  MessageSquareCode,
  Send,
  Sparkles,
  Smartphone,
  MapPin,
  Clock,
  FileCheck,
  CheckCircle,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { apiClient } from '../api/client';

export default function CustomerAssistant({ initialQuery }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: 'Hello! I am your BranchFlow AI Assistant. Ask me about any banking service to find out if you can complete it digitally or prepare for a branch visit.'
    }
  ]);
  const [loading, setLoading] = useState(false);

  const starterChips = [
    'I need a bank statement',
    'I want to update my address',
    'I need to change my mobile number',
    'I need KYC assistance',
    'I want to enquire about a loan',
    'Which branch has the shortest wait?'
  ];

  useEffect(() => {
    if (initialQuery) {
      handleSend(initialQuery);
    }
  }, [initialQuery]);

  const handleSend = async (userText) => {
    const textToSend = userText || query;
    if (!textToSend.trim()) return;

    setMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    setQuery('');
    setLoading(true);

    try {
      const res = await apiClient.processCustomerIntent(textToSend);
      setMessages((prev) => [
        ...prev,
        { sender: 'assistant', data: res }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'assistant', text: 'Sorry, I had trouble processing your query. Please try again.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getClassificationBadge = (cls) => {
    if (cls === 'DIGITAL') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    if (cls === 'GUIDED_DIGITAL') return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
    if (cls === 'BRANCH') return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    return 'bg-purple-500/20 text-purple-400 border-purple-500/40';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <MessageSquareCode className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              BranchFlow Smart Assistant
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </h2>
            <p className="text-xs text-slate-400">Customer Intent Classifier & Branch Router</p>
          </div>
        </div>
        <div className="text-right text-xs text-slate-400">
          <span className="text-emerald-400 font-semibold">● Digital Diversion Active</span>
        </div>
      </div>

      {/* Starter Prompts Chips */}
      <div className="flex flex-wrap gap-2">
        {starterChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip)}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs border border-slate-800 transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 min-h-[420px] space-y-4 flex flex-col justify-between">
        <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'user' ? (
                <div className="bg-cyan-600 text-white text-xs px-4 py-2.5 rounded-2xl max-w-md shadow-md">
                  {msg.text}
                </div>
              ) : msg.data ? (
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl max-w-2xl w-full space-y-4 shadow-xl">
                  {/* Service Classification Badge */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-100">{msg.data.matched_service}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getClassificationBadge(msg.data.classification)}`}>
                        {msg.data.classification}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-cyan-400 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{msg.data.estimated_time}</span>
                    </div>
                  </div>

                  {/* Summary & Explanation */}
                  <div className="text-xs text-slate-300 leading-relaxed space-y-1">
                    <p className="font-semibold text-slate-100">{msg.data.summary}</p>
                    <p className="text-slate-400">{msg.data.explanation}</p>
                  </div>

                  {/* Digital Options (if eligible) */}
                  {msg.data.digital_eligible && (
                    <div className="bg-emerald-950/30 p-3 rounded-xl border border-emerald-500/30 space-y-2">
                      <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4" />
                        <span>Complete Online (No Branch Visit Required)</span>
                      </div>
                      <ul className="text-xs text-slate-300 space-y-1">
                        {msg.data.digital_options.map((opt, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{opt}</span>
                          </li>
                        ))}
                      </ul>
                      <button className="mt-2 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1">
                        <span>Complete Online Now</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  {/* Documents Required */}
                  {msg.data.required_documents?.length > 0 && (
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <FileCheck className="w-4 h-4 text-cyan-400" />
                        <span>Required Documents to Prepare</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.data.required_documents.map((doc, idx) => (
                          <span key={idx} className="px-2 py-1 bg-slate-800 text-slate-300 text-[11px] rounded border border-slate-700">
                            • {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ranked Branch Recommendations */}
                  {msg.data.branch_required && msg.data.recommended_branches?.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-cyan-400" />
                        <span>Recommended Nearest Branches</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {msg.data.recommended_branches.map((br) => (
                          <div key={br.branch_id} className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1.5 hover:border-cyan-500/40 transition-colors">
                            <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                              <span>{br.branch_name}</span>
                              <span className="text-cyan-400 font-mono">{br.distance_km} km</span>
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center justify-between">
                              <span>Est Wait: <strong className="text-emerald-400">{br.estimated_wait_minutes}m</strong></span>
                            </div>
                            <div className="space-y-0.5 pt-1">
                              {br.reasons.map((r, ri) => (
                                <div key={ri} className="text-[10px] text-slate-400">{r}</div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-xs text-slate-300 max-w-md">
                  {msg.text}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-xs text-slate-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
                <span>Classifying intent and fetching optimal routes...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your banking request (e.g. bank statement, mobile number change, KYC)..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading}
            className="p-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl transition-all shadow-md shadow-cyan-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
