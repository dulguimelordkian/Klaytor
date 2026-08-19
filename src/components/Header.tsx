import React, { useState } from 'react';
import { 
  Shield, 
  MessageSquare, 
  BookOpen, 
  Pill, 
  Calendar, 
  FileText, 
  GraduationCap, 
  AlertTriangle, 
  Heart,
  Info,
  UserCheck
} from 'lucide-react';
import { DashboardTab, UserRole } from '../types';

interface HeaderProps {
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  onOpenSafetyModal: () => void;
  onOpenEmergencyModal?: () => void;
  onOpenExportQuestions?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  userRole,
  setUserRole,
  onOpenSafetyModal,
  onOpenEmergencyModal,
  onOpenExportQuestions,
}) => {
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const tabs: { id: DashboardTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'assistant', label: 'AI Medical Assistant', icon: MessageSquare },
    { id: 'health-info', label: 'Health Information', icon: BookOpen },
    { id: 'medications', label: 'Medications', icon: Pill },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'documents', label: 'Medical Documents', icon: FileText },
    { id: 'study-center', label: 'Study Center', icon: GraduationCap },
  ];

  const roleLabels: Record<UserRole, { title: string; badge: string; desc: string }> = {
    patient: {
      title: 'Patient & Family',
      badge: 'Plain English',
      desc: 'Simple, compassionate explanations & practical guidance',
    },
    student: {
      title: 'Medical Student',
      badge: 'Academic & Clinical',
      desc: 'Pathophysiology, anatomical mechanisms & board-style pearls',
    },
    clinician: {
      title: 'Healthcare Pro',
      badge: 'Clinical High-Yield',
      desc: 'Concise clinical summaries & structured documentation drafts',
    },
  };

  return (
    <header id="app-header" className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      {/* Top Status & Governance Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 font-medium text-teal-400">
            <Shield className="w-3.5 h-3.5" />
            Clinical Safety & Governance:
          </span>
          <span className="text-slate-300 hidden sm:inline">
            Educational companion — not a substitute for professional medical diagnosis or treatment.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            id="btn-safety-policy"
            onClick={onOpenSafetyModal}
            className="hover:text-teal-300 text-slate-400 underline underline-offset-2 flex items-center gap-1 transition-colors"
          >
            <Info className="w-3 h-3" />
            Safety Policy & Scope
          </button>
          <button
            id="btn-emergency-sos"
            onClick={onOpenEmergencyModal}
            className="bg-rose-700 hover:bg-rose-600 text-white px-2 py-0.5 rounded font-semibold text-[11px] flex items-center gap-1 shadow-xs transition-colors"
          >
            <AlertTriangle className="w-3 h-3" />
            Emergency SOS: 911 / 112
          </button>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand & Identity */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm ring-2 ring-teal-100">
              <Heart className="w-6 h-6 fill-white stroke-teal-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans">
                  Klaaytor
                </h1>
                <span className="bg-teal-50 text-teal-700 border border-teal-200 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                  Healthcare AI
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Medical Information & Clinical Organization Companion
              </p>
            </div>
          </div>

          {/* Persona selector on mobile */}
          <div className="md:hidden">
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1.5 bg-slate-50"
            >
              <UserCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>{roleLabels[userRole].title}</span>
            </button>
          </div>
        </div>

        {/* Persona Selector (Desktop) */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 p-1 rounded-xl">
          <span className="text-xs font-medium text-slate-500 pl-2 pr-1">Viewing as:</span>
          {(['patient', 'student', 'clinician'] as UserRole[]).map((role) => (
            <button
              key={role}
              id={`role-btn-${role}`}
              onClick={() => setUserRole(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                userRole === role
                  ? 'bg-white text-teal-900 shadow-xs border border-slate-200 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              title={roleLabels[role].desc}
            >
              {roleLabels[role].title}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile role selector dropdown */}
      {roleMenuOpen && (
        <div className="md:hidden border-t border-slate-100 px-4 py-2 bg-slate-50 flex flex-col gap-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
            Choose Perspective:
          </p>
          {(['patient', 'student', 'clinician'] as UserRole[]).map((role) => (
            <button
              key={role}
              onClick={() => {
                setUserRole(role);
                setRoleMenuOpen(false);
              }}
              className={`text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between ${
                userRole === role ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-700'
              }`}
            >
              <span>{roleLabels[role].title}</span>
              <span className="text-[10px] text-slate-500">{roleLabels[role].badge}</span>
            </button>
          ))}
        </div>
      )}

      {/* Primary Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar py-1" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap flex items-center gap-2 py-2.5 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
