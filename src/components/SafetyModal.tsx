import React from 'react';
import { Shield, AlertTriangle, PhoneCall, CheckCircle2, XCircle, Lock, HeartPulse, X } from 'lucide-react';

interface SafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SafetyModal: React.FC<SafetyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Klaaytor Clinical Safety & Governance Scope
              </h2>
              <p className="text-xs text-slate-500">
                Foundational safety policies, boundaries, and emergency protocols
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

        {/* Modal Body */}
        <div className="p-6 space-y-6 text-sm text-slate-700 leading-relaxed">
          {/* Core Non-Diagnostic Statement */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Not a Substitute for Professional Medical Care</p>
              <p className="text-xs text-amber-800 mt-1">
                Klaaytor is an educational and organizational AI assistant. It does not provide formal medical diagnoses, prescribe medications, or replace direct clinical consultation with a licensed physician or specialist.
              </p>
            </div>
          </div>

          {/* Boundaries Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/50">
              <h3 className="font-semibold text-teal-900 text-xs uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-4 h-4 text-teal-700" />
                What Klaaytor DOES:
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li>• Explains complex medical terms, labs, and diagnoses in plain language.</li>
                <li>• Helps users organize medication schedules, appointments, and questions.</li>
                <li>• Summarizes non-final clinical notes and study concepts for trainees.</li>
                <li>• Identifies potential emergency red-flag symptoms requiring urgent care.</li>
                <li>• Empowers patients to partner actively with their healthcare providers.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50">
              <h3 className="font-semibold text-rose-900 text-xs uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <XCircle className="w-4 h-4 text-rose-700" />
                What Klaaytor NEVER DOES:
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li>• Provide a definitive medical diagnosis.</li>
                <li>• Order or modify prescribed pharmaceuticals or dosages.</li>
                <li>• Advise stopping treatment without a physician's approval.</li>
                <li>• Act as an automated triage tool in acute life-threatening situations.</li>
                <li>• Transmit your private health data to commercial third parties.</li>
              </ul>
            </div>
          </div>

          {/* Privacy Guarantee */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
            <Lock className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-slate-900 text-xs">Privacy & Data Safeguards</h4>
              <p className="text-xs text-slate-600 mt-1">
                Your medical records, documents, notes, and medication schedules remain local to your browser session. Klaaytor does not permanently store Protected Health Information (PHI) on public servers.
              </p>
            </div>
          </div>

          {/* Emergency Hotlines */}
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50">
            <h4 className="font-semibold text-rose-950 text-xs uppercase tracking-wider flex items-center gap-2 mb-2">
              <PhoneCall className="w-4 h-4 text-rose-700" />
              Emergency & Crisis Resources
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 bg-white rounded-lg border border-rose-200 text-center">
                <p className="text-slate-500 text-[10px] uppercase font-semibold">United States & Canada</p>
                <p className="font-bold text-rose-700 text-sm mt-0.5">Call 911</p>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-rose-200 text-center">
                <p className="text-slate-500 text-[10px] uppercase font-semibold">European Union & UK</p>
                <p className="font-bold text-rose-700 text-sm mt-0.5">Call 112 / 999</p>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-rose-200 text-center">
                <p className="text-slate-500 text-[10px] uppercase font-semibold">Suicide & Crisis Lifeline</p>
                <p className="font-bold text-rose-700 text-sm mt-0.5">Dial 988</p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-sm font-semibold transition-colors shadow-xs"
          >
            I Understand & Agree
          </button>
        </div>
      </div>
    </div>
  );
};

export const EmergencyModal: React.FC<SafetyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-rose-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border-2 border-rose-500 overflow-hidden">
        <div className="p-6 bg-rose-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <HeartPulse className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Emergency & Urgent Care</h2>
              <p className="text-xs text-rose-100">When to seek immediate in-person medical care</p>
            </div>
          </div>
          <button onClick={onClose} className="text-rose-100 hover:text-white p-1">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-slate-800">
          <p className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
            If you or someone nearby is experiencing any of the following, call emergency services immediately:
          </p>

          <div className="bg-rose-50 p-4 rounded-xl border border-rose-200 text-xs space-y-2 text-rose-950 font-medium">
            <p>🚨 <strong>Chest Pain:</strong> Pressure, squeezing, or fullness in the center of the chest or radiating to jaw, neck, or left arm.</p>
            <p>🚨 <strong>FAST Stroke Signs:</strong> Facial drooping, Arm weakness, Slurred Speech, Time to call 911.</p>
            <p>🚨 <strong>Severe Breathing Distress:</strong> Inability to speak in full sentences, gasping, or blue lips/fingertips.</p>
            <p>🚨 <strong>Sudden Neurological Changes:</strong> Thunderclap severe headache, sudden loss of vision, loss of consciousness, or seizures.</p>
            <p>🚨 <strong>Severe Trauma or Bleeding:</strong> Uncontrollable hemorrhage or deep traumatic injuries.</p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <a
              href="tel:911"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-center transition-colors shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              Call 911 (US/CA)
            </a>
            <a
              href="tel:112"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-center transition-colors shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              Call 112 (EU/UK)
            </a>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
          <button
            onClick={onClose}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Close Emergency Guidelines
          </button>
        </div>
      </div>
    </div>
  );
};
