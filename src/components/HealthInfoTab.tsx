import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Heart, 
  Brain, 
  Wind, 
  Activity, 
  Shield, 
  Filter, 
  AlertCircle, 
  Sparkles, 
  Printer, 
  ChevronRight, 
  Stethoscope, 
  HelpCircle,
  FileText,
  Clock,
  User,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import Markdown from 'react-markdown';
import { ANATOMY_SYSTEMS, MEDICAL_DICTIONARY } from '../data/medicalData';
import { AnatomySystem, MedicalDictionaryItem, SymptomEvaluationResult, UserRole } from '../types';

interface HealthInfoTabProps {
  userRole: UserRole;
  onAskKlaaytor: (query: string) => void;
  onOpenDoctorQuestions: (questions: string[]) => void;
}

export const HealthInfoTab: React.FC<HealthInfoTabProps> = ({
  userRole,
  onAskKlaaytor,
  onOpenDoctorQuestions,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'anatomy' | 'dictionary' | 'symptoms' | 'education'>('anatomy');

  // Anatomy state
  const [selectedSystem, setSelectedSystem] = useState<AnatomySystem>(ANATOMY_SYSTEMS[0]);

  // Dictionary state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [customTermPrompt, setCustomTermPrompt] = useState('');
  const [customTermResult, setCustomTermResult] = useState<string | null>(null);
  const [loadingCustomTerm, setLoadingCustomTerm] = useState(false);

  // Symptom Clarifier state
  const [symptomsInput, setSymptomsInput] = useState('');
  const [durationInput, setDurationInput] = useState('');
  const [ageGroup, setAgeGroup] = useState('Adult (18-64)');
  const [severityLevel, setSeverityLevel] = useState('Moderate');
  const [symptomResult, setSymptomResult] = useState<SymptomEvaluationResult | null>(null);
  const [symptomLoading, setSymptomLoading] = useState(false);

  // Personalized Education Pamphlet state
  const [pamphletTopic, setPamphletTopic] = useState('Living with Type 2 Diabetes');
  const [pamphletAudience, setPamphletAudience] = useState(userRole);
  const [pamphletGoals, setPamphletGoals] = useState('Practical daily self-care, blood sugar tracking, and diet tips');
  const [pamphletContent, setPamphletContent] = useState<string | null>(null);
  const [pamphletLoading, setPamphletLoading] = useState(false);

  // Filter dictionary
  const categories = ['All', 'Cardiology', 'Laboratory', 'Neurology', 'Pharmacology', 'Gastroenterology', 'Respiratory', 'Endocrinology'];
  const filteredDictionary = MEDICAL_DICTIONARY.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.simpleDefinition.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.clinicalDetail.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const getSystemIcon = (iconName: string) => {
    switch (iconName) {
      case 'Heart': return <Heart className="w-5 h-5" />;
      case 'Brain': return <Brain className="w-5 h-5" />;
      case 'Wind': return <Wind className="w-5 h-5" />;
      case 'Activity': return <Activity className="w-5 h-5" />;
      case 'Shield': return <Shield className="w-5 h-5" />;
      case 'Filter': return <Filter className="w-5 h-5" />;
      default: return <Heart className="w-5 h-5" />;
    }
  };

  const handleExplainCustomTerm = async (termToExplain?: string) => {
    const term = termToExplain || customTermPrompt;
    if (!term.trim() || loadingCustomTerm) return;

    setLoadingCustomTerm(true);
    setCustomTermResult(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `Please explain the medical term or procedure "${term}" in simple, clear language with an analogy, common clinical context, and questions a patient can ask their doctor.`,
            },
          ],
          userRole,
        }),
      });
      const data = await res.json();
      setCustomTermResult(data.reply || data.fallbackReply);
    } catch (err) {
      setCustomTermResult('Unable to retrieve term definition. Please try again.');
    } finally {
      setLoadingCustomTerm(false);
    }
  };

  const handleEvaluateSymptoms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomsInput.trim() || symptomLoading) return;

    setSymptomLoading(true);
    setSymptomResult(null);

    try {
      const res = await fetch('/api/symptom-navigator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: symptomsInput,
          duration: durationInput,
          ageGroup,
          severity: severityLevel,
        }),
      });
      const data = await res.json();
      setSymptomResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSymptomLoading(false);
    }
  };

  const handleGeneratePamphlet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pamphletTopic.trim() || pamphletLoading) return;

    setPamphletLoading(true);
    setPamphletContent(null);

    try {
      const res = await fetch('/api/generate-education', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: pamphletTopic,
          audience: pamphletAudience,
          specificGoals: pamphletGoals,
        }),
      });
      const data = await res.json();
      setPamphletContent(data.content);
    } catch (err) {
      console.error(err);
    } finally {
      setPamphletLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Sub navigation pills */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-1.5 sm:gap-2">
        <button
          onClick={() => setActiveSubTab('anatomy')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
            activeSubTab === 'anatomy'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Human Anatomy & Organ Systems</span>
        </button>

        <button
          onClick={() => setActiveSubTab('dictionary')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
            activeSubTab === 'dictionary'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Medical Dictionary & Terms</span>
        </button>

        <button
          onClick={() => setActiveSubTab('symptoms')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
            activeSubTab === 'symptoms'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>Symptom Clarifier & Triage</span>
        </button>

        <button
          onClick={() => setActiveSubTab('education')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
            activeSubTab === 'education'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Education Guide Generator</span>
        </button>
      </div>

      {/* 1. ANATOMY & ORGAN SYSTEMS VIEW */}
      {activeSubTab === 'anatomy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Systems Sidebar Selector */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              Select Body System ({ANATOMY_SYSTEMS.length})
            </h3>
            <div className="space-y-2">
              {ANATOMY_SYSTEMS.map((system) => {
                const isSelected = selectedSystem.id === system.id;
                return (
                  <button
                    key={system.id}
                    onClick={() => setSelectedSystem(system)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-teal-50 border-teal-300 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isSelected ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {getSystemIcon(system.iconName)}
                      </div>
                      <div>
                        <h4 className={`text-xs font-bold ${isSelected ? 'text-teal-950' : 'text-slate-900'}`}>
                          {system.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{system.subtitle}</p>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-teal-700' : 'text-slate-300'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Anatomy Display Panel */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
                  {getSystemIcon(selectedSystem.iconName)}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{selectedSystem.name}</h2>
                  <p className="text-xs text-teal-700 font-medium">{selectedSystem.subtitle}</p>
                </div>
              </div>

              <button
                onClick={() => onAskKlaaytor(`Teach me more about the anatomy and physiological functions of the ${selectedSystem.name}`)}
                className="px-3.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                Ask Klaaytor About This System
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {selectedSystem.description}
            </p>

            {/* Organs & Key Functions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-teal-600" />
                  Primary Organs & Structures
                </h4>
                <ul className="space-y-1 text-xs text-slate-700">
                  {selectedSystem.primaryOrgans.map((org, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0" />
                      <span>{org}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                  Key Physiological Functions
                </h4>
                <ul className="space-y-1 text-xs text-slate-700">
                  {selectedSystem.keyFunctions.map((fn, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0 mt-1" />
                      <span>{fn}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Common Conditions & Healthy Habits */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                  Common Clinical Conditions
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSystem.commonConditions.map((cond, i) => (
                    <span
                      key={i}
                      onClick={() => onAskKlaaytor(`What is ${cond} and what are its common causes, symptoms, and treatments?`)}
                      className="cursor-pointer text-[11px] px-2.5 py-1 bg-white border border-amber-200 hover:border-amber-400 text-amber-900 rounded-lg transition-colors font-medium"
                    >
                      {cond} →
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-emerald-700" />
                  Evidence-Based Healthy Habits
                </h4>
                <ul className="space-y-1 text-xs text-emerald-900">
                  {selectedSystem.healthyHabits.map((habit, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span>{habit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MEDICAL DICTIONARY VIEW */}
      {activeSubTab === 'dictionary' && (
        <div className="space-y-6">
          {/* Search and AI Term Decoder Bar */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
              {/* Filter Search */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search 100+ medical terms, conditions, or laboratory tests..."
                  className="w-full text-xs sm:text-sm pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-slate-50 focus:bg-white"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full md:w-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedCategory === cat
                        ? 'bg-teal-600 text-white font-semibold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Instant AI Explainer Input */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 shrink-0 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" /> Can't find a term?
              </span>
              <input
                type="text"
                value={customTermPrompt}
                onChange={(e) => setCustomTermPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleExplainCustomTerm()}
                placeholder="Type any medical word or acronym (e.g. 'Auscultation', 'Troponin', 'Hypokalemia')..."
                className="flex-1 text-xs px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                onClick={() => handleExplainCustomTerm()}
                disabled={!customTermPrompt.trim() || loadingCustomTerm}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-colors whitespace-nowrap"
              >
                {loadingCustomTerm ? 'Decoding...' : 'Explain with Klaaytor'}
              </button>
            </div>

            {/* Custom Term Result Box */}
            {customTermResult && (
              <div className="p-4 bg-teal-50/70 border border-teal-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-teal-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-teal-600" />
                    Klaaytor Plain-Language Explanation:
                  </h4>
                  <button
                    onClick={() => setCustomTermResult(null)}
                    className="text-xs text-slate-400 hover:text-slate-700"
                  >
                    Dismiss
                  </button>
                </div>
                <div className="prose prose-sm max-w-none text-slate-700">
                  <Markdown>{customTermResult}</Markdown>
                </div>
              </div>
            )}
          </div>

          {/* Dictionary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDictionary.map((item) => (
              <div
                key={item.id}
                className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-teal-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.term}</h3>
                      {item.pronunciationGuide && (
                        <p className="text-[11px] text-teal-700 font-mono italic">
                          /{item.pronunciationGuide}/
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
                      {item.category}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed font-medium mb-3">
                    {item.simpleDefinition}
                  </p>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-600 leading-normal mb-3">
                    <span className="font-semibold text-slate-800">Clinical Context: </span>
                    {item.clinicalDetail}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {item.commonExamplesOrRelated?.slice(0, 2).map((rel, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                        {rel}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => onAskKlaaytor(`Explain ${item.term} in deep clinical detail with patient counseling tips`)}
                    className="text-[11px] font-semibold text-teal-600 hover:text-teal-800 flex items-center gap-1"
                  >
                    Ask Klaaytor →
                  </button>
                </div>
              </div>
            ))}

            {filteredDictionary.length === 0 && (
              <div className="col-span-2 text-center py-12 bg-white rounded-2xl border border-slate-200">
                <p className="text-sm text-slate-500">No terms matching "{searchTerm}" in this category.</p>
                <button
                  onClick={() => handleExplainCustomTerm(searchTerm)}
                  className="mt-3 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold"
                >
                  Ask Klaaytor to Explain "{searchTerm}"
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. SYMPTOM CLARIFIER & TRIAGE NAVIGATOR */}
      {activeSubTab === 'symptoms' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="max-w-3xl mb-6">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-teal-600" />
                Symptom Clarifier & Educational Triage
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Describe your symptoms for an objective educational analysis, red-flag awareness, and structured questions for your doctor. (Non-diagnostic).
              </p>
            </div>

            <form onSubmit={handleEvaluateSymptoms} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Describe Primary Symptoms *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={symptomsInput}
                    onChange={(e) => setSymptomsInput(e.target.value)}
                    placeholder="e.g. Throbbing left-sided headache with light sensitivity and mild nausea for the past 2 days..."
                    className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={durationInput}
                      onChange={(e) => setDurationInput(e.target.value)}
                      placeholder="e.g. 2 days, 3 weeks"
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Age Bracket
                    </label>
                    <select
                      value={ageGroup}
                      onChange={(e) => setAgeGroup(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option>Child / Adolescent (under 18)</option>
                      <option>Young Adult (18-35)</option>
                      <option>Adult (36-64)</option>
                      <option>Senior Adult (65+)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">Severity:</span>
                  {(['Mild', 'Moderate', 'Severe'] as string[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSeverityLevel(lvl)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        severityLevel === lvl
                          ? 'bg-slate-800 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={!symptomsInput.trim() || symptomLoading}
                  className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {symptomLoading ? 'Evaluating Safely...' : 'Analyze Symptoms'}
                </button>
              </div>
            </form>
          </div>

          {/* Symptom Evaluation Results */}
          {symptomResult && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
              {/* Triage Level Banner */}
              <div className={`p-4 rounded-xl border flex items-start justify-between gap-3 ${
                symptomResult.triageLevel === 'EMERGENCY'
                  ? 'bg-rose-50 border-rose-300 text-rose-950'
                  : symptomResult.triageLevel === 'URGENT_CARE'
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-teal-50 border-teal-300 text-teal-950'
              }`}>
                <div className="flex items-start gap-3">
                  <AlertTriangle className={`w-5 h-5 mt-0.5 shrink-0 ${
                    symptomResult.triageLevel === 'EMERGENCY' ? 'text-rose-600' : 'text-teal-600'
                  }`} />
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider">
                      Recommended Triage Level: {symptomResult.triageLevel.replace(/_/g, ' ')}
                    </h3>
                    <p className="text-xs mt-1 font-medium">{symptomResult.triageReasoning}</p>
                  </div>
                </div>
              </div>

              {/* Red Flags to Watch For */}
              {symptomResult.redFlagsToWatchFor?.length > 0 && (
                <div className="p-4 bg-rose-50/80 border border-rose-200 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    Critical Red Flags Requiring Immediate Emergency Care:
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-rose-950">
                    {symptomResult.redFlagsToWatchFor.map((rf, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-600 shrink-0" />
                        <span>{rf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Potential Causes (Educational Differential) */}
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                  Possible Medical Considerations (To Discuss with Physician)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {symptomResult.potentialCauses?.map((cause, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900">{cause.condition}</h4>
                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-600">
                          {cause.likelihood}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{cause.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Questions for Doctor with Export Trigger */}
              <div className="p-4 bg-teal-50/60 border border-teal-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-teal-950 uppercase tracking-wider">
                    Prepared Questions for Your Doctor ({symptomResult.questionsForDoctor?.length || 0})
                  </h4>
                  <p className="text-xs text-teal-800 mt-0.5">
                    Export to a printable checklist to bring to your clinical visit.
                  </p>
                </div>
                <button
                  onClick={() => onOpenDoctorQuestions(symptomResult.questionsForDoctor || [])}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  View & Print Doctor Checklist
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. PERSONALIZED HEALTH EDUCATION PAMPHLET GENERATOR */}
      {activeSubTab === 'education' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                Personalized Health Education Guide Generator
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Create comprehensive, patient-friendly or clinical educational handouts on any disease, procedure, or lifestyle management topic.
              </p>
            </div>

            <form onSubmit={handleGeneratePamphlet} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Health Topic / Condition *
                  </label>
                  <input
                    type="text"
                    required
                    value={pamphletTopic}
                    onChange={(e) => setPamphletTopic(e.target.value)}
                    placeholder="e.g. Managing Hypertension, Post-Op Knee Arthroscopy, Celiac Diet"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Target Audience
                  </label>
                  <select
                    value={pamphletAudience}
                    onChange={(e) => setPamphletAudience(e.target.value as UserRole)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="patient">Patient & Caregiver (Plain Language)</option>
                    <option value="student">Medical / Nursing Student (Pathophysiology)</option>
                    <option value="clinician">Healthcare Professional (Clinical Protocol)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Specific Focus Goals
                  </label>
                  <input
                    type="text"
                    value={pamphletGoals}
                    onChange={(e) => setPamphletGoals(e.target.value)}
                    placeholder="e.g. Nutrition, warning signs, medication timing"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={!pamphletTopic.trim() || pamphletLoading}
                  className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {pamphletLoading ? 'Authoring Guide...' : 'Generate Health Education Guide'}
                </button>
              </div>
            </form>
          </div>

          {/* Generated Guide Display */}
          {pamphletContent && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                    Klaaytor Clinical Education Series
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{pamphletTopic}</h3>
                </div>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF Handout
                </button>
              </div>

              <div className="prose prose-sm max-w-none text-slate-800 leading-relaxed">
                <Markdown>{pamphletContent}</Markdown>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
                Evidence-based patient education guide created by Klaaytor AI. Discuss all individual treatment plans with your doctor.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
