import React, { useState } from 'react';
import { 
  GraduationCap, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  BookOpen, 
  HelpCircle, 
  Activity, 
  FileText, 
  ArrowRight, 
  RotateCcw, 
  Award,
  Stethoscope,
  Copy,
  Check,
  Printer
} from 'lucide-react';
import Markdown from 'react-markdown';
import { ClinicalCase, QuizQuestion, UserRole } from '../types';

interface StudyCenterTabProps {
  userRole: UserRole;
  onAskKlaaytor: (query: string) => void;
}

export const StudyCenterTab: React.FC<StudyCenterTabProps> = ({
  userRole,
  onAskKlaaytor,
}) => {
  const [studySubTab, setStudySubTab] = useState<'case-challenge' | 'quiz' | 'soap-formatter'>('case-challenge');

  // Clinical Case Challenge State
  const [caseSpecialty, setCaseSpecialty] = useState('Cardiology & Emergency Medicine');
  const [caseComplexity, setCaseComplexity] = useState('Intermediate (MS3 / Resident)');
  const [currentCase, setCurrentCase] = useState<ClinicalCase | null>(null);
  const [loadingCase, setLoadingCase] = useState(false);
  const [selectedCaseOption, setSelectedCaseOption] = useState<number | null>(null);
  const [showCaseRationale, setShowCaseRationale] = useState(false);

  // Quiz State
  const [quizTopic, setQuizTopic] = useState('Cardiovascular Pharmacology & Pathology');
  const [quizDifficulty, setQuizDifficulty] = useState('Intermediate');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [showQuizRationale, setShowQuizRationale] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // SOAP Formatter State
  const [rawNotes, setRawNotes] = useState(
    `58yo male with history of HTN and T2DM presents with 3 days of progressive exertional chest tightness. Radiates to left jaw when climbing stairs, relieved after 5 mins rest. No current pain at rest. Vitals: BP 142/88, HR 74, RR 16, O2 98%. Heart: regular rate/rhythm, no murmurs. Lungs clear. ECG in office shows normal sinus rhythm without acute ST elevations, non-specific T wave flattening in V5-V6. Labs: Troponin negative x1. Current meds: Lisinopril 10mg, Metformin 500mg.`
  );
  const [formatType, setFormatType] = useState('SOAP');
  const [formattedNote, setFormattedNote] = useState<string | null>(null);
  const [formattingNote, setFormattingNote] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);

  // Generate Case
  const handleGenerateCase = async () => {
    setLoadingCase(true);
    setCurrentCase(null);
    setSelectedCaseOption(null);
    setShowCaseRationale(false);

    try {
      const res = await fetch('/api/study/case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          specialty: caseSpecialty,
          complexity: caseComplexity,
        }),
      });

      const data = await res.json();
      setCurrentCase(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCase(false);
    }
  };

  // Generate Quiz
  const handleGenerateQuiz = async () => {
    setLoadingQuiz(true);
    setQuizQuestions([]);
    setCurrentQuizIdx(0);
    setSelectedQuizOption(null);
    setShowQuizRationale(false);
    setQuizScore(0);
    setQuizFinished(false);

    try {
      const res = await fetch('/api/study/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: quizTopic,
          difficulty: quizDifficulty,
          count: 5,
        }),
      });

      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        setQuizQuestions(data.questions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleSelectQuizAnswer = (index: number) => {
    if (showQuizRationale) return;
    setSelectedQuizOption(index);
    setShowQuizRationale(true);
    if (index === quizQuestions[currentQuizIdx].correctIndex) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (currentQuizIdx + 1 < quizQuestions.length) {
      setCurrentQuizIdx(prev => prev + 1);
      setSelectedQuizOption(null);
      setShowQuizRationale(false);
    } else {
      setQuizFinished(true);
    }
  };

  // SOAP formatting
  const handleFormatNote = async () => {
    if (!rawNotes.trim() || formattingNote) return;

    setFormattingNote(true);
    setFormattedNote(null);

    try {
      const res = await fetch('/api/study/soap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawClinicalNotes: rawNotes,
          format: formatType,
        }),
      });

      const data = await res.json();
      setFormattedNote(data.formattedNote);
    } catch (err) {
      console.error(err);
    } finally {
      setFormattingNote(false);
    }
  };

  const handleCopyNote = () => {
    if (!formattedNote) return;
    navigator.clipboard.writeText(formattedNote);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Sub navigation pills */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-1.5 sm:gap-2">
        <button
          onClick={() => setStudySubTab('case-challenge')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
            studySubTab === 'case-challenge'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Interactive Clinical Case Challenge</span>
        </button>

        <button
          onClick={() => setStudySubTab('quiz')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
            studySubTab === 'quiz'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Board-Style Quiz & Flashcards</span>
        </button>

        <button
          onClick={() => setStudySubTab('soap-formatter')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
            studySubTab === 'soap-formatter'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>SOAP & SBAR Documentation Assistant</span>
        </button>
      </div>

      {/* 1. CLINICAL CASE CHALLENGE */}
      {studySubTab === 'case-challenge' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-600" />
                Interactive Clinical Case Challenge
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Solve realistic, high-yield clinical patient cases. Practice diagnostic reasoning and evidence-based workup strategies with instant feedback.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Specialty / Domain
                </label>
                <select
                  value={caseSpecialty}
                  onChange={(e) => setCaseSpecialty(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option>Cardiology & Emergency Medicine</option>
                  <option>Pulmonology & Critical Care</option>
                  <option>Neurology & Stroke Workup</option>
                  <option>Endocrinology & Diabetes</option>
                  <option>Gastroenterology & Hepatology</option>
                  <option>Infectious Disease & Microbiology</option>
                  <option>Pediatrics & Adolescent Health</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Target Trainee Level
                </label>
                <select
                  value={caseComplexity}
                  onChange={(e) => setCaseComplexity(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option>Pre-Med / Nursing Student (Foundational)</option>
                  <option>Intermediate (MS3 / USMLE Step 2)</option>
                  <option>Advanced (Resident / Fellow)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleGenerateCase}
                  disabled={loadingCase}
                  className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  {loadingCase ? 'Generating Case...' : 'Generate New Clinical Case'}
                </button>
              </div>
            </div>
          </div>

          {/* Render Case Content */}
          {currentCase && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
              {/* Header */}
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-teal-50 text-teal-800 rounded-md border border-teal-200">
                  {currentCase.specialty} Case
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1.5">{currentCase.title}</h3>
                <p className="text-xs text-slate-500">{currentCase.patientDemographics}</p>
              </div>

              {/* HPI & History */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs sm:text-sm">
                <h4 className="font-bold text-slate-900 uppercase text-xs tracking-wider">
                  Chief Complaint & History of Present Illness (HPI)
                </h4>
                <p className="text-slate-800 leading-relaxed">{currentCase.hpi}</p>
                {currentCase.pmhAndMeds && (
                  <p className="text-slate-600 text-xs pt-1">
                    <span className="font-semibold text-slate-800">PMH & Meds:</span> {currentCase.pmhAndMeds}
                  </p>
                )}
              </div>

              {/* Physical Exam & Diagnostics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                  <h4 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider">Physical Exam</h4>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line">{currentCase.physicalExam}</p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                  <h4 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider">Diagnostic Studies</h4>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line">{currentCase.diagnostics}</p>
                </div>
              </div>

              {/* Clinical Dilemma Decision Point */}
              <div className="p-6 bg-teal-50/60 border border-teal-200 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-teal-950 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-teal-700" />
                  Clinical Decision Dilemma: {currentCase.clinicalDilemma.question}
                </h4>

                <div className="space-y-2">
                  {currentCase.clinicalDilemma.options.map((opt, idx) => {
                    const isSelected = selectedCaseOption === idx;
                    const isCorrect = idx === currentCase.clinicalDilemma.correctIndex;
                    let style = 'bg-white border-slate-200 hover:border-slate-300 text-slate-800';

                    if (showCaseRationale) {
                      if (isCorrect) {
                        style = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                      } else if (isSelected) {
                        style = 'bg-rose-50 border-rose-300 text-rose-950';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedCaseOption(idx);
                          setShowCaseRationale(true);
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-3 ${style}`}
                      >
                        <span className="font-bold uppercase shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="flex-1">{opt}</span>
                        {showCaseRationale && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {showCaseRationale && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {showCaseRationale && (
                  <div className="p-4 bg-white border border-teal-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-2">
                    <p className="font-bold text-teal-900">Clinical Rationale & Mechanism:</p>
                    <p className="text-slate-700 leading-relaxed">{currentCase.clinicalDilemma.rationale}</p>

                    <div className="pt-2 border-t border-slate-100">
                      <p className="font-bold text-slate-900">Final Diagnosis: {currentCase.finalDiagnosis}</p>
                      <p className="text-slate-600 text-xs mt-0.5">{currentCase.managementSummary}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Key Learning Pearls */}
              {currentCase.keyLearningPoints?.length > 0 && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    High-Yield Clinical Takeaways
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {currentCase.keyLearningPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0 mt-1.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. BOARD-STYLE QUIZ & FLASHCARDS */}
      {studySubTab === 'quiz' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-teal-600" />
                High-Yield Board Practice Quiz
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                USMLE Step 1 / Step 2 / NCLEX style multiple-choice questions with full pathophysiological explanations and clinical pearls.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Topic / System
                </label>
                <select
                  value={quizTopic}
                  onChange={(e) => setQuizTopic(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option>Cardiovascular Pharmacology & Pathology</option>
                  <option>Endocrine & Metabolic Disorders</option>
                  <option>Respiratory & Acid-Base Physiology</option>
                  <option>Renal & Electrolyte Management</option>
                  <option>Neurology & Neuroanatomy</option>
                  <option>Microbiology & Antibiotic Selection</option>
                  <option>Gastrointestinal & Hepatic Pathology</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Difficulty Level
                </label>
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option>Foundational (Pre-clinical)</option>
                  <option>Intermediate (Core Clinical)</option>
                  <option>High-Yield Hard (Resident level)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleGenerateQuiz}
                  disabled={loadingQuiz}
                  className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  {loadingQuiz ? 'Generating Quiz...' : 'Start 5-Question Quiz'}
                </button>
              </div>
            </div>
          </div>

          {/* Active Quiz Question Card */}
          {quizQuestions.length > 0 && !quizFinished && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-xs">
                <span className="font-bold text-teal-800 uppercase tracking-wider">
                  Question {currentQuizIdx + 1} of {quizQuestions.length}
                </span>
                <span className="font-semibold text-slate-500">
                  Score: {quizScore} / {currentQuizIdx + (showQuizRationale ? 1 : 0)}
                </span>
              </div>

              {quizQuestions[currentQuizIdx].vignette && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed">
                  {quizQuestions[currentQuizIdx].vignette}
                </div>
              )}

              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                {quizQuestions[currentQuizIdx].question}
              </h3>

              <div className="space-y-2.5">
                {quizQuestions[currentQuizIdx].options.map((opt, idx) => {
                  const isSelected = selectedQuizOption === idx;
                  const isCorrect = idx === quizQuestions[currentQuizIdx].correctIndex;
                  let style = 'bg-white border-slate-200 hover:border-slate-300 text-slate-800';

                  if (showQuizRationale) {
                    if (isCorrect) {
                      style = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                    } else if (isSelected) {
                      style = 'bg-rose-50 border-rose-300 text-rose-950';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectQuizAnswer(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-3 ${style}`}
                    >
                      <span className="font-bold uppercase shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="flex-1">{opt}</span>
                      {showQuizRationale && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      {showQuizRationale && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {showQuizRationale && (
                <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs sm:text-sm">
                  <div>
                    <h4 className="font-bold text-slate-900">Explanation & Pathophysiology:</h4>
                    <p className="text-slate-700 leading-relaxed mt-1">
                      {quizQuestions[currentQuizIdx].explanation}
                    </p>
                  </div>

                  <div className="p-3 bg-teal-50/80 border border-teal-200 rounded-xl text-teal-950">
                    <span className="font-bold">⭐ High-Yield Clinical Pearl: </span>
                    {quizQuestions[currentQuizIdx].highYieldPearl}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleNextQuizQuestion}
                      className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <span>{currentQuizIdx + 1 < quizQuestions.length ? 'Next Question' : 'Complete Quiz'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quiz Completion Summary Card */}
          {quizFinished && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center mx-auto shadow-xs">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Quiz Completed!</h3>
              <p className="text-sm text-slate-600">
                You scored <span className="font-bold text-teal-700">{quizScore}</span> out of <span className="font-bold">{quizQuestions.length}</span> ({Math.round((quizScore / quizQuestions.length) * 100)}%)
              </p>

              <div className="pt-3 flex justify-center gap-3">
                <button
                  onClick={handleGenerateQuiz}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Try Another Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. SOAP & SBAR CLINICAL DOCUMENTATION ASSISTANT */}
      {studySubTab === 'soap-formatter' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                Clinical Documentation & Note Structuring Assistant
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Assists medical students and trainees in formatting raw patient encounter findings into standard SOAP or SBAR structure. (Non-final draft for educational review).
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Raw Encounter Notes & Vitals:
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Format:</span>
                  {(['SOAP', 'SBAR'] as string[]).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormatType(fmt)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        formatType === fmt ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={6}
                value={rawNotes}
                onChange={(e) => setRawNotes(e.target.value)}
                placeholder="Type or paste unstructured patient interview, exam, vitals, labs, and plan..."
                className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono leading-relaxed"
              />

              <div className="flex justify-end pt-1">
                <button
                  onClick={handleFormatNote}
                  disabled={!rawNotes.trim() || formattingNote}
                  className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {formattingNote ? 'Structuring Clinical Note...' : `Format into ${formatType} Note`}
                </button>
              </div>
            </div>
          </div>

          {/* Formatted Note Output */}
          {formattedNote && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-900 text-white rounded-md">
                    {formatType} Clinical Draft
                  </span>
                  <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md font-semibold">
                    Non-Final Draft • Requires Physician Review
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyNote}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
                  >
                    {copiedNote ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                    {copiedNote ? 'Copied' : 'Copy Note'}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                </div>
              </div>

              <div className="prose prose-sm max-w-none text-slate-800 font-mono text-xs leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-200">
                <Markdown>{formattedNote}</Markdown>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
