import React, { useState } from 'react';
import { Sparkles, Lock, Mail, User, Building2, ArrowRight } from 'lucide-react';
import { useApp, UserRole } from '../../context/AppContext';
import { FormField } from '../../components/FormField';
import { authService } from '../../services/authService';

interface Props {
  onSuccessRegister: () => void;
  onNavigateToLogin: () => void;
}

export const RegisterPage: React.FC<Props> = ({ onSuccessRegister, onNavigateToLogin }) => {
  const { switchRole } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'STUDENT' | 'COMPANY'>('STUDENT');
  const [companyName, setCompanyName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setErrorMsg('Please complete all required fields.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      if (selectedRole === 'STUDENT') {
        await authService.registerJobSeeker({
          email,
          password,
          fullName: name,
        });
        switchRole('STUDENT');
      } else {
        if (!companyName.trim()) {
          setErrorMsg('Company name is required.');
          setIsSubmitting(false);
          return;
        }
        await authService.registerCompany({
          email,
          password,
          fullName: name,
          companyName,
        });
        switchRole('COMPANY');
      }

      onSuccessRegister();
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. An account with this email may already exist.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mx-auto text-white shadow-lg">
          <Sparkles className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">Create CareerNexus Account</h2>
        <p className="text-xs text-slate-400">
          Join the university career development &amp; job application network
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-slate-800 py-8 px-6 shadow-xl rounded-2xl sm:px-10 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Role selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">Register as:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedRole('STUDENT')}
                className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                  selectedRole === 'STUDENT'
                    ? 'bg-blue-600/20 border-blue-500 text-white font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-4 h-4 mx-auto mb-1 text-blue-400" />
                <span className="text-xs block">Job Seeker / Student</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('COMPANY')}
                className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                  selectedRole === 'COMPANY'
                    ? 'bg-sky-600/20 border-sky-500 text-white font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Building2 className="w-4 h-4 mx-auto mb-1 text-sky-400" />
                <span className="text-xs block">Company Recruiter</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-4 text-xs">
            <FormField label="Full Name" id="regName" required>
              <input
                id="regName"
                type="text"
                required
                placeholder={selectedRole === 'STUDENT' ? 'Alex Morgan' : 'Sarah Jenkins'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              />
            </FormField>

            {selectedRole === 'COMPANY' && (
              <FormField label="Company or Organization Name" id="cName" required>
                <input
                  id="cName"
                  type="text"
                  required
                  placeholder="e.g. TechCorp Solutions"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                />
              </FormField>
            )}

            <FormField label="Email Address" id="regEmail" required>
              <input
                id="regEmail"
                type="email"
                required
                placeholder="user@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              />
            </FormField>

            <FormField label="Password" id="regPass" required helperText="Minimum 6 characters">
              <input
                id="regPass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
              />
            </FormField>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-2"
            >
              <span>Complete Registration</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 text-xs text-slate-400">
            Already have an account?{' '}
            <button
              onClick={onNavigateToLogin}
              className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer underline"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
