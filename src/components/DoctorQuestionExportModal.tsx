import React, { useState } from 'react';
import { FileText, CheckSquare, Square, Printer, Copy, Check, X, Plus, Trash2, Calendar, Stethoscope } from 'lucide-react';
import { Medication } from '../types';

interface DoctorQuestionExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuestions: string[];
  doctorName?: string;
  specialty?: string;
  appointmentDate?: string;
  medications?: Medication[];
}

export const DoctorQuestionExportModal: React.FC<DoctorQuestionExportModalProps> = ({
  isOpen,
  onClose,
  initialQuestions,
  doctorName = 'My Healthcare Provider',
  specialty = 'Clinical Visit',
  appointmentDate = '',
  medications = [],
}) => {
  const [questions, setQuestions] = useState<string[]>(initialQuestions);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [checkedQuestions, setCheckedQuestions] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [patientNotes, setPatientNotes] = useState('');

  if (!isOpen) return null;

  const toggleCheck = (index: number) => {
    setCheckedQuestions(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const handleAddQuestion = () => {
    if (!newQuestionText.trim()) return;
    setQuestions(prev => [...prev, newQuestionText.trim()]);
    setNewQuestionText('');
  };

  const handleDeleteQuestion = (index: number) => {
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const generateFullText = () => {
    let output = `=======================================================\n`;
    output += `KLAAYTOR DOCTOR VISIT PREPARATION & QUESTION CHECKLIST\n`;
    output += `=======================================================\n`;
    output += `Doctor/Specialist: ${doctorName} (${specialty})\n`;
    if (appointmentDate) output += `Appointment Date: ${appointmentDate}\n`;
    output += `Generated on: ${new Date().toLocaleDateString()} via Klaaytor Healthcare AI\n\n`;

    output += `--- QUESTIONS TO ASK MY DOCTOR ---\n`;
    questions.forEach((q, i) => {
      const mark = checkedQuestions[i] ? '[X]' : '[ ]';
      output += `${mark} ${i + 1}. ${q}\n`;
    });

    if (patientNotes.trim()) {
      output += `\n--- MY SYMPTOMS & TIMELINE NOTES ---\n${patientNotes}\n`;
    }

    if (medications.length > 0) {
      output += `\n--- CURRENT MEDICATIONS & SUPPLEMENTS ---\n`;
      medications.filter(m => m.active).forEach((m, idx) => {
        output += `${idx + 1}. ${m.name} (${m.dosage}) - ${m.frequency} [Purpose: ${m.purpose}]\n`;
      });
    }

    output += `\n=======================================================\n`;
    output += `Note: This sheet is prepared to facilitate patient-physician dialogue.\n`;
    return output;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateFullText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-teal-50/60 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Doctor Visit Preparation Checklist
              </h2>
              <p className="text-xs text-slate-600">
                Structured questions & clinical notes ready to print or bring to your appointment
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Appointment Meta Banner */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <span className="font-semibold text-slate-900">{doctorName}</span>
              <span className="text-slate-400">•</span>
              <span>{specialty}</span>
            </div>
            {appointmentDate && (
              <div className="flex items-center gap-1 text-slate-500 font-medium">
                <Calendar className="w-3.5 h-3.5 text-teal-600" />
                <span>{appointmentDate}</span>
              </div>
            )}
          </div>

          {/* Question List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Questions for Your Doctor ({questions.length})
              </h3>
              <span className="text-[11px] text-slate-500">
                Click box to check off during visit
              </span>
            </div>

            <div className="space-y-2">
              {questions.map((q, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border transition-colors flex items-start gap-3 ${
                    checkedQuestions[idx] ? 'bg-teal-50/50 border-teal-200' : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button
                    onClick={() => toggleCheck(idx)}
                    className="mt-0.5 text-slate-400 hover:text-teal-600 transition-colors shrink-0"
                  >
                    {checkedQuestions[idx] ? (
                      <CheckSquare className="w-4 h-4 text-teal-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                  <span className={`text-xs flex-1 ${checkedQuestions[idx] ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                    {q}
                  </span>
                  <button
                    onClick={() => handleDeleteQuestion(idx)}
                    className="text-slate-300 hover:text-rose-500 transition-colors p-0.5 shrink-0"
                    title="Remove question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {questions.length === 0 && (
                <p className="text-xs text-slate-400 italic py-4 text-center">
                  No questions in checklist yet. Add questions below!
                </p>
              )}
            </div>

            {/* Add Custom Question */}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={newQuestionText}
                onChange={e => setNewQuestionText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddQuestion()}
                placeholder="Add custom question for your doctor..."
                className="flex-1 text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              />
              <button
                onClick={handleAddQuestion}
                className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>

          {/* Notes & Timeline */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">
              Personal Symptoms & Questions Notes (Optional)
            </h3>
            <textarea
              rows={3}
              value={patientNotes}
              onChange={e => setPatientNotes(e.target.value)}
              placeholder="e.g. Started feeling morning stiffness 2 weeks ago; worse after walking. Blood pressure logs show 135/88 average..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
            />
          </div>

          {/* Current Meds Preview */}
          {medications.length > 0 && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Active Medications Included on Sheet ({medications.filter(m => m.active).length}):
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {medications.filter(m => m.active).map(m => (
                  <span key={m.id} className="text-[11px] px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700">
                    {m.name} ({m.dosage})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500">
            Encourages proactive patient-clinician communication
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-white text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              {copied ? 'Copied!' : 'Copy Text'}
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
