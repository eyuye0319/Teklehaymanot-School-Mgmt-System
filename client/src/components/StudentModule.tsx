// src/components/StudentModule.tsx
import React, { useState } from 'react';
import { 
  Plus, Search, GraduationCap, Trash2, Edit2, 
  MapPin, Calendar, ClipboardList, UserSquare, Filter, KeyRound 
} from 'lucide-react';
import { Student, Class, Parent } from '../../../shared/types';

interface StudentModuleProps {
  students: Student[];
  classes: Class[];
  parents: Parent[];
  onAddStudent: (data: any) => Promise<void>;
  onUpdateStudent: (id: string, data: any) => Promise<void>;
  onDeleteStudent: (id: string) => Promise<void>;
  onResetPassword: (userId: string, name: string) => Promise<void>;
}

export default function StudentModule({ 
  students, classes, parents, onAddStudent, onUpdateStudent, onDeleteStudent, onResetPassword 
}: StudentModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('ALL');
  
  // Create / Edit student states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('2010-01-01');
  const [gender, setGender] = useState('Male');
  const [address, setAddress] = useState('');
  const [classId, setClassId] = useState('');
  const [parentId, setParentId] = useState('');

  const resetForm = () => {
    setName('');
    setEmail('');
    setDob('2010-01-01');
    setGender('Male');
    setAddress('');
    setClassId(classes[0]?.id || '');
    setParentId(parents[0]?.id || '');
    setShowAddForm(false);
    setEditingStudent(null);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    await onAddStudent({
      name,
      email,
      dateOfBirth: dob,
      gender,
      address,
      classId: classId || null,
      parentId: parentId || null
    });
    resetForm();
  };

  const handleEditClick = (s: Student) => {
    setEditingStudent(s);
    setName(s.user?.name || '');
    setEmail(s.user?.email || '');
    setDob(s.dateOfBirth);
    setGender(s.gender);
    setAddress(s.address);
    setClassId(s.classId || '');
    setParentId(s.parentId || '');
    setShowAddForm(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    await onUpdateStudent(editingStudent.id, {
      name,
      dateOfBirth: dob,
      gender,
      address,
      classId: classId || null,
      parentId: parentId || null
    });
    resetForm();
  };

  const handlePromote = async (student: Student) => {
    if (!student.classId) return;
    const currentClass = classes.find(c => c.id === student.classId);
    if (!currentClass) return;

    const nextGrade = currentClass.grade + 1;
    if (nextGrade > 12) {
      alert(`${student.user?.name || 'Student'} is already in Grade 12 and ready to graduate!`);
      return;
    }

    const nextClass = classes.find(c => c.grade === nextGrade && c.section === currentClass.section);
    if (!nextClass) {
      alert(`No Grade ${nextGrade} section ${currentClass.section} found. Please configure the academic year classes first.`);
      return;
    }

    await onUpdateStudent(student.id, {
      ...student,
      classId: nextClass.id
    });
    alert(`Successfully promoted ${student.user?.name} to ${nextClass.name}!`);
  };

  // Filter students based on search & class selection
  const filteredStudents = students.filter(s => {
    const matchesSearch = 
      (s.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesClass = selectedClassId === 'ALL' || s.classId === selectedClassId;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Student Profiles Registry</h2>
          <p className="text-xs text-slate-500">Add, promote, search and manage enrolled secondary scholars.</p>
        </div>
        <button
          onClick={() => { setShowAddForm(true); setEditingStudent(null); }}
          className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" /> Enroll New Student
        </button>
      </div>

      {/* Enroll Form Card */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2">
            {editingStudent ? `Update Student profile: ${editingStudent.studentId}` : "Enroll New Secondary Student Form"}
          </h3>
          <form onSubmit={editingStudent ? handleEditSubmit : handleCreateSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. Bereket Tadesse"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Institutional Email</label>
              <input
                type="email"
                required
                disabled={!!editingStudent}
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600 disabled:bg-slate-50 disabled:text-slate-400"
                placeholder="bereket.t@teklehaymanot.edu.et"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Date of Birth</label>
              <input
                type="date"
                required
                value={dob}
                onChange={e => setDob(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Gender</label>
              <select
                value={gender}
                onChange={e => setGender(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Residential Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. Bole Kebele 03, Addis Ababa"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Assign Class / Section</label>
              <select
                value={classId}
                onChange={e => setClassId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="">Unassigned / Floating</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Link Guardian (Parent Account)</label>
              <select
                value={parentId}
                onChange={e => setParentId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="">No Guardian Linked</option>
                {parents.map(p => (
                  <option key={p.id} value={p.id}>{p.user?.name || p.phone} ({p.occupation})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
              >
                {editingStudent ? "Save Updates" : "Register Student"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 text-xs w-full border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
            placeholder="Search by student name, email or TSS identification code..."
          />
        </div>

        {/* Filter dropdown */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedClassId}
            onChange={e => setSelectedClassId(e.target.value)}
            className="text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
          >
            <option value="ALL">All Classes & Sections</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Logs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold text-xs">
                <th className="p-4">Student Name & ID</th>
                <th className="p-4">Contact Email</th>
                <th className="p-4">Assigned Class</th>
                <th className="p-4">Guardian Contact</th>
                <th className="p-4">Birth Info</th>
                <th className="p-4 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredStudents.length > 0 ? (
                filteredStudents.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-brand-green-50 text-brand-green-800 p-2 rounded-lg font-bold">
                          {s.gender === 'Female' ? 'F' : 'M'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{s.user?.name || "Loading..."}</p>
                          <p className="font-mono text-slate-400 text-[10px] mt-0.5">{s.studentId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500 font-mono">{s.user?.email}</td>
                    <td className="p-4">
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium text-[11px]">
                        {s.className}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">{s.parentName}</td>
                    <td className="p-4 text-slate-500">
                      <div className="space-y-0.5">
                        <p className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {s.dateOfBirth}</p>
                        <p className="flex items-center gap-1"><MapPin className="w-3 h-3 text-[10px]" /> {s.address}</p>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handlePromote(s)}
                          title="Promote Student to next grade level section"
                          className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 px-2 py-1 rounded font-semibold text-[10px] flex items-center gap-0.5"
                        >
                          <ClipboardList className="w-3 h-3" /> Promote
                        </button>
                        <button
                          onClick={() => handleEditClick(s)}
                          className="p-1.5 text-slate-500 hover:text-brand-green-800 hover:bg-slate-100 rounded"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onResetPassword(s.userId, s.user?.name || 'this student')}
                          title="Reset password"
                          className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => { if (confirm(`Are you sure you want to delete ${s.user?.name}?`)) onDeleteStudent(s.id); }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center p-8 text-slate-400 font-mono">
                    No student profiles matched your query parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
