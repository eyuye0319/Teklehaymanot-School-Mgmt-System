// src/components/TimetableModule.tsx
import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Filter, Layers, Plus } from 'lucide-react';
import { Timetable, Class, Subject, Teacher } from '../../../shared/types';

interface TimetableModuleProps {
  timetables: Timetable[];
  classes: Class[];
  subjects: Subject[];
  teachers: Teacher[];
  role: string;
  onAddTimetable: (data: any) => Promise<void>;
}

export default function TimetableModule({
  timetables, classes, subjects, teachers, role, onAddTimetable
}: TimetableModuleProps) {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  
  // Timetable entry states
  const [showForm, setShowForm] = useState(false);
  const [ttSubjectId, setTtSubjectId] = useState('');
  const [ttTeacherId, setTtTeacherId] = useState('');
  const [ttDay, setTtDay] = useState('1'); // Monday
  const [ttStart, setTtStart] = useState('08:30');
  const [ttEnd, setTtEnd] = useState('09:15');
  const [ttRoom, setTtRoom] = useState('A-101');

  const handleCreateTimetable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId || !ttSubjectId || !ttTeacherId) return;

    await onAddTimetable({
      classId: selectedClassId,
      subjectId: ttSubjectId,
      teacherId: ttTeacherId,
      dayOfWeek: Number(ttDay),
      startTime: ttStart,
      endTime: ttEnd,
      roomNumber: ttRoom
    });

    setTtSubjectId('');
    setTtTeacherId('');
    setShowForm(false);
  };

  const daysOfWeek = [
    { label: 'Monday', value: 1 },
    { label: 'Tuesday', value: 2 },
    { label: 'Wednesday', value: 3 },
    { label: 'Thursday', value: 4 },
    { label: 'Friday', value: 5 }
  ];

  // Group timetables by days
  const getSchedulesForDay = (dayVal: number) => {
    return timetables
      .filter(tt => tt.classId === selectedClassId && tt.dayOfWeek === dayVal)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Weekly Lecture Timetable Schedule</h2>
          <p className="text-xs text-slate-500">Configure weekly subject periods, homerooms, and staff allocations.</p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedClassId}
            onChange={e => setSelectedClassId(e.target.value)}
            className="text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600 bg-white shadow-xs font-semibold"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name} Weekly Schedule</option>
            ))}
          </select>
          
          {(role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN') && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-3 py-2 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Set Period Slot
            </button>
          )}
        </div>
      </div>

      {/* Period Setter Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h3 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2 text-sm">
            Set Class Period Slot
          </h3>
          <form onSubmit={handleCreateTimetable} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block font-semibold text-slate-500 mb-1">Subject Topic</label>
              <select
                required
                value={ttSubjectId}
                onChange={e => setTtSubjectId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
              >
                <option value="">Select subject...</option>
                {subjects.filter(s => s.classId === selectedClassId).map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-500 mb-1">Assigned Teacher</label>
              <select
                required
                value={ttTeacherId}
                onChange={e => setTtTeacherId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
              >
                <option value="">Select instructor...</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.user?.name} ({t.specialization})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-500 mb-1">Day of Week</label>
              <select
                value={ttDay}
                onChange={e => setTtDay(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
              >
                <option value="1">Monday</option>
                <option value="2">Tuesday</option>
                <option value="3">Wednesday</option>
                <option value="4">Thursday</option>
                <option value="5">Friday</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-500 mb-1">Room Reference Location</label>
              <input
                type="text"
                required
                value={ttRoom}
                onChange={e => setTtRoom(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                placeholder="e.g. A-101 / Bio-Lab"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-500 mb-1">Start Time</label>
              <input
                type="text"
                required
                value={ttStart}
                onChange={e => setTtStart(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                placeholder="08:30"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-500 mb-1">End Time</label>
              <input
                type="text"
                required
                value={ttEnd}
                onChange={e => setTtEnd(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                placeholder="09:15"
              />
            </div>

            <div className="md:col-span-4 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg font-semibold"
              >
                Save Schedule Slot
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Weekly Schedule Days visual List */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {daysOfWeek.map(day => {
          const schedule = getSchedulesForDay(day.value);
          return (
            <div key={day.value} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[400px]">
              <div className="bg-slate-50 border-b border-slate-100 p-3 text-center font-display font-bold text-slate-700 text-xs">
                {day.label}
              </div>
              
              <div className="p-3 overflow-y-auto flex-1 space-y-3.5 divide-y divide-slate-50">
                {schedule.length > 0 ? (
                  schedule.map((slot, idx) => (
                    <div key={slot.id} className={`pt-3.5 first:pt-0 space-y-2 text-xs`}>
                      <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px] font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{slot.startTime} - {slot.endTime}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800 leading-tight">{slot.subjectName}</h4>
                        <p className="text-slate-400 text-[10px] truncate">{slot.teacherName}</p>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-brand-green-800 font-bold bg-brand-green-50/70 border border-brand-green-100/50 px-2 py-0.5 rounded-md w-fit">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span>Room {slot.roomNumber}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex items-center justify-center text-center text-slate-300 font-mono text-[10px] py-16">
                    No periods scheduled
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
