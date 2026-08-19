import React, { useState, useEffect } from 'react';
import {
  MessageSquareCode,
  Send,
  Smartphone,
  MapPin,
  Clock,
  FileCheck,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import { apiClient } from '../api/client';

export default function CustomerAssistant({ initialQuery }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: 'Hello! I am your BranchFlow Banking Assistant. Ask me about any service to check digital self-service options or prepare for a branch visit.'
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
    if (cls === 'DIGITAL') return 'badge-success';
    if (cls === 'GUIDED_DIGITAL') return 'badge-info';
    if (cls === 'BRANCH') return 'badge-warning';
    return 'badge-info';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-[#1D4ED8] rounded-md border border-blue-100">
            <MessageSquareCode className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              BranchFlow Banking Assistant
            </h2>
            <p className="text-xs text-gray-500">Customer Intent Guidance & Digital Routing</p>
          </div>
        </div>
        <div className="text-right text-xs text-gray-600">
          <span className="text-emerald-700 font-semibold font-mono">● Digital Guidance Active</span>
        </div>
      </div>

      {/* Starter Prompts Chips */}
      <div className="flex flex-wrap gap-2">
        {starterChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip)}
            className="px-3 py-1.5 bg-white hover:bg-gray-50 text-gray-700 rounded-md text-xs font-medium border border-gray-200 shadow-xs transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs min-h-[420px] space-y-4 flex flex-col justify-between">
        <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'user' ? (
                <div className="bg-[#1D4ED8] text-white text-xs px-4 py-2.5 rounded-lg max-w-md shadow-xs">
                  {msg.text}
                </div>
              ) : msg.data ? (
                <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg max-w-2xl w-full space-y-4 shadow-xs">
                  {/* Service Classification Badge */}
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">{msg.data.matched_service}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getClassificationBadge(msg.data.classification)}`}>
                        {msg.data.classification}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-blue-700 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{msg.data.estimated_time}</span>
                    </div>
                  </div>

                  {/* Summary & Explanation */}
                  <div className="text-xs text-gray-700 leading-relaxed space-y-1">
                    <p className="font-semibold text-gray-900">{msg.data.summary}</p>
                    <p className="text-gray-600">{msg.data.explanation}</p>
                  </div>

                  {/* Digital Options (if eligible) */}
                  {msg.data.digital_eligible && (
                    <div className="bg-emerald-50 p-3.5 rounded-md border border-emerald-200 space-y-2">
                      <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-emerald-700" />
                        <span>Complete Online (No Branch Visit Required)</span>
                      </div>
                      <ul className="text-xs text-gray-700 space-y-1">
                        {msg.data.digital_options.map((opt, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{opt}</span>
                          </li>
                        ))}
                      </ul>
                      <button className="mt-2 py-1.5 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-md text-xs font-semibold transition-colors flex items-center gap-1">
                        <span>Complete Online Now</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  {/* Documents Required */}
                  {msg.data.required_documents?.length > 0 && (
                    <div className="bg-white p-3 rounded-md border border-gray-200 space-y-2">
                      <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                        <FileCheck className="w-4 h-4 text-[#1D4ED8]" />
                        <span>Required Documents to Prepare</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.data.required_documents.map((doc, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-50 text-gray-700 text-[11px] rounded border border-gray-200 font-medium">
                            • {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ranked Branch Recommendations */}
                  {msg.data.branch_required && msg.data.recommended_branches?.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#1D4ED8]" />
                        <span>Recommended Nearest Branches</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {msg.data.recommended_branches.map((br) => (
                          <div key={br.branch_id} className="bg-white p-3 rounded-md border border-gray-200 space-y-1.5 hover:border-gray-300 transition-colors shadow-xs">
                            <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                              <span>{br.branch_name}</span>
                              <span className="text-blue-700 font-mono">{br.distance_km} km</span>
                            </div>
                            <div className="text-[11px] text-gray-500 flex items-center justify-between font-medium">
                              <span>Est Wait: <strong className="text-emerald-700">{br.estimated_wait_minutes}m</strong></span>
                            </div>
                            <div className="space-y-0.5 pt-1">
                              {br.reasons.map((r, ri) => (
                                <div key={ri} className="text-[10px] text-gray-500">{r}</div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-gray-100 border border-gray-200 p-3 rounded-lg text-xs text-gray-800 max-w-md">
                  {msg.text}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg text-xs text-gray-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1D4ED8] animate-ping" />
                <span>Processing intent and finding best channel options...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your banking request (e.g. bank statement, mobile number change, KYC)..."
            className="flex-1 bg-white border border-gray-300 rounded-md px-3.5 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading}
            className="py-2 px-3.5 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white rounded-md transition-colors shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
