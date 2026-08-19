import React, { useState } from 'react';
import { 
  Pill, 
  Plus, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Edit3, 
  Sparkles, 
  Info, 
  HelpCircle,
  Stethoscope,
  Calendar,
  X
} from 'lucide-react';
import Markdown from 'react-markdown';
import { Medication, MedicationSafetyCheckResult, UserRole } from '../types';

interface MedicationsTabProps {
  medications: Medication[];
  setMedications: React.Dispatch<React.SetStateAction<Medication[]>>;
  userRole: UserRole;
  onAskKlaaytor: (query: string) => void;
  onOpenDoctorQuestions: (questions: string[]) => void;
}

export const MedicationsTab: React.FC<MedicationsTabProps> = ({
  medications,
  setMedications,
  userRole,
  onAskKlaaytor,
  onOpenDoctorQuestions,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);

  // Interaction checker state
  const [safetyCheckResult, setSafetyCheckResult] = useState<MedicationSafetyCheckResult | null>(null);
  const [checkingSafety, setCheckingSafety] = useState(false);
  const [additionalConditions, setAdditionalConditions] = useState('Hypertension, Mild Osteoarthritis');
  const [knownAllergies, setKnownAllergies] = useState('Penicillin');

  // Single med explanation state
  const [selectedMedToExplain, setSelectedMedToExplain] = useState<string | null>(null);
  const [medExplanation, setMedExplanation] = useState<string | null>(null);
  const [explainingMed, setExplainingMed] = useState(false);

  // Add/Edit Form State
  const [formName, setFormName] = useState('');
  const [formDosage, setFormDosage] = useState('');
  const [formFrequency, setFormFrequency] = useState('Once daily');
  const [formTimes, setFormTimes] = useState<('Morning' | 'Noon' | 'Evening' | 'Bedtime')[]>(['Morning']);
  const [formPurpose, setFormPurpose] = useState('');
  const [formDoctor, setFormDoctor] = useState('');
  const [formRefill, setFormRefill] = useState('');
  const [formInstructions, setFormInstructions] = useState('');

  const openAddModal = () => {
    setEditingMed(null);
    setFormName('');
    setFormDosage('');
    setFormFrequency('Once daily');
    setFormTimes(['Morning']);
    setFormPurpose('');
    setFormDoctor('');
    setFormRefill('');
    setFormInstructions('');
    setShowAddModal(true);
  };

  const openEditModal = (med: Medication) => {
    setEditingMed(med);
    setFormName(med.name);
    setFormDosage(med.dosage);
    setFormFrequency(med.frequency);
    setFormTimes(med.timeOfDay);
    setFormPurpose(med.purpose);
    setFormDoctor(med.prescribingDoctor || '');
    setFormRefill(med.refillDate || '');
    setFormInstructions(med.specialInstructions || '');
    setShowAddModal(true);
  };

  const handleSaveMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingMed) {
      setMedications(prev => prev.map(m => m.id === editingMed.id ? {
        ...m,
        name: formName.trim(),
        dosage: formDosage.trim(),
        frequency: formFrequency,
        timeOfDay: formTimes,
        purpose: formPurpose.trim(),
        prescribingDoctor: formDoctor.trim(),
        refillDate: formRefill,
        specialInstructions: formInstructions.trim(),
      } : m));
    } else {
      const newMed: Medication = {
        id: `med-${Date.now()}`,
        name: formName.trim(),
        dosage: formDosage.trim() || 'Standard Dose',
        frequency: formFrequency,
        timeOfDay: formTimes,
        purpose: formPurpose.trim() || 'Health maintenance',
        prescribingDoctor: formDoctor.trim() || 'Primary Care Provider',
        refillDate: formRefill || '2026-10-01',
        specialInstructions: formInstructions.trim(),
        active: true,
        takenToday: false,
      };
      setMedications(prev => [...prev, newMed]);
    }
    setShowAddModal(false);
  };

  const toggleMedActive = (id: string) => {
    setMedications(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
  };

  const toggleTakenToday = (id: string) => {
    setMedications(prev => prev.map(m => m.id === id ? { ...m, takenToday: !m.takenToday } : m));
  };

  const deleteMed = (id: string) => {
    setMedications(prev => prev.filter(m => m.id !== id));
  };

  const toggleFormTime = (time: 'Morning' | 'Noon' | 'Evening' | 'Bedtime') => {
    if (formTimes.includes(time)) {
      if (formTimes.length > 1) {
        setFormTimes(formTimes.filter(t => t !== time));
      }
    } else {
      setFormTimes([...formTimes, time]);
    }
  };

  // Run AI Interaction & Safety Check
  const handleCheckMedicationSafety = async () => {
    setCheckingSafety(true);
    setSafetyCheckResult(null);

    const activeMeds = medications.filter(m => m.active);
    try {
      const res = await fetch('/api/check-medication-safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medications: activeMeds.map(m => ({
            name: m.name,
            dosage: m.dosage,
            frequency: m.frequency,
            purpose: m.purpose,
          })),
          healthConditions: additionalConditions.split(',').map(s => s.trim()).filter(Boolean),
          allergies: knownAllergies.split(',').map(s => s.trim()).filter(Boolean),
        }),
      });

      const data = await res.json();
      setSafetyCheckResult(data);
    } catch (err) {
      console.error('Medication safety check error:', err);
    } finally {
      setCheckingSafety(false);
    }
  };

  // Run single med explainer
  const handleExplainMed = async (medName: string) => {
    setSelectedMedToExplain(medName);
    setExplainingMed(true);
    setMedExplanation(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `Please explain the medication "${medName}" clearly: mechanism of action, why it is prescribed, how to take it safely, common mild side effects vs serious allergic reaction red flags, and questions to ask the pharmacist.`,
            },
          ],
          userRole,
        }),
      });
      const data = await res.json();
      setMedExplanation(data.reply || data.fallbackReply);
    } catch (err) {
      setMedExplanation('Could not load explanation at this moment.');
    } finally {
      setExplainingMed(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Medication & Supplement Organizer
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 bg-teal-50 text-teal-800 border border-teal-200 rounded-full">
              {medications.filter(m => m.active).length} Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track daily schedules, check AI drug-drug and food interactions, and understand your prescriptions safely.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCheckMedicationSafety}
            disabled={checkingSafety || medications.length === 0}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            {checkingSafety ? 'Analyzing Safety...' : 'Run AI Interaction Check'}
          </button>

          <button
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Medication
          </button>
        </div>
      </div>

      {/* Daily Adherence Progress Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">Today's Medication Adherence</h4>
            <p className="text-[11px] text-slate-500">
              {medications.filter(m => m.active && m.takenToday).length} of {medications.filter(m => m.active).length} taken today
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {medications.filter(m => m.active).map(med => (
            <button
              key={med.id}
              onClick={() => toggleTakenToday(med.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                med.takenToday
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${med.takenToday ? 'bg-emerald-600' : 'bg-slate-300'}`} />
              <span>{med.name}</span>
              <span className="text-[10px] opacity-75">({med.takenToday ? 'Taken' : 'Pending'})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Medication Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {medications.map((med) => (
          <div
            key={med.id}
            className={`p-5 rounded-2xl border transition-all bg-white shadow-xs flex flex-col justify-between ${
              med.active ? 'border-slate-200 hover:border-teal-300' : 'border-slate-200 opacity-60 bg-slate-50/50'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center shrink-0">
                    <Pill className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{med.name}</h3>
                    <p className="text-xs text-slate-500">{med.dosage} • {med.frequency}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(med)}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteMed(med.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Times of Day badges */}
              <div className="flex flex-wrap gap-1.5 my-2.5">
                {med.timeOfDay.map((t, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md flex items-center gap-1"
                  >
                    <Clock className="w-2.5 h-2.5 text-teal-600" />
                    {t}
                  </span>
                ))}
              </div>

              {/* Purpose & Doctor info */}
              <div className="space-y-1 text-xs text-slate-600 pt-1">
                <p>
                  <span className="font-semibold text-slate-800">Purpose:</span> {med.purpose}
                </p>
                {med.prescribingDoctor && (
                  <p>
                    <span className="font-semibold text-slate-800">Prescriber:</span> {med.prescribingDoctor}
                  </p>
                )}
                {med.specialInstructions && (
                  <div className="p-2 bg-amber-50/70 border border-amber-100 rounded-lg text-[11px] text-amber-900 mt-2 font-medium">
                    ⚠️ {med.specialInstructions}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleExplainMed(med.name)}
                className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-teal-600" />
                Explain How It Works
              </button>

              <button
                onClick={() => toggleTakenToday(med.id)}
                className={`text-[11px] font-semibold px-3 py-1 rounded-lg transition-colors ${
                  med.takenToday
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {med.takenToday ? '✓ Taken Today' : 'Mark as Taken'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Medication Explainer Modal / Panel */}
      {selectedMedToExplain && (
        <div className="bg-white p-6 rounded-2xl border border-teal-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600" />
              Klaaytor Explains: {selectedMedToExplain}
            </h3>
            <button
              onClick={() => setSelectedMedToExplain(null)}
              className="text-xs text-slate-400 hover:text-slate-700"
            >
              Close
            </button>
          </div>

          {explainingMed ? (
            <p className="text-xs text-slate-500 animate-pulse">
              Retrieving pharmacology and safety guidance for {selectedMedToExplain}...
            </p>
          ) : (
            <div className="prose prose-sm max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed">
              <Markdown>{medExplanation || ''}</Markdown>
            </div>
          )}
        </div>
      )}

      {/* AI Drug Safety & Interaction Results Box */}
      {safetyCheckResult && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                safetyCheckResult.overallSafetyScore === 'SAFE'
                  ? 'bg-emerald-100 text-emerald-800'
                  : safetyCheckResult.overallSafetyScore === 'CAUTION'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}>
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  AI Medication Safety & Interaction Analysis
                </h3>
                <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  safetyCheckResult.overallSafetyScore === 'SAFE'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : safetyCheckResult.overallSafetyScore === 'CAUTION'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}>
                  Safety Rating: {safetyCheckResult.overallSafetyScore}
                </span>
              </div>
            </div>

            <button
              onClick={() => onOpenDoctorQuestions(safetyCheckResult.questionsForPharmacistOrDoctor || [])}
              className="px-3.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
              Pharmacist / Doctor Questions
            </button>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
            {safetyCheckResult.summary}
          </p>

          {/* Interactions list */}
          {safetyCheckResult.interactions?.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Drug-Drug Interactions ({safetyCheckResult.interactions.length})
              </h4>
              <div className="space-y-2">
                {safetyCheckResult.interactions.map((inter, i) => (
                  <div key={i} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{inter.drugsInvolved.join(' + ')}</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-700">
                        {inter.severity}
                      </span>
                    </div>
                    <p className="text-slate-600">{inter.description}</p>
                    <p className="text-teal-800 font-semibold pt-1">Advice: {inter.actionableAdvice}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Food & Beverage Warnings */}
          {safetyCheckResult.foodAndBeverageInteractions?.length > 0 && (
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
              <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                Food & Beverage Considerations
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-amber-900">
                {safetyCheckResult.foodAndBeverageInteractions.map((fb, i) => (
                  <div key={i} className="p-2.5 bg-white rounded-lg border border-amber-200">
                    <p className="font-bold text-slate-900">{fb.medication}: Avoid/Limit {fb.avoidOrLimit}</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">{fb.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Medication Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingMed ? 'Edit Medication' : 'Add Medication / Supplement'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMedication} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Medication Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Lisinopril, Metformin, CoQ10"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Dosage</label>
                  <input
                    type="text"
                    value={formDosage}
                    onChange={e => setFormDosage(e.target.value)}
                    placeholder="e.g. 10 mg, 500 mg"
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Frequency</label>
                  <input
                    type="text"
                    value={formFrequency}
                    onChange={e => setFormFrequency(e.target.value)}
                    placeholder="e.g. Once daily, Twice daily"
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Time of Day</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Morning', 'Noon', 'Evening', 'Bedtime'] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleFormTime(t)}
                      className={`p-2 rounded-xl text-center font-semibold transition-colors ${
                        formTimes.includes(t) ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Reason / Purpose</label>
                <input
                  type="text"
                  value={formPurpose}
                  onChange={e => setFormPurpose(e.target.value)}
                  placeholder="e.g. Blood pressure management, diabetes"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Prescribing Doctor</label>
                  <input
                    type="text"
                    value={formDoctor}
                    onChange={e => setFormDoctor(e.target.value)}
                    placeholder="e.g. Dr. Jenkins"
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Refill Date</label>
                  <input
                    type="date"
                    value={formRefill}
                    onChange={e => setFormRefill(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Special Instructions</label>
                <input
                  type="text"
                  value={formInstructions}
                  onChange={e => setFormInstructions(e.target.value)}
                  placeholder="e.g. Take with meals, avoid grapefruit"
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-none bg-slate-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold"
                >
                  {editingMed ? 'Save Changes' : 'Add Medication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
