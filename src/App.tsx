import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  HelpCircle, 
  FileText, 
  Sparkles, 
  PhoneCall, 
  Heart, 
  Stethoscope, 
  CheckCircle2,
  Calendar,
  Pill,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import { Header } from './components/Header';
import { SafetyModal } from './components/SafetyModal';
import { DoctorQuestionExportModal } from './components/DoctorQuestionExportModal';
import { AssistantTab } from './components/AssistantTab';
import { HealthInfoTab } from './components/HealthInfoTab';
import { MedicationsTab } from './components/MedicationsTab';
import { AppointmentsTab } from './components/AppointmentsTab';
import { DocumentsTab } from './components/DocumentsTab';
import { StudyCenterTab } from './components/StudyCenterTab';
import { INITIAL_MEDICATIONS, INITIAL_APPOINTMENTS } from './data/medicalData';
import { DashboardTab, Medication, Appointment, UserRole } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('assistant');
  const [userRole, setUserRole] = useState<UserRole>('patient');
  
  // Modals state
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportQuestionsList, setExportQuestionsList] = useState<string[]>([]);
  const [exportDocMeta, setExportDocMeta] = useState<{ doctorName?: string; specialty?: string; appointmentDate?: string }>({});

  // Shared Data State
  const [medications, setMedications] = useState<Medication[]>(() => {
    const saved = localStorage.getItem('klaaytor_meds');
    return saved ? JSON.parse(saved) : INITIAL_MEDICATIONS;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('klaaytor_apts');
    return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
  });

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('klaaytor_meds', JSON.stringify(medications));
  }, [medications]);

  useEffect(() => {
    localStorage.setItem('klaaytor_apts', JSON.stringify(appointments));
  }, [appointments]);

  // Seamless cross-tab handler to open AI Assistant with a pre-filled prompt
  const [assistantPrefill, setAssistantPrefill] = useState<string | null>(null);

  const handleAskKlaaytorFromAnywhere = (prompt: string) => {
    setAssistantPrefill(prompt);
    setActiveTab('assistant');
  };

  // Open doctor questions export modal
  const handleOpenDoctorQuestions = (
    questions: string[], 
    doctorName?: string, 
    specialty?: string, 
    appointmentDate?: string
  ) => {
    setExportQuestionsList(questions.length > 0 ? questions : [
      'What are the most likely causes of my current symptoms?',
      'Are there any red-flag warning signs that require emergency attention?',
      'How do my prescribed medications interact with my diet or other supplements?',
      'When should I schedule my next follow-up evaluation?',
    ]);
    setExportDocMeta({ doctorName, specialty, appointmentDate });
    setShowExportModal(true);
  };

  return (
    <div id="klaaytor-app-root" className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased selection:bg-teal-100 selection:text-teal-900">
      
      {/* Top Clinical Safety & Emergency Banner */}
      <div id="safety-announcement-bar" className="bg-slate-900 text-slate-300 px-4 py-2 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shrink-0" />
            <span className="font-semibold text-slate-200">Klaaytor Clinical Safety Protocol:</span>
            <span className="hidden sm:inline text-slate-400">
              Klaaytor provides evidence-based medical education and organization. It does not replace licensed medical diagnosis or emergency care.
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setShowSafetyModal(true)}
              className="text-teal-400 hover:text-teal-300 font-medium underline underline-offset-2 flex items-center gap-1 text-[11px]"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Safety & Scope of Practice
            </button>
            <span className="text-slate-600">|</span>
            <a
              href="tel:911"
              className="text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 text-[11px]"
            >
              <PhoneCall className="w-3 h-3" />
              Emergency: Call 911 / 112
            </a>
          </div>
        </div>
      </div>

      {/* Main Header & Persona Switcher */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        setUserRole={setUserRole}
        onOpenSafetyModal={() => setShowSafetyModal(true)}
        onOpenExportQuestions={() => handleOpenDoctorQuestions([])}
      />

      {/* Main Content Area */}
      <main id="klaaytor-main-content" className="flex-1 p-3 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
        {activeTab === 'assistant' && (
          <AssistantTab
            userRole={userRole}
            medications={medications}
            appointments={appointments}
            onOpenDoctorQuestions={handleOpenDoctorQuestions}
            prefillMessage={assistantPrefill}
            onClearPrefill={() => setAssistantPrefill(null)}
          />
        )}

        {activeTab === 'health-info' && (
          <HealthInfoTab
            userRole={userRole}
            onAskKlaaytor={handleAskKlaaytorFromAnywhere}
            onOpenDoctorQuestions={handleOpenDoctorQuestions}
          />
        )}

        {activeTab === 'medications' && (
          <MedicationsTab
            medications={medications}
            setMedications={setMedications}
            userRole={userRole}
            onAskKlaaytor={handleAskKlaaytorFromAnywhere}
            onOpenDoctorQuestions={handleOpenDoctorQuestions}
          />
        )}

        {activeTab === 'appointments' && (
          <AppointmentsTab
            appointments={appointments}
            setAppointments={setAppointments}
            medications={medications}
            userRole={userRole}
            onOpenDoctorQuestions={handleOpenDoctorQuestions}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentsTab
            userRole={userRole}
            onAskKlaaytor={handleAskKlaaytorFromAnywhere}
            onOpenDoctorQuestions={handleOpenDoctorQuestions}
          />
        )}

        {activeTab === 'study-center' && (
          <StudyCenterTab
            userRole={userRole}
            onAskKlaaytor={handleAskKlaaytorFromAnywhere}
          />
        )}
      </main>

      {/* Footer */}
      <footer id="klaaytor-footer" className="bg-white border-t border-slate-200 py-6 px-4 text-xs text-slate-500 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
              K
            </div>
            <span className="font-bold text-slate-800">Klaaytor AI Health Platform</span>
            <span className="text-slate-400">•</span>
            <span>Evidence-based medical education, organization & clinical decision support</span>
          </div>

          <div className="flex items-center gap-4 text-slate-500">
            <button onClick={() => setShowSafetyModal(true)} className="hover:text-teal-700 underline">
              Clinical Disclaimer
            </button>
            <span>•</span>
            <button onClick={() => handleOpenDoctorQuestions([])} className="hover:text-teal-700 underline">
              Print Doctor Visit Checklist
            </button>
            <span>•</span>
            <span>All rights reserved</span>
          </div>
        </div>
      </footer>

      {/* Clinical Safety & Emergency Modal */}
      <SafetyModal
        isOpen={showSafetyModal}
        onClose={() => setShowSafetyModal(false)}
      />

      {/* Doctor Questions Printable Export Modal */}
      <DoctorQuestionExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        initialQuestions={exportQuestionsList}
        medications={medications}
        doctorName={exportDocMeta.doctorName}
        specialty={exportDocMeta.specialty}
        appointmentDate={exportDocMeta.appointmentDate}
      />
    </div>
  );
}
