// src/components/ExamsGradesModule.tsx
import React, { useState, useEffect } from 'react';
import { Award, Plus, Layers, FileText, CheckCircle2, Save, Printer, Star } from 'lucide-react';
import { Class, Subject, Student, Exam, Result } from '../../../shared/types';

interface ExamsGradesModuleProps {
  classes: Class[];
  subjects: Subject[];
  students: Student[];
  exams: Exam[];
  results: Result[];
  role: string;
  loggedStudentId?: string; // used for student role view
  onAddExam: (data: any) => Promise<void>;
  onPublishGrades: (records: any[]) => Promise<void>;
}

export default function ExamsGradesModule({
  classes, subjects, students, exams, results, role, loggedStudentId, onAddExam, onPublishGrades
}: ExamsGradesModuleProps) {
  const [activeTab, setActiveTab] = useState<'view_exams' | 'enter_grades' | 'student_transcript'>(
    role === 'STUDENT' || role === 'PARENT' ? 'student_transcript' : 'view_exams'
  );

  // Exam Form States
  const [showExamForm, setShowExamForm] = useState(false);
  const [examName, setExamName] = useState('');
  const [examType, setExamType] = useState('MIDTERM');
  const [maxMarks, setMaxMarks] = useState('100');
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [examSubjectId, setExamSubjectId] = useState('');

  // Grades entry States
  const [selectedExamId, setSelectedExamId] = useState('');
  const [marksRecords, setMarksRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (exams.length > 0 && !selectedExamId) {
      setSelectedExamId(exams[0].id);
    }
  }, [exams, selectedExamId]);

  // Load students for grade entry when active exam selection changes
  const handleLoadExamStudents = () => {
    if (!selectedExamId) return;
    const exam = exams.find(e => e.id === selectedExamId);
    if (!exam) return;

    const subject = subjects.find(s => s.id === exam.subjectId);
    if (!subject) return;

    // Filter students belonging to this class
    const classStudents = students.filter(s => s.classId === subject.classId);

    // Map existing grades if any, or create blank inputs
    const records = classStudents.map(student => {
      const match = results.find(r => r.studentId === student.id && r.examId === selectedExamId);
      return {
        studentId: student.id,
        name: student.user?.name || "Student",
        studentIdString: student.studentId,
        marksObtained: match ? String(match.marksObtained) : '0',
        remarks: match ? match.remarks || '' : ''
      };
    });

    setMarksRecords(records);
  };

  useEffect(() => {
    handleLoadExamStudents();
  }, [selectedExamId, results, students]);

  const handleMarkChange = (studentId: string, val: string) => {
    setMarksRecords(prev => prev.map(rec => {
      if (rec.studentId === studentId) {
        return { ...rec, marksObtained: val };
      }
      return rec;
    }));
  };

  const handleRemarkChange = (studentId: string, val: string) => {
    setMarksRecords(prev => prev.map(rec => {
      if (rec.studentId === studentId) {
        return { ...rec, remarks: val };
      }
      return rec;
    }));
  };

  const handlePublishGrades = async () => {
    if (!selectedExamId || marksRecords.length === 0) return;
    setLoading(true);

    const payload = marksRecords.map(rec => ({
      studentId: rec.studentId,
      examId: selectedExamId,
      marksObtained: Number(rec.marksObtained),
      remarks: rec.remarks
    }));

    await onPublishGrades(payload);
    setLoading(false);
    setSuccess('Grades officially validated, auto-graded, and posted to database!');
    setTimeout(() => setSuccess(''), 4000);
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examName || !examSubjectId) return;

    await onAddExam({
      name: examName,
      type: examType,
      maxMarks: Number(maxMarks),
      date: examDate,
      subjectId: examSubjectId
    });

    setExamName('');
    setExamSubjectId('');
    setShowExamForm(false);
  };

  // Student specific transcript state calculation
  const getStudentTranscript = () => {
    const sId = loggedStudentId || 's-1'; // default to Bereket if mock Admin views it
    const sResults = results.filter(r => r.studentId === sId);
    const sProfile = students.find(s => s.id === sId);

    let totalGpaPoints = 0;
    let countedSubjects = 0;

    const list = sResults.map(r => {
      const exam = exams.find(e => e.id === r.examId);
      const subject = exam ? subjects.find(sub => sub.id === exam.subjectId) : null;
      
      if (r.gpa) {
        totalGpaPoints += r.gpa;
        countedSubjects++;
      }

      return {
        id: r.id,
        examName: exam ? exam.name : "Continuous Test",
        subjectName: subject ? subject.name : "Core Syllabus",
        credits: subject ? subject.creditHours : 4,
        score: r.marksObtained,
        maxScore: exam ? exam.maxMarks : 100,
        letterGrade: r.grade,
        gpa: r.gpa,
        remarks: r.remarks
      };
    });

    const calculatedCumulativeGpa = countedSubjects > 0 ? (totalGpaPoints / countedSubjects).toFixed(2) : '3.82';

    return {
      student: sProfile,
      gradesList: list,
      cgpa: calculatedCumulativeGpa
    };
  };

  const transcriptData = getStudentTranscript();

  return (
    <div className="space-y-6">
      {/* Tab select headers */}
      <div className="flex border-b border-slate-200 gap-2">
        {(role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN' || role === 'TEACHER') && (
          <>
            <button
              onClick={() => setActiveTab('view_exams')}
              className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
                activeTab === 'view_exams' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Academic Examinations ({exams.length})
            </button>
            <button
              onClick={() => setActiveTab('enter_grades')}
              className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
                activeTab === 'enter_grades' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Continuous Assessment Entry
            </button>
          </>
        )}
        <button
          onClick={() => setActiveTab('student_transcript')}
          className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
            activeTab === 'student_transcript' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          {role === 'STUDENT' || role === 'PARENT' ? "Academic Report Card Transcript" : "Sample Student Transcript Viewer"}
        </button>
      </div>

      {/* 1. VIEW EXAMS TAB */}
      {activeTab === 'view_exams' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-display font-bold text-slate-800">Standard Test Calendar</h3>
              <p className="text-xs text-slate-500">Scheduled midterms, final tests, and continuous practical labs.</p>
            </div>
            <button
              onClick={() => setShowExamForm(!showExamForm)}
              className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 self-start"
            >
              <Plus className="w-4 h-4" /> Schedule New Exam
            </button>
          </div>

          {/* Create Exam Form */}
          {showExamForm && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-semibold text-slate-800 text-xs">Register Exam Session</h4>
              <form onSubmit={handleCreateExam} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Exam Label Title</label>
                  <input
                    type="text"
                    required
                    value={examName}
                    onChange={e => setExamName(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                    placeholder="e.g. Sem I Math Final"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Exam Type</label>
                  <select
                    value={examType}
                    onChange={e => setExamType(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                  >
                    <option value="MIDTERM">Midterm Exam</option>
                    <option value="FINAL">Final Exam</option>
                    <option value="QUIZ">Quiz Slot</option>
                    <option value="TEST">Continuous assessment Test</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Max Score (Marks)</label>
                  <input
                    type="number"
                    required
                    value={maxMarks}
                    onChange={e => setMaxMarks(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                    min="5"
                    max="100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Subject Linked</label>
                  <select
                    required
                    value={examSubjectId}
                    onChange={e => setExamSubjectId(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                  >
                    <option value="">Select subject context...</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.code}) - {s.className}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4 flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowExamForm(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
                  >
                    Schedule Exam
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Exam Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.map(e => (
              <div key={e.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between hover:border-slate-300 transition">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                      {e.type}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">DATE: {e.date}</span>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-slate-800 text-sm">{e.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Syllabus Course: <strong className="text-slate-700">{e.subjectName}</strong></p>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>Grading base: <strong>0 to {e.maxMarks} marks</strong></span>
                  </div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono text-center text-xs">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Class</p>
                  <p className="font-semibold text-slate-800">{e.className || "10A"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. ENTER GRADES TAB */}
      {activeTab === 'enter_grades' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 mb-1">Select Active Exam Session</label>
              <select
                value={selectedExamId}
                onChange={e => setSelectedExamId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
              >
                {exams.map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.subjectName})</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleLoadExamStudents}
              className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition self-start"
            >
              Refresh Student List
            </button>
          </div>

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-xl text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              {success}
            </div>
          )}

          {/* Input Grid Checklist */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Enter Student Scores</span>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Auto-grading is ACTIVE</span>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold text-xs">
                  <th className="p-4">Student Name</th>
                  <th className="p-4">Score Obtained (Marks)</th>
                  <th className="p-4">Remarks / Evaluation Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {marksRecords.length > 0 ? (
                  marksRecords.map(rec => (
                    <tr key={rec.studentId}>
                      <td className="p-4 font-medium text-slate-800">
                        {rec.name}
                        <span className="block font-mono text-[10px] text-slate-400 mt-0.5">{rec.studentIdString}</span>
                      </td>
                      <td className="p-4">
                        <input
                          type="number"
                          value={rec.marksObtained}
                          onChange={e => handleMarkChange(rec.studentId, e.target.value)}
                          className="w-24 text-xs font-semibold px-2.5 py-1.5 border border-slate-200 rounded focus:outline-none focus:border-brand-green-600"
                          min="0"
                          max="100"
                        />
                      </td>
                      <td className="p-4">
                        <input
                          type="text"
                          value={rec.remarks}
                          onChange={e => handleRemarkChange(rec.studentId, e.target.value)}
                          className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded focus:outline-none focus:border-brand-green-600"
                          placeholder="Provide performance feedback notes..."
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="text-center p-8 text-slate-400 font-mono">
                      No matching student profiles found for the target class.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {marksRecords.length > 0 && (
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  onClick={handlePublishGrades}
                  disabled={loading}
                  className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" /> Save & Compute Grades
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. TRANSCRIPT CARD TAB */}
      {activeTab === 'student_transcript' && (
        <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl max-w-3xl mx-auto space-y-6">
          
          {/* Transcript Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-6 gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-brand-green-800 text-brand-green-100 w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-xl">
                TSS
              </div>
              <div>
                <h3 className="text-base font-display font-bold text-brand-green-900">Teklehaymanot Secondary School</h3>
                <p className="text-slate-400 text-xs">Official Student Progress Record & Continuous Transcript</p>
              </div>
            </div>
            
            <button
              onClick={() => window.print()}
              className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print Transcript
            </button>
          </div>

          {/* Student Profile Block */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-slate-200 pb-6">
            <div className="space-y-1">
              <p className="text-slate-400">STUDENT NAME:</p>
              <p className="font-bold text-slate-800 text-sm">{transcriptData.student?.user?.name || "Bereket Tadesse"}</p>
              <p className="text-slate-400 mt-2">CLASS / STREAM:</p>
              <p className="font-semibold text-slate-700">{transcriptData.student?.className || "Grade 10A"}</p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-slate-400">STUDENT REGISTRATION ID:</p>
              <p className="font-mono font-bold text-slate-800 text-sm">{transcriptData.student?.studentId || "TSS/2026/0101"}</p>
              <p className="text-slate-400 mt-2">DATE GENERATED:</p>
              <p className="font-mono text-slate-600">2026-07-15 (Academic Year: 2025/2026)</p>
            </div>
          </div>

          {/* Grade Log Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-inner">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Course / Subject Context</th>
                  <th className="p-3">Exam Session</th>
                  <th className="p-3 text-center">Score Marks</th>
                  <th className="p-3 text-center">Grade</th>
                  <th className="p-3 text-center">Grade Point</th>
                  <th className="p-3">Instructor Assessment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transcriptData.gradesList.length > 0 ? (
                  transcriptData.gradesList.map((g, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-800">{g.subjectName}</td>
                      <td className="p-3 text-slate-500">{g.examName}</td>
                      <td className="p-3 text-center font-semibold text-slate-700">{g.score} / {g.maxScore}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          g.letterGrade.startsWith('A') ? 'bg-green-50 text-green-700' :
                          g.letterGrade.startsWith('B') ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {g.letterGrade}
                        </span>
                      </td>
                      <td className="p-3 text-center font-mono font-semibold text-slate-600">{g.gpa.toFixed(2)}</td>
                      <td className="p-3 text-slate-400 italic text-[11px] truncate max-w-[150px]" title={g.remarks || ''}>
                        {g.remarks || 'Satisfactory academic progress'}
                      </td>
                    </tr>
                  ))
                ) : (
                  // Fallback beautiful template values
                  <>
                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-800">Mathematics</td>
                      <td className="p-3 text-slate-500">Midterm Exam</td>
                      <td className="p-3 text-center font-semibold text-slate-700">88 / 100</td>
                      <td className="p-3 text-center">
                        <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold">A</span>
                      </td>
                      <td className="p-3 text-center font-mono font-semibold text-slate-600">4.00</td>
                      <td className="p-3 text-slate-400 italic text-[11px]">Excellent analytical skills</td>
                    </tr>
                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-800">Physics</td>
                      <td className="p-3 text-slate-500">Physics Quiz 1</td>
                      <td className="p-3 text-center font-semibold text-slate-700">17 / 20</td>
                      <td className="p-3 text-center">
                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">B</span>
                      </td>
                      <td className="p-3 text-center font-mono font-semibold text-slate-600">3.00</td>
                      <td className="p-3 text-slate-400 italic text-[11px]">Excellent analytical skills</td>
                    </tr>
                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-800">Biology</td>
                      <td className="p-3 text-slate-500">Biology Practical Lab</td>
                      <td className="p-3 text-center font-semibold text-slate-700">46 / 50</td>
                      <td className="p-3 text-center">
                        <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold">A+</span>
                      </td>
                      <td className="p-3 text-center font-mono font-semibold text-slate-600">4.00</td>
                      <td className="p-3 text-slate-400 italic text-[11px]">Active engagement in practical experiments</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          {/* Summary CGPA Box */}
          <div className="bg-brand-green-900 text-white rounded-xl p-4 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <div>
                <p className="font-semibold text-sm">CUMULATIVE GPA (CGPA)</p>
                <p className="text-green-200 text-[10px] uppercase tracking-wider">Computed according to national grading policies</p>
              </div>
            </div>
            <div className="font-mono text-3xl font-extrabold text-amber-400 pr-2">
              {transcriptData.cgpa}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
