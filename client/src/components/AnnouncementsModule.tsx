// src/components/AnnouncementsModule.tsx
import React, { useState } from 'react';
import { Plus, Megaphone, Trash2, Calendar, Filter, Eye, User, Bell } from 'lucide-react';
import { Announcement, AnnouncementCategory, UserRole } from '../../../shared/types';

interface AnnouncementsModuleProps {
  announcements: Announcement[];
  role: string;
  onAddAnnouncement: (data: any) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
}

export default function AnnouncementsModule({
  announcements, role, onAddAnnouncement, onDeleteAnnouncement
}: AnnouncementsModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | AnnouncementCategory>('ALL');

  // Announcement Form states
  const [showForm, setShowForm] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<AnnouncementCategory>('GENERAL');
  const [annAudience, setAnnAudience] = useState<UserRole | 'ALL'>('ALL');

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;

    await onAddAnnouncement({
      title: annTitle,
      content: annContent,
      category: annCategory,
      audience: annAudience
    });

    setAnnTitle('');
    setAnnContent('');
    setAnnCategory('GENERAL');
    setAnnAudience('ALL');
    setShowForm(false);
  };

  const getCategoryColor = (cat: AnnouncementCategory) => {
    switch (cat) {
      case 'IMPORTANT': return 'bg-red-100 text-red-800 border-red-200';
      case 'EVENT': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ACADEMIC': return 'bg-amber-100 text-amber-800 border-amber-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const filteredAnnouncements = announcements.filter(a => {
    const matchesSearch = 
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'ALL' || a.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">School Notice Board & Bulletins</h2>
          <p className="text-xs text-slate-500">Read institutional circulars, exam rosters, science fair rosters, and calendar briefs.</p>
        </div>
        {(role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN') && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 self-start"
          >
            <Plus className="w-4 h-4" /> Publish Announcement
          </button>
        )}
      </div>

      {/* Notice Publisher Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h3 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2 text-sm">
            Publish New Bulletin Circular Notice
          </h3>
          <form onSubmit={handlePublishSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <label className="block font-semibold text-slate-500 mb-1">Announcement Title</label>
              <input
                type="text"
                required
                value={annTitle}
                onChange={e => setAnnTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                placeholder="e.g. PTA Meeting Saturday Circular"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-500 mb-1">Notice Category</label>
              <select
                value={annCategory}
                onChange={e => setAnnCategory(e.target.value as AnnouncementCategory)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
              >
                <option value="GENERAL">General Notice</option>
                <option value="IMPORTANT">Important Alert</option>
                <option value="ACADEMIC">Academic / Syllabus</option>
                <option value="EVENT">Event Schedule</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-500 mb-1">Target Audience Group</label>
              <select
                value={annAudience}
                onChange={e => setAnnAudience(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
              >
                <option value="ALL">Everyone (ALL)</option>
                <option value="TEACHER">Faculty (TEACHERS)</option>
                <option value="STUDENT">Scholars (STUDENTS)</option>
                <option value="PARENT">Guardians (PARENTS)</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block font-semibold text-slate-500 mb-1">Notice Circular Body Content</label>
              <textarea
                required
                value={annContent}
                onChange={e => setAnnContent(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none text-xs"
                placeholder="Write full announcements details, locations, contact person details, etc..."
              ></textarea>
            </div>

            <div className="md:col-span-3 flex justify-end gap-2 pt-2">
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
                Publish Bulletin
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Category Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
        <div className="relative flex-1">
          <Megaphone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600 text-xs"
            placeholder="Search through published bulletins content or titles..."
          />
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value as any)}
            className="px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="GENERAL">General bulletins</option>
            <option value="IMPORTANT">Important Alerts</option>
            <option value="ACADEMIC">Academic Bulletins</option>
            <option value="EVENT">Event circulars</option>
          </select>
        </div>
      </div>

      {/* Bulletin Board Notices List */}
      <div className="space-y-4">
        {filteredAnnouncements.length > 0 ? (
          filteredAnnouncements.map(a => (
            <div key={a.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 hover:border-slate-300 transition relative">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-md font-bold text-[10px] uppercase border tracking-wider ${getCategoryColor(a.category)}`}>
                    {a.category}
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider">
                    Target: {a.audience}
                  </span>
                </div>
                
                <div className="flex items-center gap-3 text-slate-400 font-mono text-[10px]">
                  <p className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {a.createdAt.split('T')[0]}</p>
                  <p className="flex items-center gap-1"><User className="w-3 h-3" /> Published by: {a.createdByUserName}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-display font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-amber-500 animate-swing" /> {a.title}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed whitespace-pre-wrap">{a.content}</p>
              </div>

              {/* Delete button for Admins */}
              {(role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN') && (
                <button
                  onClick={() => { if (confirm("Delete this bulletin notice?")) onDeleteAnnouncement(a.id); }}
                  className="absolute right-4 bottom-4 text-red-500 hover:bg-red-50 p-1.5 rounded transition"
                  title="Remove Bulletin Announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        ) : (
          <div className="text-center p-8 bg-white border border-slate-200 rounded-xl font-mono text-slate-400 text-xs">
            Notice board is currently clear.
          </div>
        )}
      </div>
    </div>
  );
}
