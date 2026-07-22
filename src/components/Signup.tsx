// src/components/Signup.tsx
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  UserPlus, Mail, Lock, User, ArrowLeft, ShieldCheck, 
  Sparkles, GraduationCap, Users, UserSquare2, School, Landmark, Phone, BookOpen
} from 'lucide-react';
import { User as UserType, Class, UserRole } from '../types';

interface SignupProps {
  onSignupSuccess: (user: UserType, token: string) => void;
  onNavigateToLogin: () => void;
  classes: Class[];
}

export default function Signup({ onSignupSuccess, onNavigateToLogin, classes }: SignupProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Role-specific states
  const [specialization, setSpecialization] = useState('General Sciences');
  const [bio, setBio] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2010-01-01');
  const [gender, setGender] = useState('Male');
  const [address, setAddress] = useState('');
  const [classId, setClassId] = useState('');
  const [phone, setPhone] = useState('');
  const [occupation, setOccupation] = useState('');

  const handleRoleChange = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      setError('Please fill in all core fields (Name, Email, Password, Role).');
      return;
    }

    setLoading(true);
    setError(null);

    // Package role-specific extra details
    const extraDetails: any = {};
    if (role === 'STUDENT') {
      extraDetails.dateOfBirth = dateOfBirth;
      extraDetails.gender = gender;
      extraDetails.address = address;
      extraDetails.classId = classId || null;
    } else if (role === 'TEACHER') {
      extraDetails.specialization = specialization;
      extraDetails.bio = bio;
      extraDetails.workload = 12; // default
    } else if (role === 'PARENT') {
      extraDetails.phone = phone;
      extraDetails.occupation = occupation;
      extraDetails.address = address;
    }

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, extraDetails }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed. Please check inputs.');
      }

      setSuccess('Registration successful! Provisioning secure school profile...');
      setTimeout(() => {
        onSignupSuccess(data.user, data.token);
      }, 1200);

    } catch (err: any) {
      setError(err.message || 'Connecting to server failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 font-sans" id="tssms-signup-root">
      <div className="max-w-6xl w-full bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[680px]">
        
        {/* Left Side: Modern Interactive Branding Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-brand-green-900 via-brand-green-800 to-emerald-950 text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle background abstract shapes */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(234,179,8,0.12),transparent_45%)]"></div>
          <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 flex items-center gap-3">
            <div className="bg-amber-500 text-brand-green-950 w-12 h-12 rounded-2xl flex items-center justify-center font-display font-extrabold text-xl shadow-lg border border-amber-400/20">
              TSS
            </div>
            <div>
              <h2 className="text-base font-display font-bold uppercase tracking-wider">Teklehaymanot</h2>
              <p className="text-[10px] text-green-300 uppercase tracking-widest font-mono">Secondary School Management System</p>
            </div>
          </div>

          <div className="relative z-10 my-10 space-y-5">
            <span className="bg-amber-500/20 text-amber-400 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-amber-500/30">
              Dynamic Account Provision
            </span>
            <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight leading-none text-slate-100">
              Join our connected <span className="text-amber-400">academic community</span>.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed font-sans max-w-sm">
              Please choose your primary operational role. The system will tailor registration fields to capture student academic homerooms, teacher specializations, or parent contact details.
            </p>

            {/* Quick Informative Role Badges */}
            <div className="space-y-2 border-t border-white/10 pt-6">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">System Role Map</p>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-3.5 h-3.5 text-green-400" />
                  <span>Scholars / Students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-green-400" />
                  <span>Teachers & Staff</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserSquare2 className="w-3.5 h-3.5 text-green-400" />
                  <span>Parents & Guardians</span>
                </div>
                <div className="flex items-center gap-2">
                  <Landmark className="w-3.5 h-3.5 text-green-400" />
                  <span>Administrative Board</span>
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={onNavigateToLogin}
            className="relative z-10 self-start text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-2 hover:translate-x-[-2px] duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portal Sign In
          </button>
        </div>

        {/* Right Side: Signup Form with Dynamic Fields */}
        <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-between">
          <div className="max-w-xl w-full mx-auto space-y-6">
            
            <div>
              <h3 className="text-2xl font-display font-bold text-slate-950 tracking-tight">Create School Account</h3>
              <p className="text-slate-500 text-xs mt-1.5 font-sans">
                Select your correct registration role first, then fill in the designated credentials.
              </p>
            </div>

            {/* Role Tab Selector */}
            <div className="bg-slate-100 p-1.5 rounded-2xl border border-slate-200 grid grid-cols-3 sm:grid-cols-5 gap-1 shadow-inner">
              {([
                { id: 'STUDENT', label: 'Student', icon: GraduationCap },
                { id: 'PARENT', label: 'Parent', icon: UserSquare2 },
                { id: 'TEACHER', label: 'Teacher', icon: Users },
                { id: 'SCHOOL_ADMIN', label: 'Admin', icon: Landmark },
                { id: 'SUPER_ADMIN', label: 'S.Admin', icon: School }
              ] as const).map(tab => {
                const Icon = tab.icon;
                const isSelected = role === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleRoleChange(tab.id)}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-bold tracking-wide transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-brand-green-900 text-white shadow-md font-bold' 
                        : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-950'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Error & Success Alerts */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs flex gap-3 items-start"
              >
                <Landmark className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Registration Issue</p>
                  <p className="text-rose-700/90 mt-0.5 leading-relaxed">{error}</p>
                </div>
              </motion.div>
            )}

            {success && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs flex gap-3 items-start"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <p className="font-semibold">Terminal Registered</p>
                  <p className="text-emerald-700/90 mt-0.5 leading-relaxed">{success}</p>
                </div>
              </motion.div>
            )}

            {/* Unified Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Primary User Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Abebe Kebede"
                      className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl py-3 pl-10 pr-4 text-xs font-medium transition-all outline-none text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">School Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@teklehaymanot.edu.et"
                      className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl py-3 pl-10 pr-4 text-xs font-medium transition-all outline-none text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Create Secure Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl py-3 pl-10 pr-4 text-xs font-medium transition-all outline-none text-slate-900"
                  />
                </div>
              </div>

              {/* Dynamic Role Fields Wrapper */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                  Additional {role.replace('_', ' ')} Profile Details
                </span>

                {role === 'STUDENT' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Date of Birth</label>
                        <input 
                          type="date"
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl p-2.5 text-xs font-medium text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Gender</label>
                        <select 
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl p-2.5 text-xs font-medium text-slate-900"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Assigned Stream / Homeroom</label>
                        <select 
                          value={classId}
                          onChange={(e) => setClassId(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl p-2.5 text-xs font-medium text-slate-900"
                        >
                          <option value="">Unassigned / Not Specified</option>
                          {classes.map(cls => (
                            <option key={cls.id} value={cls.id}>{cls.name} ({cls.academicYear})</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Physical Residential Address</label>
                        <input 
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="e.g. Bole Subcity, Addis Ababa"
                          className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl p-2.5 text-xs font-medium text-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {role === 'TEACHER' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Faculty Specialization / Departments</label>
                      <input 
                        type="text"
                        value={specialization}
                        onChange={(e) => setSpecialization(e.target.value)}
                        placeholder="e.g. Mathematics, Advanced Physics"
                        className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl p-2.5 text-xs font-medium text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Brief Faculty Bio</label>
                      <textarea 
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Detail your background and teaching pedagogy..."
                        rows={2}
                        className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl p-2.5 text-xs font-medium text-slate-900"
                      />
                    </div>
                  </div>
                )}

                {role === 'PARENT' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Primary Phone Number</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+251 91 122 3344"
                            className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl py-2.5 pl-9 pr-3 text-xs font-medium text-slate-900"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Occupation / Profession</label>
                        <input 
                          type="text"
                          value={occupation}
                          onChange={(e) => setOccupation(e.target.value)}
                          placeholder="e.g. Civil Servant, Merchant"
                          className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl p-2.5 text-xs font-medium text-slate-900"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Physical Residential Address</label>
                      <input 
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g. Kirkos Subcity, Addis Ababa"
                        className="w-full bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl p-2.5 text-xs font-medium text-slate-900"
                      />
                    </div>
                  </div>
                )}

                {(role === 'SCHOOL_ADMIN' || role === 'SUPER_ADMIN') && (
                  <div className="text-xs text-slate-500 leading-relaxed py-2 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    <span>Administrative role. New sign-up profiles require security approval by the TSS Board. Standard dashboard tools will be activated immediately upon submit.</span>
                  </div>
                )}

              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-green-900 hover:bg-brand-green-800 disabled:bg-slate-300 text-white font-semibold py-3.5 rounded-xl text-xs tracking-wider uppercase transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-4 cursor-pointer"
                id="signup-submit-button"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>Submit & Provision Account</span>
                    <UserPlus className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-5">
              <span>Already have an operational school account? </span>
              <button 
                onClick={onNavigateToLogin}
                className="font-bold text-brand-green-800 hover:underline"
                id="signup-goto-login"
              >
                Sign In Instead
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
