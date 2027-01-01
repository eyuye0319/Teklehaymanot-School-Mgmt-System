// src/components/TeacherModule.tsx
import React, { useState } from 'react';
import { Plus, Search, Contact, GraduationCap, ArrowUpRight, BookOpen, UserCheck, KeyRound } from 'lucide-react';
import { Teacher } from '../../../shared/types';
import { DEPARTMENTS } from '../departments';

interface TeacherModuleProps {
  teachers: Teacher[];
  onAddTeacher: (data: any) => Promise<void>;
  onResetPassword: (userId: string, name: string) => Promise<void>;
}

export default function TeacherModule({ teachers, onAddTeacher, onResetPassword }: TeacherModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [workload, setWorkload] = useState('14');
  const [bio, setBio] = useState('');

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    await onAddTeacher({
      name,
      email,
      specialization,
      workload: Number(workload),
      bio
    });

    setName('');
    setEmail('');
    setSpecialization('');
    setWorkload('14');
    setBio('');
    setShowAddForm(false);
  };

  const filteredTeachers = teachers.filter(t => {
    return (t.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
           t.teacherId.toLowerCase().includes(searchTerm.toLowerCase()) ||
           (t.specialization || '').toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Faculty Staff Management</h2>
          <p className="text-xs text-slate-500">View and edit teacher profiles, subjects assigned, and workloads.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" /> Add New Teacher
        </button>
      </div>

      {/* Add Teacher Card */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2">
            Register New Academic Faculty
          </h3>
          <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. Dr. Kassa Gebre"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Institutional Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="kassa.g@teklehaymanot.edu.et"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
              <select
                required
                value={specialization}
                onChange={e => setSpecialization(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600 bg-white cursor-pointer"
              >
                <option value="" disabled>Choose a department</option>
                {specialization && !DEPARTMENTS.includes(specialization) && <option value={specialization}>{specialization}</option>}
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Weekly Teaching Workload (Hours)</label>
              <input
                type="number"
                required
                value={workload}
                onChange={e => setWorkload(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                min="2"
                max="40"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 mb-1">Professional Bio</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={3}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="Brief summary of background, degrees, certifications, and teaching philosophy..."
              ></textarea>
            </div>

            <div className="md:col-span-2 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
              >
                Register Faculty
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 text-xs w-full border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
            placeholder="Search by teacher name, staff identification code, or specialization..."
          />
        </div>
      </div>

      {/* Grid of Teachers Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTeachers.length > 0 ? (
          filteredTeachers.map(t => (
            <div key={t.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-slate-300 transition">
              <div className="space-y-4">
                {/* Header info */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-100 text-slate-700 w-12 h-12 rounded-xl flex items-center justify-center font-bold font-display text-lg shadow-inner">
                      {t.user?.name ? t.user.name.charAt(0) : 'T'}
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-slate-800 text-sm">{t.user?.name}</h4>
                      <p className="text-slate-400 font-mono text-[10px]">{t.teacherId}</p>
                    </div>
                  </div>
                  <span className="bg-brand-green-50 text-brand-green-800 border border-brand-green-100 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
                    <UserCheck className="w-3 h-3" /> Certified
                  </span>
                </div>

                {/* Specialty */}
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Specialization Areas</span>
                  <p className="text-xs text-slate-700 font-medium">{t.specialization}</p>
                </div>

                {/* Bio text */}
                {t.bio && (
                  <p className="text-xs text-slate-400 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    "{t.bio}"
                  </p>
                )}
              </div>

              {/* Workload metric footer */}
              <div className="border-t border-slate-100 pt-4 mt-4 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-500">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Workload Load: <strong className="text-slate-700">{t.workload} hrs/wk</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 font-mono text-[10px]">
                  <span>{t.user?.email}</span>
                  <button
                    onClick={() => onResetPassword(t.userId, t.user?.name || 'this teacher')}
                    title="Reset password"
                    className="p-1 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center p-8 bg-white border border-slate-200 rounded-xl font-mono text-slate-400 text-xs">
            No matching faculty profiles found.
          </div>
        )}
      </div>
    </div>
  );
}
