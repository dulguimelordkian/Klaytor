import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Stethoscope, 
  Plus, 
  CheckCircle2, 
  Sparkles, 
  Printer, 
  Edit3, 
  Trash2, 
  HelpCircle,
  FileText,
  X
} from 'lucide-react';
import { Appointment, Medication, UserRole } from '../types';

interface AppointmentsTabProps {
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  medications: Medication[];
  userRole: UserRole;
  onOpenDoctorQuestions: (questions: string[], doctorName?: string, specialty?: string, appointmentDate?: string) => void;
}

export const AppointmentsTab: React.FC<AppointmentsTabProps> = ({
  appointments,
  setAppointments,
  medications,
  userRole,
  onOpenDoctorQuestions,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment>(appointments[0] || null);

  // Form State
  const [docName, setDocName] = useState('');
  const [specialty, setSpecialty] = useState('Cardiology');
  const [clinic, setClinic] = useState('');
  const [aptDate, setAptDate] = useState('2026-09-15');
  const [aptTime, setAptTime] = useState('10:00 AM');
  const [reason, setReason] = useState('');

  // AI Question generation state
  const [generatingQuestions, setGeneratingQuestions] = useState(false);

  const openAddModal = () => {
    setDocName('');
    setSpecialty('Cardiology');
    setClinic('');
    setAptDate('2026-09-20');
    setAptTime('10:30 AM');
    setReason('');
    setShowAddModal(true);
  };

  const handleSaveAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) return;

    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      doctorName: docName.trim(),
      specialty: specialty.trim(),
      clinicOrHospital: clinic.trim() || 'Medical Center',
      date: aptDate,
      time: aptTime,
      reasonForVisit: reason.trim() || 'Routine follow-up',
      status: 'upcoming',
      preparedQuestions: [
        `What are the most important goals for my ${reason || specialty} care over the next 6 months?`,
        'Are there any side effects or warning signs I should look out for?',
        'Do I need any routine follow-up lab work or imaging?',
      ],
    };

    setAppointments(prev => [newApt, ...prev]);
    setSelectedAppointment(newApt);
    setShowAddModal(false);
  };

  const handleGenerateAIQuestions = async (apt: Appointment) => {
    setGeneratingQuestions(true);
    try {
      const activeMeds = medications.filter(m => m.active).map(m => `${m.name} (${m.dosage})`).join(', ');
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `I have an upcoming doctor appointment with ${apt.doctorName} (${apt.specialty}) for: "${apt.reasonForVisit}". My current medications are: ${activeMeds || 'None'}. Please generate a high-yield list of 5-7 clear, specific questions I should ask during my visit. Return each question on its own numbered line.`,
            },
          ],
          userRole,
        }),
      });

      const data = await res.json();
      const reply = data.reply || '';
      const lines = reply.split('\n');
      const newQuestions: string[] = [];

      lines.forEach((l: string) => {
        const trimmed = l.trim();
        if (trimmed.endsWith('?') && (/^\d+\./.test(trimmed) || trimmed.startsWith('- ') || trimmed.startsWith('* '))) {
          newQuestions.push(trimmed.replace(/^[-*0-9.]+\s*/, ''));
        }
      });

      if (newQuestions.length > 0) {
        setAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, preparedQuestions: newQuestions } : a));
        setSelectedAppointment(prev => prev.id === apt.id ? { ...prev, preparedQuestions: newQuestions } : prev);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const deleteAppointment = (id: string) => {
    setAppointments(prev => prev.filter(a => a.id !== id));
    if (selectedAppointment?.id === id) {
      setSelectedAppointment(appointments.find(a => a.id !== id) || null!);
    }
  };

  const toggleStatus = (id: string) => {
    setAppointments(prev => prev.map(a => a.id === id ? {
      ...a,
      status: a.status === 'upcoming' ? 'completed' : 'upcoming',
    } : a));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Doctor Appointments & Clinical Visit Prep
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 bg-teal-50 text-teal-800 border border-teal-200 rounded-full">
              {appointments.filter(a => a.status === 'upcoming').length} Upcoming
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Organize upcoming consultations, prepare tailored clinical questions, and record post-visit action plans.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 self-start md:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Schedule New Appointment
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Appointments List Column */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            My Appointments ({appointments.length})
          </h3>

          <div className="space-y-2.5">
            {appointments.map((apt) => {
              const isSelected = selectedAppointment?.id === apt.id;
              const isUpcoming = apt.status === 'upcoming';
              return (
                <div
                  key={apt.id}
                  onClick={() => setSelectedAppointment(apt)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white shadow-xs ${
                    isSelected ? 'border-teal-400 ring-2 ring-teal-100' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                        isUpcoming ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <Stethoscope className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{apt.doctorName}</h4>
                        <p className="text-[11px] text-teal-700 font-semibold">{apt.specialty}</p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      isUpcoming ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {apt.status}
                    </span>
                  </div>

                  <div className="mt-3 text-xs text-slate-600 space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{apt.date} at {apt.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="line-clamp-1">{apt.clinicOrHospital}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 pt-1">
                      <span className="font-semibold text-slate-800">Reason:</span> {apt.reasonForVisit}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Appointment Detailed Prep Hub */}
        {selectedAppointment && (
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-teal-50 text-teal-800 rounded-md border border-teal-200">
                  Doctor Visit Prep Kit
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1.5">
                  {selectedAppointment.doctorName} — {selectedAppointment.specialty}
                </h3>
                <p className="text-xs text-slate-500">{selectedAppointment.clinicOrHospital}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleStatus(selectedAppointment.id)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Mark {selectedAppointment.status === 'upcoming' ? 'Completed' : 'Upcoming'}
                </button>
                <button
                  onClick={() => deleteAppointment(selectedAppointment.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Visit Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Date & Time</span>
                <p className="font-bold text-slate-800 mt-0.5">{selectedAppointment.date} @ {selectedAppointment.time}</p>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Specialty</span>
                <p className="font-bold text-teal-800 mt-0.5">{selectedAppointment.specialty}</p>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Visit Purpose</span>
                <p className="font-bold text-slate-800 mt-0.5 line-clamp-1">{selectedAppointment.reasonForVisit}</p>
              </div>
            </div>

            {/* Prepared Doctor Questions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Questions to Ask Your Doctor ({selectedAppointment.preparedQuestions.length})
                </h4>
                <button
                  onClick={() => handleGenerateAIQuestions(selectedAppointment)}
                  disabled={generatingQuestions}
                  className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  {generatingQuestions ? 'Generating...' : 'AI Auto-Suggest Questions'}
                </button>
              </div>

              <div className="space-y-2">
                {selectedAppointment.preparedQuestions.map((q, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 flex items-start gap-2">
                    <span className="font-bold text-teal-700 shrink-0">{idx + 1}.</span>
                    <span className="flex-1">{q}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Print / Export Action */}
            <div className="p-4 bg-teal-50/60 border border-teal-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-teal-950">Ready for your visit?</h4>
                <p className="text-xs text-teal-800 mt-0.5">
                  Export your questions, medications snapshot, and symptoms notes into a printable checklist.
                </p>
              </div>
              <button
                onClick={() => onOpenDoctorQuestions(
                  selectedAppointment.preparedQuestions,
                  selectedAppointment.doctorName,
                  selectedAppointment.specialty,
                  selectedAppointment.date
                )}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                View & Print Doctor Checklist
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Appointment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Schedule Medical Appointment</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAppointment} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Doctor / Provider Name *</label>
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={e => setDocName(e.target.value)}
                  placeholder="e.g. Dr. Sarah Jenkins"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Medical Specialty</label>
                  <input
                    type="text"
                    value={specialty}
                    onChange={e => setSpecialty(e.target.value)}
                    placeholder="e.g. Cardiology, Endocrinology, Primary Care"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Date</label>
                  <input
                    type="date"
                    value={aptDate}
                    onChange={e => setAptDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Time</label>
                  <input
                    type="text"
                    value={aptTime}
                    onChange={e => setAptTime(e.target.value)}
                    placeholder="e.g. 10:30 AM"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Clinic / Location</label>
                  <input
                    type="text"
                    value={clinic}
                    onChange={e => setClinic(e.target.value)}
                    placeholder="e.g. Oakridge Health Center, Suite 300"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">Reason for Visit / Symptoms</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="e.g. 6-month blood pressure follow-up, fatigue discussion, routine checkup"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-teal-500 focus:outline-none"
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
                  Save Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
