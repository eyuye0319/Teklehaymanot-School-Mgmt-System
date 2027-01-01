// src/components/AdminDashboard.tsx
import React from 'react';
import { 
  Users, UserCheck, GraduationCap, BookOpen, 
  TrendingUp, Landmark, ShieldCheck, HelpCircle 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { DashboardStats } from '../../../shared/types';

interface AdminDashboardProps {
  stats: DashboardStats;
}

export default function AdminDashboard({ stats }: AdminDashboardProps) {
  return (
    <div className="space-y-6" id="admin-dashboard-container">
      {/* Upper Welcome banner */}
      <div className="bg-gradient-to-r from-brand-green-800 to-brand-green-900 text-white rounded-2xl p-6 shadow-sm border border-brand-green-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold">Welcome Back, Administrative Portal</h1>
            <p className="text-green-200 text-sm mt-1">
              Here is an overview of Teklehaymanot Secondary School's activities, financials, and academic records.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-brand-green-800/60 backdrop-blur-sm border border-green-500/20 px-4 py-2.5 rounded-xl text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
            DATABASE SYNC: SECURE ONLINE
          </div>
        </div>
      </div>

      {/* Metrics Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Students</span>
            <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">{stats.totalStudents}</h3>
            <span className="text-xs font-medium text-green-600 flex items-center gap-0.5 mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> +4.2% this year
            </span>
          </div>
          <div className="bg-brand-green-50 p-3 rounded-xl text-brand-green-800">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        {/* Total Teachers */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Faculty Staff</span>
            <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">{stats.totalTeachers}</h3>
            <span className="text-xs font-medium text-slate-500 flex items-center gap-0.5 mt-1">
              100% certified teachers
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl text-slate-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Attendance Rate */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Attendance Rate</span>
            <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">{stats.attendanceRate}%</h3>
            <span className="text-xs font-medium text-green-600 flex items-center gap-0.5 mt-1">
              <UserCheck className="w-3.5 h-3.5" /> Optimal target met
            </span>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Financial Collections */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Collected Fees</span>
            <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">
              {stats.collectedFees.toLocaleString()} ETB
            </h3>
            <span className="text-xs font-medium text-red-500 flex items-center gap-0.5 mt-1">
              {stats.outstandingFees.toLocaleString()} ETB pending
            </span>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <Landmark className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Progress Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display font-bold text-slate-800">Financial Revenue Trends</h4>
              <p className="text-xs text-slate-400">Target fee collection vs Actual payments collected (ETB)</p>
            </div>
            <span className="bg-brand-green-50 text-brand-green-800 px-2.5 py-1 rounded-md text-xs font-semibold">
              Live Audits
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyRevenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="collected" name="Collected ETB" fill="#16a34a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Target ETB" fill="#ca8a04" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Attendance Trend Area Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display font-bold text-slate-800">Weekly Student Attendance Rate</h4>
              <p className="text-xs text-slate-400">Continuous presence log for Grade 9 through 12</p>
            </div>
            <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md text-xs font-semibold">
              Attendance Log
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.attendanceTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[85, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="rate" name="Present %" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorAttendance)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Info Block */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-brand-green-100 text-brand-green-800 p-2 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h5 className="font-semibold text-slate-800 text-sm">Standard School Compliance Verified</h5>
            <p className="text-xs text-slate-400">All data models follow the ministry of education standards for academic profiles.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Need Guidance?</span>
          <a href="#developer-documentation-panel" className="bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" /> Read Architecture
          </a>
        </div>
      </div>
    </div>
  );
}
