// src/components/AcademicModule.tsx
import React, { useState } from 'react';
import { Plus, Book, Landmark, Users, Award, ShieldAlert, BadgeInfo } from 'lucide-react';
import { Class, Subject, Teacher } from '../../../shared/types';

interface AcademicModuleProps {
  classes: Class[];
  subjects: Subject[];
  teachers: Teacher[];
  onAddClass: (data: any) => Promise<void>;
  onAddSubject: (data: any) => Promise<void>;
}

export default function AcademicModule({ 
  classes, subjects, teachers, onAddClass, onAddSubject 
}: AcademicModuleProps) {
  const [activeTab, setActiveTab] = useState<'classes' | 'subjects'>('classes');
  
  // Class form states
  const [showClassForm, setShowClassForm] = useState(false);
  const [className, setClassName] = useState('');
  const [classGrade, setClassGrade] = useState('10');
  const [classSection, setClassSection] = useState('A');
  const [classYear, setClassYear] = useState('2025/2026');
  const [classAdvisorId, setClassAdvisorId] = useState('');

  // Subject form states
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subCredits, setSubCredits] = useState('4');
  const [subClassId, setSubClassId] = useState('');
  const [subTeacherId, setSubTeacherId] = useState('');

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className) return;

    await onAddClass({
      name: className,
      grade: Number(classGrade),
      section: classSection,
      academicYear: classYear,
      advisorTeacherId: classAdvisorId || null
    });

    setClassName('');
    setClassAdvisorId('');
    setShowClassForm(false);
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName || !subCode || !subClassId) return;

    await onAddSubject({
      name: subName,
      code: subCode,
      creditHours: Number(subCredits),
      classId: subClassId,
      teacherId: subTeacherId || null
    });

    setSubName('');
    setSubCode('');
    setSubCredits('4');
    setSubClassId('');
    setSubTeacherId('');
    setShowSubjectForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-2 gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('classes')}
            className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
              activeTab === 'classes' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Grade Sections ({classes.length})
          </button>
          <button
            onClick={() => setActiveTab('subjects')}
            className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
              activeTab === 'subjects' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Curriculum Subjects ({subjects.length})
          </button>
        </div>

        <button
          onClick={() => {
            if (activeTab === 'classes') {
              setShowClassForm(!showClassForm);
              setShowSubjectForm(false);
            } else {
              setShowSubjectForm(!showSubjectForm);
              setShowClassForm(false);
            }
          }}
          className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" /> {activeTab === 'classes' ? 'Create Grade Section' : 'Add Subject to Curriculum'}
        </button>
      </div>

      {/* 1. Add Class Section Form */}
      {showClassForm && activeTab === 'classes' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2">
            Create Academic Grade Section
          </h3>
          <form onSubmit={handleCreateClass} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Class Label Name</label>
              <input
                type="text"
                required
                value={className}
                onChange={e => setClassName(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. Grade 10C"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Academic Grade</label>
              <select
                value={classGrade}
                onChange={e => setClassGrade(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="9">Grade 9</option>
                <option value="10">Grade 10</option>
                <option value="11">Grade 11</option>
                <option value="12">Grade 12</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Section</label>
              <select
                value={classSection}
                onChange={e => setClassSection(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
                <option value="D">Section D</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Homeroom Advisor</label>
              <select
                value={classAdvisorId}
                onChange={e => setClassAdvisorId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="">No Homeroom Advisor Linked</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.user?.name} ({t.specialization})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClassForm(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
              >
                Create Section
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Add Subject Form */}
      {showSubjectForm && activeTab === 'subjects' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2">
            Add Subject to School Syllabus
          </h3>
          <form onSubmit={handleCreateSubject} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Subject Name</label>
              <input
                type="text"
                required
                value={subName}
                onChange={e => setSubName(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. Chemistry"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Subject Curriculum Code</label>
              <input
                type="text"
                required
                value={subCode}
                onChange={e => setSubCode(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. CHEM10"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Credit Allocation Hours</label>
              <input
                type="number"
                required
                value={subCredits}
                onChange={e => setSubCredits(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                min="1"
                max="10"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Target Class Section</label>
              <select
                required
                value={subClassId}
                onChange={e => setSubClassId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="">Select Target Class...</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Syllabus Instructor (Teacher)</label>
              <select
                value={subTeacherId}
                onChange={e => setSubTeacherId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="">Unassigned</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.user?.name} ({t.specialization})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSubjectForm(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
              >
                Deploy Subject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab Contents */}
      {activeTab === 'classes' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {classes.map(c => (
            <div key={c.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 hover:border-brand-green-600 transition">
              <div className="flex items-center justify-between">
                <span className="bg-brand-green-50 text-brand-green-800 px-3 py-1 rounded-lg font-display font-bold text-xs">
                  {c.name}
                </span>
                <Users className="w-4 h-4 text-slate-400" />
              </div>
              
              <div className="space-y-1.5 text-xs text-slate-600">
                <p>Grade Level: <strong className="text-slate-800">Grade {c.grade}</strong></p>
                <p>Section Stream: <strong className="text-slate-800">Stream {c.section}</strong></p>
                <p>Academic Year: <strong className="text-slate-800 font-mono">{c.academicYear}</strong></p>
              </div>

              <div className="border-t border-slate-100 pt-3 mt-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Homeroom Advisor</span>
                <p className="text-xs font-medium text-slate-700 truncate mt-0.5">{c.advisorName}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold text-xs">
                  <th className="p-4">Subject Name</th>
                  <th className="p-4">Course Code</th>
                  <th className="p-4">Class Stream</th>
                  <th className="p-4">Credits Allocation</th>
                  <th className="p-4">Assigned Instructor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                {subjects.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-semibold text-slate-800">{s.name}</td>
                    <td className="p-4 text-slate-500 font-mono font-medium">{s.code}</td>
                    <td className="p-4 text-slate-700 font-medium">{s.className}</td>
                    <td className="p-4 font-semibold text-slate-900">{s.creditHours} Credit Hours</td>
                    <td className="p-4 text-slate-800 font-medium">{s.teacherName}</td>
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
