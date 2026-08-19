import React, { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Stethoscope, 
  Printer, 
  FileCheck, 
  Clock, 
  BookOpen, 
  Info,
  ChevronRight
} from 'lucide-react';
import Markdown from 'react-markdown';
import { SAMPLE_DOCUMENTS } from '../data/medicalData';
import { MedicalDocumentAnalysis, UserRole } from '../types';

interface DocumentsTabProps {
  userRole: UserRole;
  onAskKlaaytor: (query: string) => void;
  onOpenDoctorQuestions: (questions: string[]) => void;
}

export const DocumentsTab: React.FC<DocumentsTabProps> = ({
  userRole,
  onAskKlaaytor,
  onOpenDoctorQuestions,
}) => {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_DOCUMENTS[0].id);
  const [customText, setCustomText] = useState(SAMPLE_DOCUMENTS[0].text);
  const [docType, setDocType] = useState('Laboratory Report');
  const [analysisResult, setAnalysisResult] = useState<MedicalDocumentAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSelectSample = (sampleId: string) => {
    setSelectedSampleId(sampleId);
    const sample = SAMPLE_DOCUMENTS.find(s => s.id === sampleId);
    if (sample) {
      setCustomText(sample.text);
      setDocType(sample.type);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCustomText(text);
      setDocType(file.name.endsWith('.pdf') ? 'Clinical Document' : 'Laboratory / Clinical Note');
    };
    reader.readAsText(file);
  };

  const handleAnalyzeDocument = async () => {
    if (!customText.trim() || loading) return;

    setLoading(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText: customText,
          documentType: docType,
        }),
      });

      const data = await res.json();
      setAnalysisResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'NORMAL':
        return <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">NORMAL</span>;
      case 'HIGH':
        return <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-md">HIGH</span>;
      case 'LOW':
        return <span className="text-[10px] font-bold px-2 py-0.5 bg-sky-50 text-sky-800 border border-sky-200 rounded-md">LOW</span>;
      case 'CRITICAL':
        return <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-800 border border-rose-200 rounded-md">CRITICAL</span>;
      default:
        return <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">{status}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Medical Documents & Lab Results Analyzer
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 bg-teal-50 text-teal-800 border border-teal-200 rounded-full">
              AI Jargon Decoder
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Translate complex laboratory panels, imaging reports, and discharge summaries into plain English and actionable questions for your doctor.
          </p>
        </div>

        <button
          onClick={handleAnalyzeDocument}
          disabled={!customText.trim() || loading}
          className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors flex items-center gap-2 self-start md:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? 'Analyzing Clinical Findings...' : 'Analyze Document with Klaaytor'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Document Input & Samples Column */}
        <div className="lg:col-span-5 space-y-4">
          {/* Sample Selectors */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Try a Sample Medical Document:
            </label>
            <div className="space-y-1.5">
              {SAMPLE_DOCUMENTS.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => handleSelectSample(sample.id)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs font-medium transition-colors flex items-center justify-between ${
                    selectedSampleId === sample.id
                      ? 'bg-teal-50 border-teal-300 text-teal-950 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate pr-2">{sample.title}</span>
                  <span className="text-[10px] text-slate-400 shrink-0">{sample.type}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Document Text Editor & Upload */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Document / Lab Report Text:
              </label>
              <label className="cursor-pointer text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Text File</span>
                <input
                  type="file"
                  accept=".txt,.doc,.rtf,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={12}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Paste your lab report, blood test values, doctor notes, or radiology findings here..."
              className="w-full font-mono text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 leading-relaxed"
            />
          </div>
        </div>

        {/* Analysis Output Column */}
        <div className="lg:col-span-7 space-y-6">
          {loading && (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mx-auto animate-pulse">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Decoding Medical Jargon & Lab Values...</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Klaaytor is synthesizing reference ranges, identifying potential significance, and drafting patient-friendly questions for your care team.
              </p>
            </div>
          )}

          {!loading && !analysisResult && (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-700">Ready to Analyze</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Select one of the sample reports or paste your own medical document, then click "Analyze Document with Klaaytor".
              </p>
            </div>
          )}

          {analysisResult && (
            <div className="space-y-6">
              {/* Executive Summary */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-teal-600" />
                    Plain-Language Clinical Summary
                  </h3>
                  <button
                    onClick={() => window.print()}
                    className="text-xs text-slate-500 hover:text-slate-900 font-semibold flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Summary
                  </button>
                </div>
                <div className="prose prose-sm max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <Markdown>{analysisResult.summary}</Markdown>
                </div>
              </div>

              {/* Key Findings List */}
              {analysisResult.keyFindings?.length > 0 && (
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Key Highlights & Notable Findings
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {analysisResult.keyFindings.map((finding, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Structured Lab Values Breakdown */}
              {analysisResult.labValues?.length > 0 && (
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Laboratory Values Decoded ({analysisResult.labValues.length})
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                          <th className="pb-2 font-semibold">Test Name</th>
                          <th className="pb-2 font-semibold">Result</th>
                          <th className="pb-2 font-semibold">Reference Range</th>
                          <th className="pb-2 font-semibold">Status</th>
                          <th className="pb-2 font-semibold">Plain Interpretation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {analysisResult.labValues.map((lab, i) => (
                          <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-2.5 font-bold text-slate-900 pr-2">{lab.testName}</td>
                            <td className="py-2.5 font-semibold text-slate-800 pr-2">
                              {lab.value} <span className="text-[10px] text-slate-400">{lab.unit}</span>
                            </td>
                            <td className="py-2.5 text-slate-500 pr-2 text-[11px]">{lab.referenceRange || '—'}</td>
                            <td className="py-2.5 pr-2">{getStatusBadge(lab.status)}</td>
                            <td className="py-2.5 text-slate-600 text-[11px] leading-snug">{lab.interpretation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Medical Jargon Decoder */}
              {analysisResult.medicalTerms?.length > 0 && (
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Medical Jargon Decoded
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analysisResult.medicalTerms.map((termItem, i) => (
                      <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                        <p className="font-bold text-slate-900">{termItem.term}</p>
                        <p className="text-slate-600 text-[11px] mt-0.5">{termItem.definition}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Doctor Questions Checklist */}
              {analysisResult.questionsForDoctor?.length > 0 && (
                <div className="p-5 bg-teal-50/60 border border-teal-200 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-teal-950 uppercase tracking-wider">
                      Questions for Your Next Doctor Appointment ({analysisResult.questionsForDoctor.length})
                    </h4>
                    <p className="text-xs text-teal-800 mt-0.5">
                      Export these questions to prepare for your follow-up discussion.
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenDoctorQuestions(analysisResult.questionsForDoctor)}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <Stethoscope className="w-3.5 h-3.5" />
                    Open Doctor Checklist
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
