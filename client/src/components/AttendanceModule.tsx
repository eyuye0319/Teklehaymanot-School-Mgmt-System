// src/components/AttendanceModule.tsx
import React, { useState, useEffect } from 'react';
import { UserCheck, Calendar, Filter, Save, FileSpreadsheet, Check, X, Clock } from 'lucide-react';
import { Class, Student, Attendance } from '../../../shared/types';

interface AttendanceModuleProps {
  classes: Class[];
  students: Student[];
  onSaveAttendance: (classId: string, date: string, records: any[]) => Promise<void>;
}

export default function AttendanceModule({ classes, students, onSaveAttendance }: AttendanceModuleProps) {
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Student list fetched for selected class
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Auto set first class
  useEffect(() => {
    if (classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  // Load class students into local attendance table state
  const handleLoadClass = () => {
    if (!selectedClassId) return;
    setLoading(true);

    // Fetch existing attendance from DB if possible, or build new checklist
    fetch(`/api/attendance?classId=${selectedClassId}&date=${selectedDate}`)
      .then(res => res.json())
      .then((existingAtt: Attendance[]) => {
        // Filter students belonging to this class
        const classStudents = students.filter(s => s.classId === selectedClassId);
        
        const checklist = classStudents.map(student => {
          const matched = existingAtt.find(att => att.studentId === student.id);
          return {
            studentId: student.id,
            name: student.user?.name || "Student Name",
            studentIdString: student.studentId,
            status: matched ? matched.status : 'PRESENT',
            remarks: matched ? matched.remarks || '' : ''
          };
        });

        setAttendanceRecords(checklist);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed loading attendance", err);
        // Fallback checklist
        const classStudents = students.filter(s => s.classId === selectedClassId);
        const checklist = classStudents.map(student => ({
          studentId: student.id,
          name: student.user?.name || "Student Name",
          studentIdString: student.studentId,
          status: 'PRESENT',
          remarks: ''
        }));
        setAttendanceRecords(checklist);
        setLoading(false);
      });
  };

  useEffect(() => {
    handleLoadClass();
  }, [selectedClassId, selectedDate, students]);

  const handleStatusChange = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED') => {
    setAttendanceRecords(prev => prev.map(rec => {
      if (rec.studentId === studentId) {
        return { ...rec, status };
      }
      return rec;
    }));
  };

  const handleRemarksChange = (studentId: string, remarks: string) => {
    setAttendanceRecords(prev => prev.map(rec => {
      if (rec.studentId === studentId) {
        return { ...rec, remarks };
      }
      return rec;
    }));
  };

  const handleSaveSubmit = async () => {
    if (!selectedClassId || attendanceRecords.length === 0) return;
    setLoading(true);
    
    await onSaveAttendance(selectedClassId, selectedDate, attendanceRecords);
    
    setLoading(false);
    setSuccessMessage('Daily attendance captured and saved to secure academic registers!');
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-display font-bold text-slate-800">Daily Attendance Marking</h2>
        <p className="text-xs text-slate-500">Select target class, pick date, tick attendance, and submit to continuous records.</p>
      </div>

      {/* Class Selection Controls */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-end gap-4">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Target Class section
          </label>
          <select
            value={selectedClassId}
            onChange={e => setSelectedClassId(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Selection Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
          />
        </div>

        <button
          onClick={handleLoadClass}
          className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-lg text-xs font-semibold shadow-sm transition"
        >
          Reload List
        </button>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-xl text-xs font-medium flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 bg-green-600 text-white rounded-full p-0.5" />
          {successMessage}
        </div>
      )}

      {/* Attendance Checklist Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-brand-green-800" />
            <span className="text-xs font-semibold text-slate-700">Attendance Roll Call Checksheet</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">CLASS SIZE: {attendanceRecords.length} scholars</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold text-xs">
                <th className="p-4">Student Info</th>
                <th className="p-4 text-center">Status Selection</th>
                <th className="p-4">Remarks & Excuses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {attendanceRecords.length > 0 ? (
                attendanceRecords.map(rec => (
                  <tr key={rec.studentId} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <p className="font-semibold text-slate-800">{rec.name}</p>
                      <p className="font-mono text-slate-400 text-[10px]">{rec.studentIdString}</p>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1.5">
                        {/* PRESENT */}
                        <button
                          onClick={() => handleStatusChange(rec.studentId, 'PRESENT')}
                          className={`px-3 py-1.5 rounded-lg font-bold text-[10px] border transition flex items-center gap-1 ${
                            rec.status === 'PRESENT' 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : 'bg-white hover:bg-slate-50 text-slate-500 border-slate-200'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" /> Present
                        </button>

                        {/* ABSENT */}
                        <button
                          onClick={() => handleStatusChange(rec.studentId, 'ABSENT')}
                          className={`px-3 py-1.5 rounded-lg font-bold text-[10px] border transition flex items-center gap-1 ${
                            rec.status === 'ABSENT' 
                              ? 'bg-red-100 text-red-800 border-red-200' 
                              : 'bg-white hover:bg-slate-50 text-slate-500 border-slate-200'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" /> Absent
                        </button>

                        {/* LATE */}
                        <button
                          onClick={() => handleStatusChange(rec.studentId, 'LATE')}
                          className={`px-3 py-1.5 rounded-lg font-bold text-[10px] border transition flex items-center gap-1 ${
                            rec.status === 'LATE' 
                              ? 'bg-amber-100 text-amber-800 border-amber-200' 
                              : 'bg-white hover:bg-slate-50 text-slate-500 border-slate-200'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" /> Late
                        </button>

                        {/* EXCUSED */}
                        <button
                          onClick={() => handleStatusChange(rec.studentId, 'EXCUSED')}
                          className={`px-3 py-1.5 rounded-lg font-bold text-[10px] border transition flex items-center gap-1 ${
                            rec.status === 'EXCUSED' 
                              ? 'bg-blue-100 text-blue-800 border-blue-200' 
                              : 'bg-white hover:bg-slate-50 text-slate-500 border-slate-200'
                          }`}
                        >
                          Excused
                        </button>
                      </div>
                    </td>
                    <td className="p-4">
                      <input
                        type="text"
                        value={rec.remarks}
                        onChange={e => handleRemarksChange(rec.studentId, e.target.value)}
                        className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded focus:outline-none focus:border-brand-green-600"
                        placeholder="e.g. Health excuse note / Late traffic"
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="text-center p-8 text-slate-400 font-mono">
                    No student records linked to this Class Section. Please configure student streams.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {attendanceRecords.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleSaveSubmit}
              disabled={loading}
              className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> Save Mark Checklist
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
