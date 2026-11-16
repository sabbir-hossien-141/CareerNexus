import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  UserCheck,
  UserX,
  AlertTriangle,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { adminService, AdminUserDto } from '../../services/adminService';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { useApp } from '../../context/AppContext';

export const UserManagement: React.FC = () => {
  const { toggleUserStatus: appToggleUserStatus } = useApp();
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [confirmUser, setConfirmUser] = useState<AdminUserDto | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load user accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async () => {
    if (!confirmUser) return;
    const newStatus = confirmUser.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await adminService.updateUserStatus(
        confirmUser.id,
        newStatus,
        `Admin account status toggled to ${newStatus}`
      );
      // Also update local app state if needed
      appToggleUserStatus(confirmUser.id);
      setConfirmUser(null);
      fetchUsers();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update user status');
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !searchTerm ||
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              FR-25 User Administration
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Platform User Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Enforce institutional community guidelines, verify employer accounts, and govern user lifecycle.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Users</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search user name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:ring-2 focus:ring-indigo-600 w-64 text-xs"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium text-xs"
            >
              <option value="ALL">All Roles</option>
              <option value="STUDENT">Student</option>
              <option value="COMPANY">Company Recruiter</option>
              <option value="ADMIN">Administrator</option>
              <option value="OWNER">Platform Owner</option>
            </select>
          </div>
        </div>

        <span className="font-semibold text-slate-500">
          Total: {filteredUsers.length} records
        </span>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Account Identity</th>
                <th className="px-5 py-3">System Role</th>
                <th className="px-5 py-3">Registration Date</th>
                <th className="px-5 py-3">Account Status</th>
                <th className="px-5 py-3 text-right">Moderation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-4">
                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">{user.fullName}</span>
                    <span className="text-[11px] text-slate-500 block">{user.email}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        user.role === 'OWNER'
                          ? 'bg-amber-100 text-amber-900'
                          : user.role === 'ADMIN'
                          ? 'bg-indigo-100 text-indigo-900'
                          : user.role === 'COMPANY'
                          ? 'bg-purple-100 text-purple-900'
                          : 'bg-blue-100 text-blue-900'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        user.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          user.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      <span>{user.status}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {user.role !== 'OWNER' ? (
                      <button
                        onClick={() => setConfirmUser(user)}
                        className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                          user.status === 'ACTIVE'
                            ? 'text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200'
                            : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                        }`}
                      >
                        {user.status === 'ACTIVE' ? 'Suspend Account' : 'Reactivate'}
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400 text-xs">
                    No registered user accounts match the search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {confirmUser && (
        <ConfirmationDialog
          isOpen={Boolean(confirmUser)}
          onClose={() => setConfirmUser(null)}
          onConfirm={handleToggleStatus}
          title={confirmUser.status === 'ACTIVE' ? 'Suspend User Account' : 'Reactivate User Account'}
          message={`Are you sure you want to ${
            confirmUser.status === 'ACTIVE' ? 'suspend' : 'reactivate'
          } the account for ${confirmUser.fullName} (${confirmUser.email})? This action will be recorded in the security audit trail.`}
          confirmLabel={confirmUser.status === 'ACTIVE' ? 'Suspend User' : 'Reactivate User'}
          isDestructive={confirmUser.status === 'ACTIVE'}
        />
      )}
    </div>
  );
};
