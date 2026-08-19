import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  AlertTriangle, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  HelpCircle, 
  RefreshCw, 
  ClipboardList,
  ShieldCheck,
  Stethoscope,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import Markdown from 'react-markdown';
import { ChatMessage, UserRole, Medication, Appointment } from '../types';

interface AssistantTabProps {
  userRole: UserRole;
  onNavigateTab?: (tab: any) => void;
  onOpenDoctorQuestions: (questions: string[]) => void;
  medications?: Medication[];
  appointments?: Appointment[];
  prefillMessage?: string | null;
  onClearPrefill?: () => void;
}

export const AssistantTab: React.FC<AssistantTabProps> = ({
  userRole,
  onNavigateTab,
  onOpenDoctorQuestions,
  medications = [],
  appointments = [],
  prefillMessage,
  onClearPrefill,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: `Hello! I am **Klaaytor**, your intelligent healthcare AI assistant.\n\nI can help you:
- **Understand** diseases, medical terms, symptoms, and lab results in plain language.
- **Prepare** high-priority questions to ask your doctor at your next appointment.
- **Organize** your medication schedules and health documentation safely.
- **Explore** anatomy and clinical concepts (tailored for patients, students, or clinicians).

*Note: I provide educational information to support—not replace—the care of your licensed healthcare professional. If you are experiencing a medical emergency, please call 911 or your local emergency number immediately.*

How can I assist your health journey today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeEmergencyAlert, setActiveEmergencyAlert] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    { label: 'What does high blood pressure mean?', prompt: 'What does high blood pressure mean in simple terms, and why does it matter?' },
    { label: 'Causes of frequent headaches', prompt: 'What are common causes of headaches, and when should a headache be evaluated urgently by a doctor?' },
    { label: 'Questions to ask my doctor', prompt: 'I have an upcoming doctor visit for general fatigue and high cholesterol. What key questions should I prepare to ask my physician?' },
    { label: 'Explain lab results', prompt: 'Can you explain what a Comprehensive Metabolic Panel (CMP) tests for, and what fasting glucose and eGFR mean?' },
    { label: 'Teach me human anatomy', prompt: 'Can you give me a clear educational breakdown of the cardiovascular system and how blood circulates through the heart chambers?' },
    { label: 'Help organize medications', prompt: 'What are best practices for safely organizing multiple daily medications and avoiding missed doses?' },
  ];

  const studentPrompts = [
    { label: 'Pathophysiology of Heart Failure', prompt: 'Explain the neurohormonal pathophysiology and compensatory mechanisms in HFrEF vs HFpEF.' },
    { label: 'Differential for Acute Chest Pain', prompt: 'Provide a structured clinical differential diagnosis for acute pleuritic vs ischemic chest pain.' },
    { label: 'USMLE Pharmacology Pearl', prompt: 'Summarize the mechanism, adverse effects, and contraindications of SGLT2 inhibitors and GLP-1 agonists.' },
  ];

  const currentPrompts = userRole === 'student' ? [...studentPrompts, ...quickPrompts.slice(0, 3)] : quickPrompts;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (prefillMessage && prefillMessage.trim()) {
      handleSendMessage(prefillMessage);
      onClearPrefill?.();
    }
  }, [prefillMessage]);

  // Red flag detector in user text
  const checkRedFlags = (text: string) => {
    const lower = text.toLowerCase();
    const urgentKeywords = [
      'crushing chest pain',
      'chest pressure radiating',
      'sudden numbness on one side',
      'face drooping',
      'slurred speech',
      'cannot breathe',
      'severe shortness of breath',
      'worst headache of my life',
      'thunderclap headache',
      'coughing up large amounts of blood',
      'suicidal',
      'overdose',
      'anaphylaxis',
      'lips turning blue',
    ];

    for (const kw of urgentKeywords) {
      if (lower.includes(kw)) {
        return `Urgent Red-Flag Alert Detected: Symptoms mentioning "${kw}" may indicate a medical emergency. Please seek immediate in-person emergency care or call 911/112.`;
      }
    }
    return null;
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      userRole,
    };

    const redFlag = checkRedFlags(text);
    if (redFlag) {
      setActiveEmergencyAlert(redFlag);
    }

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Build context including active medications if relevant
      let topicContext = '';
      if (medications && medications.length > 0) {
        const activeList = medications.filter(m => m.active).map(m => `${m.name} (${m.dosage})`).join(', ');
        topicContext = `Patient's active medications: ${activeList}`;
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
          userRole,
          topicContext,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server error');
      }

      const replyContent = data.reply || data.fallbackReply;

      // Extract doctor questions if generated
      const extractedQuestions: string[] = [];
      const questionLines = replyContent.split('\n');
      questionLines.forEach((line: string) => {
        if ((line.includes('?') && (line.startsWith('- ') || line.startsWith('* ') || /^\d+\./.test(line.trim()))) || line.toLowerCase().includes('ask your doctor')) {
          extractedQuestions.push(line.replace(/^[-*0-9.]+\s*/, '').trim());
        }
      });

      const assistantMessage: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedQuestions: extractedQuestions.length > 0 ? extractedQuestions.slice(0, 5) : undefined,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('Chat send error:', err);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `I encountered a momentary connectivity issue. If this is an urgent health concern, please contact your local healthcare provider or emergency room directly. (Error: ${err.message || 'Network issue'})`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeech = (msgId: string, text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown syntax for cleaner speech
    const cleanText = text.replace(/[*#_`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExtractAndOpenDoctorQuestions = (content: string) => {
    const lines = content.split('\n');
    const questions: string[] = [];
    lines.forEach(l => {
      const trimmed = l.trim();
      if (trimmed.endsWith('?') && (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\./.test(trimmed))) {
        questions.push(trimmed.replace(/^[-*0-9.]+\s*/, ''));
      }
    });

    if (questions.length === 0) {
      questions.push('What does this health information mean for my specific medical history?');
      questions.push('Are there any lifestyle adjustments or tests you recommend?');
      questions.push('What symptoms should prompt me to contact your office sooner?');
    }

    onOpenDoctorQuestions(questions);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[580px] max-w-5xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Assistant Header & Persona Indicator */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">Klaaytor AI Medical Assistant</h2>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Safety Verified
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Active Mode: <span className="font-semibold text-slate-700 capitalize">{userRole}</span> • Evidence-Based Health Education
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('health-info')}
            className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden sm:inline">Health Info Hub</span>
          </button>
          <button
            onClick={() => onNavigateTab('documents')}
            className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <ClipboardList className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden sm:inline">Analyze Labs</span>
          </button>
        </div>
      </div>

      {/* Emergency Alert Banner if triggered */}
      {activeEmergencyAlert && (
        <div className="bg-rose-50 border-b border-rose-200 p-3 px-4 flex items-start justify-between gap-3 text-xs text-rose-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">{activeEmergencyAlert}</p>
              <p className="text-[11px] text-rose-700 mt-0.5">
                Do not wait for an online response. Call emergency services (911 or 112) immediately.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveEmergencyAlert(null)}
            className="text-rose-500 hover:text-rose-800 font-bold text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50/40">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                  isUser
                    ? 'bg-slate-800 text-white'
                    : 'bg-teal-600 text-white ring-2 ring-teal-100'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div className={`max-w-[85%] sm:max-w-[78%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                    isUser
                      ? 'bg-slate-900 text-white rounded-tr-none'
                      : msg.isError
                      ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-tl-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                  }`}
                >
                  <div className="prose prose-sm max-w-none text-xs sm:text-sm text-inherit">
                    <Markdown>{msg.content}</Markdown>
                  </div>

                  {/* Suggestion action pills on assistant messages */}
                  {!isUser && (
                    <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleSpeech(msg.id, msg.content)}
                          className="p-1 rounded-md text-slate-400 hover:text-teal-600 hover:bg-slate-100 transition-colors"
                          title={speakingMsgId === msg.id ? 'Stop speaking' : 'Read aloud'}
                        >
                          {speakingMsgId === msg.id ? (
                            <VolumeX className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="p-1 rounded-md text-slate-400 hover:text-teal-600 hover:bg-slate-100 transition-colors"
                          title="Copy text"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-teal-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <button
                        onClick={() => handleExtractAndOpenDoctorQuestions(msg.content)}
                        className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2 py-1 rounded-lg flex items-center gap-1 transition-colors"
                      >
                        <Stethoscope className="w-3 h-3" />
                        Prepare Questions for Doctor
                      </button>
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl rounded-tl-none bg-white border border-slate-200 text-slate-600 shadow-xs flex items-center gap-2 text-xs">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />
              <span>Klaaytor is synthesizing medical evidence & safety rules...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 overflow-x-auto no-scrollbar flex items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-400 shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-teal-600" /> Suggested:
        </span>
        {currentPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p.prompt)}
            disabled={loading}
            className="whitespace-nowrap text-[11px] font-medium px-2.5 py-1 rounded-full bg-white hover:bg-teal-50 hover:text-teal-800 text-slate-600 border border-slate-200 transition-colors shrink-0 shadow-2xs"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask Klaaytor about a symptom, lab, disease, or medication (${userRole} mode)...`}
            disabled={loading}
            className="flex-1 text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-slate-50 focus:bg-white text-slate-900 placeholder:text-slate-400 transition-all"
          />
          <button
            id="btn-send-message"
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 sm:px-4 sm:py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-xs transition-colors"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
        <p className="text-[10px] text-slate-400 mt-1.5 text-center">
          Klaaytor synthesizes clinical information for education. Always consult a licensed doctor for personal diagnostic evaluations.
        </p>
      </div>
    </div>
  );
};
