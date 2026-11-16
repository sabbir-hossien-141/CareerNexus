import React, { useState } from 'react';
import { Sparkles, Lock, Mail, ArrowRight, UserCheck, Shield, Briefcase, Crown } from 'lucide-react';
import { useApp, UserRole } from '../../context/AppContext';
import { FormField } from '../../components/FormField';
import { authService } from '../../services/authService';

interface Props {
  onSuccessLogin: () => void;
  onNavigateToRegister: () => void;
}

export const LoginPage: React.FC<Props> = ({ onSuccessLogin, onNavigateToRegister }) => {
  const { switchRole } = useApp();

  const [email, setEmail] = useState('student@careernexus.edu');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      const res = await authService.login({ email, password });
      const role = res.data?.user?.role;
      if (role === 'JOB_SEEKER') switchRole('STUDENT');
      else if (role) switchRole(role as any);
      onSuccessLogin();
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid credentials or user not found.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickFill = (role: UserRole) => {
    switch (role) {
      case 'STUDENT':
        setEmail('student@careernexus.edu');
        setPassword('password123');
        switchRole('STUDENT');
        break;
      case 'COMPANY':
        setEmail('recruiter@techcorp.com');
        setPassword('password123');
        switchRole('COMPANY');
        break;
      case 'ADMIN':
        setEmail('admin@careernexus.edu');
        setPassword('password123');
        switchRole('ADMIN');
        break;
      case 'OWNER':
        setEmail('owner@careernexus.edu');
        setPassword('password123');
        switchRole('OWNER');
        break;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mx-auto text-white shadow-lg">
          <Sparkles className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">CareerNexus Sign In</h2>
        <p className="text-xs text-slate-400">
          Software Engineering Capstone Career &amp; Employment Ecosystem
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-slate-800 py-8 px-6 shadow-xl rounded-2xl sm:px-10 space-y-6">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <FormField label="Email Address" id="email" required>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </FormField>

            <FormField label="Password" id="password" required>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </FormField>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Sign In to Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Persona Fill Buttons */}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              1-Click Demo Persona Fill (Capstone Testing)
            </p>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickFill('STUDENT')}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-left cursor-pointer transition-colors"
              >
                <span className="font-bold block text-blue-400">🎓 Student Persona</span>
                <span className="text-[10px] text-slate-400">Alex Morgan</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('COMPANY')}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-left cursor-pointer transition-colors"
              >
                <span className="font-bold block text-sky-400">🏢 Recruiter Persona</span>
                <span className="text-[10px] text-slate-400">TechCorp Solutions</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('ADMIN')}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-left cursor-pointer transition-colors"
              >
                <span className="font-bold block text-purple-400">🛡️ Admin Persona</span>
                <span className="text-[10px] text-slate-400">Prof. Vance</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('OWNER')}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-left cursor-pointer transition-colors"
              >
                <span className="font-bold block text-amber-400">👑 Owner Persona</span>
                <span className="text-[10px] text-slate-400">Elena Rostova</span>
              </button>
            </div>
          </div>

          <div className="text-center pt-2 text-xs text-slate-400">
            Don't have an account?{' '}
            <button
              onClick={onNavigateToRegister}
              className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer underline"
            >
              Register here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
