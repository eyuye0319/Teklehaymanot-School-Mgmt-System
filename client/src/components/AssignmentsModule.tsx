// src/components/AssignmentsModule.tsx
import React, { useState } from 'react';
import { ClipboardList, Plus, FileSpreadsheet, Eye, Save, Send, Calendar, CheckCircle2, CloudUpload } from 'lucide-react';
import { Assignment, Submission, Subject, Student } from '../../../shared/types';

interface AssignmentsModuleProps {
  assignments: Assignment[];
  submissions: Submission[];
  subjects: Subject[];
  students: Student[];
  role: string;
  loggedStudentId?: string;
  onAddAssignment: (data: any) => Promise<void>;
  onSubmitAssignment: (assignmentId: string, studentId: string, fileName: string) => Promise<void>;
  onGradeSubmission: (id: string, grade: number, feedback: string) => Promise<void>;
}

export default function AssignmentsModule({
  assignments, submissions, subjects, students, role, loggedStudentId,
  onAddAssignment, onSubmitAssignment, onGradeSubmission
}: AssignmentsModuleProps) {
  const [activeTab, setActiveTab] = useState<'assignments' | 'grading'>(
    role === 'STUDENT' ? 'assignments' : 'assignments'
  );

  // Assignment Creator Form
  const [showForm, setShowForm] = useState(false);
  const [asmTitle, setAsmTitle] = useState('');
  const [asmDesc, setAsmDesc] = useState('');
  const [asmDueDate, setAsmDueDate] = useState('');
  const [asmSubjectId, setAsmSubjectId] = useState('');

  // Grading Form Overlay States
  const [gradingSubm, setGradingSubm] = useState<Submission | null>(null);
  const [gradeScore, setGradeScore] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');

  // Student upload simulation states
  const [submittingAsmId, setSubmittingAsmId] = useState<string | null>(null);
  const [simulatedFileName, setSimulatedFileName] = useState('');

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asmTitle || !asmSubjectId) return;

    await onAddAssignment({
      title: asmTitle,
      description: asmDesc,
      dueDate: asmDueDate,
      subjectId: asmSubjectId
    });

    setAsmTitle('');
    setAsmDesc('');
    setAsmSubjectId('');
    setShowForm(false);
  };

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubm || !gradeScore) return;

    await onGradeSubmission(gradingSubm.id, Number(gradeScore), gradeFeedback);
    setGradingSubm(null);
    setGradeScore('');
    setGradeFeedback('');
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingAsmId) return;
    
    const sId = loggedStudentId || 's-1';
    const name = simulatedFileName || "Math_Assignment_Bereket.pdf";

    await onSubmitAssignment(submittingAsmId, sId, name);
    setSubmittingAsmId(null);
    setSimulatedFileName('');
  };

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab('assignments')}
          className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
            activeTab === 'assignments' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Homework Assignments ({assignments.length})
        </button>
        {(role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN' || role === 'TEACHER') && (
          <button
            onClick={() => setActiveTab('grading')}
            className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
              activeTab === 'grading' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Submissions & Grading ({submissions.length})
          </button>
        )}
      </div>

      {/* Grading Dialog */}
      {gradingSubm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-xl text-xs">
            <h4 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2 text-sm">
              Grade Scholar Homework Submission
            </h4>
            <div className="bg-slate-50 p-3 rounded-lg space-y-1 text-[11px] text-slate-500">
              <p>SCHOLAR: <strong className="text-slate-700">{gradingSubm.studentName}</strong></p>
              <p>HOMEWORK: <strong className="text-slate-700">{gradingSubm.assignmentTitle}</strong></p>
              <p>SUBMITTED FILE: <a href="#" className="text-brand-green-800 font-mono underline font-medium">{gradingSubm.fileName}</a></p>
            </div>

            <form onSubmit={handleGradeSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-500 mb-1">Enter Grade (0 to 100%)</label>
                <input
                  type="number"
                  required
                  value={gradeScore}
                  onChange={e => setGradeScore(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                  min="0"
                  max="100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">Written Feedback Notes</label>
                <textarea
                  value={gradeFeedback}
                  onChange={e => setGradeFeedback(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                  placeholder="Provide guidance and corrections..."
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGradingSubm(null)}
                  className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-3.5 py-2 rounded-lg font-semibold"
                >
                  Save Grade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Submission Dialog */}
      {submittingAsmId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-xl text-xs">
            <h4 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2 text-sm flex items-center gap-1.5">
              <CloudUpload className="w-4 h-4 text-brand-green-800" /> Submit Homework File
            </h4>
            
            <form onSubmit={handleStudentSubmit} className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-brand-green-600 transition bg-slate-50">
                <CloudUpload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500 font-semibold text-[11px]">Drag and drop your assignment PDF here</p>
                <p className="text-slate-300 text-[10px] mt-0.5">PDF, DOCX formats supported up to 10MB</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">Simulate File Name</label>
                <input
                  type="text"
                  required
                  value={simulatedFileName}
                  onChange={e => setSimulatedFileName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                  placeholder="e.g. Math_Worksheet_Bereket.pdf"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmittingAsmId(null)}
                  className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-3.5 py-2 rounded-lg font-semibold flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Homework
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1. ASSIGNMENTS LIST TAB */}
      {activeTab === 'assignments' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-display font-bold text-slate-800">Homework Syllabus Directory</h3>
              <p className="text-xs text-slate-500">Scheduled classroom tasks, project dioramas, and essay worksheets.</p>
            </div>
            {(role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN' || role === 'TEACHER') && (
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 self-start"
              >
                <Plus className="w-4 h-4" /> Create Homework Task
              </button>
            )}
          </div>

          {/* Form Create */}
          {showForm && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-semibold text-slate-800 text-xs">Create Syllabus Homework</h4>
              <form onSubmit={handleCreateAssignment} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Homework Title</label>
                  <input
                    type="text"
                    required
                    value={asmTitle}
                    onChange={e => setAsmTitle(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                    placeholder="e.g. Chapter 4 Equations Worksheet"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={asmDueDate}
                    onChange={e => setAsmDueDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Associated Course (Subject)</label>
                  <select
                    required
                    value={asmSubjectId}
                    onChange={e => setAsmSubjectId(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                  >
                    <option value="">Select Target Subject...</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.code}) - {s.className}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Task Descriptions & Homework Instructions</label>
                  <textarea
                    required
                    value={asmDesc}
                    onChange={e => setAsmDesc(e.target.value)}
                    rows={3}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                    placeholder="Provide full instructions, page numbers, and required tools..."
                  ></textarea>
                </div>

                <div className="md:col-span-3 flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
                  >
                    Publish Task
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List Cards */}
          <div className="space-y-4">
            {assignments.map(a => {
              // check if current student has submitted
              const sId = loggedStudentId || 's-1';
              const sSubm = submissions.find(s => s.assignmentId === a.id && s.studentId === sId);

              return (
                <div key={a.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 transition">
                  <div className="space-y-2 max-w-xl">
                    <div className="flex items-center gap-2">
                      <span className="bg-brand-green-50 text-brand-green-800 text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        {a.subjectName} - {a.className}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> DUE DATE: {a.dueDate}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-slate-800 text-sm">{a.title}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{a.description}</p>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-auto text-xs">
                    {role === 'STUDENT' ? (
                      sSubm ? (
                        <div className="bg-green-50 text-green-800 border border-green-200 px-3.5 py-1.5 rounded-xl flex items-center gap-1 font-semibold text-[11px]">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          <span>Submitted {sSubm.status === 'GRADED' ? `(Graded: ${sSubm.grade}%)` : '(Awaiting Grade)'}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setSubmittingAsmId(a.id); setSimulatedFileName(''); }}
                          className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-1 shadow-sm transition"
                        >
                          <CloudUpload className="w-4 h-4" /> Submit Homework
                        </button>
                      )
                    ) : (
                      <span className="text-slate-400 italic">Faculty Published</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. GRADING LIST TAB */}
      {activeTab === 'grading' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-xs">
          <div className="p-4 border-b border-slate-100 font-semibold text-slate-700">
            Student Submissions Queue
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="p-4">Student Scholar</th>
                  <th className="p-4">Homework Title</th>
                  <th className="p-4">Submission File</th>
                  <th className="p-4">Date Submitted</th>
                  <th className="p-4">Status & Grade</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {submissions.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-semibold text-slate-800">{s.studentName}</td>
                    <td className="p-4 font-medium text-slate-700">{s.assignmentTitle}</td>
                    <td className="p-4 font-mono font-medium text-brand-green-800 underline">
                      <a href="#">{s.fileName}</a>
                    </td>
                    <td className="p-4 font-mono">{s.submittedAt.split('T')[0]}</td>
                    <td className="p-4">
                      {s.status === 'GRADED' ? (
                        <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded font-bold text-[10px]">
                          GRADED: {s.grade}%
                        </span>
                      ) : (
                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold text-[10px]">
                          AWAITING EVALUATION
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => { setGradingSubm(s); setGradeScore(String(s.grade || '0')); setGradeFeedback(s.feedback || ''); }}
                        className="bg-brand-green-50 hover:bg-brand-green-100 text-brand-green-800 border border-brand-green-200 px-2.5 py-1 rounded font-bold text-[10px]"
                      >
                        {s.status === 'GRADED' ? 'Revise Grade' : 'Grade Submission'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
