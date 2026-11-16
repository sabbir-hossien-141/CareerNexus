import React, { useState, useEffect } from 'react';
import {
  Crown,
  Users,
  Shield,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Edit2,
  Lock,
} from 'lucide-react';
import { Modal } from '../../components/Modal';
import { FormField } from '../../components/FormField';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { ownerService, AdminAccountDto } from '../../services/ownerService';

const AVAILABLE_PERMISSIONS = [
  { key: 'canManageUsers', label: 'User Management', desc: 'Suspend, reactivate, or change user roles' },
  { key: 'canManageCompanies', label: 'Company Verification', desc: 'Audit and verify employer accounts' },
  { key: 'canManageJobs', label: 'Job Moderation', desc: 'Force close or remove non-compliant vacancies' },
  { key: 'canManageCourses', label: 'Course Catalog', desc: 'Author, price, and update curriculum modules' },
  { key: 'canManageContent', label: 'Content & Announcements', desc: 'Configure system banners and maintenance' },
  { key: 'canManageAI', label: 'AI Configuration', desc: 'Adjust model selection and scoring parameters' },
  { key: 'canViewAuditLogs', label: 'Audit Trail Inspector', desc: 'Inspect chronological security audit logs' },
];

export const AdminAccountManagement: React.FC = () => {
  const [admins, setAdmins] = useState<AdminAccountDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    fullName: '',
    email: '',
    department: 'Software Engineering Faculty',
    permissions: ['canManageUsers', 'canManageCompanies', 'canManageJobs', 'canViewAuditLogs'],
  });

  // Edit Permissions Modal
  const [editAdmin, setEditAdmin] = useState<AdminAccountDto | null>(null);
  const [editPermissions, setEditPermissions] = useState<string[]>([]);

  // Delete & Suspend Confirmation
  const [deleteTarget, setDeleteTarget] = useState<AdminAccountDto | null>(null);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ownerService.listAdmins();
      setAdmins(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load administrator accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.fullName || !createForm.email) return;
    try {
      await ownerService.createAdmin(createForm);
      setIsCreateOpen(false);
      setCreateForm({
        fullName: '',
        email: '',
        department: 'Software Engineering Faculty',
        permissions: ['canManageUsers', 'canManageCompanies', 'canManageJobs', 'canViewAuditLogs'],
      });
      fetchAdmins();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to create administrator account');
    }
  };

  const handleUpdatePermissions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editAdmin) return;
    try {
      await ownerService.updateAdminPermissions(editAdmin.id, editPermissions);
      setEditAdmin(null);
      fetchAdmins();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update admin permissions');
    }
  };

  const handleToggleSuspend = async (adm: AdminAccountDto) => {
    const willSuspend = adm.status === 'ACTIVE';
    try {
      await ownerService.suspendAdmin(
        adm.id,
        willSuspend,
        willSuspend ? 'Owner administrative suspension' : 'Owner reinstatement'
      );
      fetchAdmins();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update admin status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await ownerService.deleteAdmin(deleteTarget.id, 'Administrative access revoked by Platform Owner');
      setDeleteTarget(null);
      fetchAdmins();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete admin account');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1">
              <Crown className="w-3.5 h-3.5" />
              <span>FR-25 Platform Owner Authority</span>
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Administrator Account Governance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Provision new administrators, configure role-based access permissions, audit credentials, and revoke privileges.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchAdmins}
            disabled={loading}
            className="px-3 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Provision New Admin</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Admin Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Administrator</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Granted Permissions</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Owner Governance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.map((adm) => (
                <tr key={adm.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-4">
                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">{adm.fullName}</span>
                    <span className="text-[11px] text-slate-500 block">{adm.email}</span>
                  </td>
                  <td className="px-5 py-4 text-slate-700 font-medium">{adm.department}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1 max-w-md">
                      {adm.permissions.map((p) => (
                        <span
                          key={p}
                          className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 text-amber-900 border border-amber-200"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        adm.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {adm.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditAdmin(adm);
                          setEditPermissions([...adm.permissions]);
                        }}
                        className="p-1.5 rounded text-indigo-600 hover:bg-indigo-50 border border-indigo-200 cursor-pointer text-xs flex items-center gap-1 font-semibold"
                        title="Edit Permissions"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Permissions</span>
                      </button>

                      <button
                        onClick={() => handleToggleSuspend(adm)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer border ${
                          adm.status === 'ACTIVE'
                            ? 'text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200'
                            : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200'
                        }`}
                      >
                        {adm.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </button>

                      <button
                        onClick={() => setDeleteTarget(adm)}
                        className="p-1.5 rounded text-rose-600 hover:bg-rose-50 border border-rose-200 cursor-pointer"
                        title="Delete Admin Account"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {admins.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400 text-xs">
                    No administrator accounts registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision New Admin Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Provision University Administrator"
        subtitle="Grant administrative moderation privileges with granular permissions"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Full Name" id="admName" required>
              <input
                id="admName"
                type="text"
                required
                placeholder="e.g. Dr. Robert Vance"
                value={createForm.fullName}
                onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
              />
            </FormField>

            <FormField label="Institutional Email" id="admEmail" required>
              <input
                id="admEmail"
                type="email"
                required
                placeholder="name@university.edu"
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
              />
            </FormField>
          </div>

          <FormField label="Academic Department / Role" id="admDept">
            <input
              id="admDept"
              type="text"
              value={createForm.department}
              onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
            />
          </FormField>

          <div className="space-y-2">
            <span className="font-bold text-slate-800 block">Granular Capability Permissions:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {AVAILABLE_PERMISSIONS.map((perm) => {
                const checked = createForm.permissions.includes(perm.key);
                return (
                  <label
                    key={perm.key}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const updated = checked
                          ? createForm.permissions.filter((p) => p !== perm.key)
                          : [...createForm.permissions, perm.key];
                        setCreateForm({ ...createForm, permissions: updated });
                      }}
                      className="mt-0.5 w-3.5 h-3.5 accent-amber-600 rounded"
                    />
                    <div>
                      <span className="font-bold text-slate-900 block text-[11px]">{perm.label}</span>
                      <span className="text-[10px] text-slate-500">{perm.desc}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer"
            >
              Grant Privileges
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Permissions Modal */}
      <Modal
        isOpen={Boolean(editAdmin)}
        onClose={() => setEditAdmin(null)}
        title="Update Administrator Permissions"
        subtitle={`Admin: ${editAdmin?.fullName} (${editAdmin?.email})`}
        maxWidth="lg"
      >
        {editAdmin && (
          <form onSubmit={handleUpdatePermissions} className="space-y-4 text-xs">
            <div className="space-y-2">
              <span className="font-bold text-slate-800 block">Configured Capability Permissions:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AVAILABLE_PERMISSIONS.map((perm) => {
                  const checked =
                    editPermissions.includes(perm.key) || editPermissions.includes('ALL_PERMISSIONS');
                  return (
                    <label
                      key={perm.key}
                      className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                        checked ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const updated = checked
                            ? editPermissions.filter((p) => p !== perm.key && p !== 'ALL_PERMISSIONS')
                            : [...editPermissions.filter((p) => p !== 'ALL_PERMISSIONS'), perm.key];
                          setEditPermissions(updated);
                        }}
                        className="mt-0.5 w-3.5 h-3.5 accent-amber-600 rounded"
                      />
                      <div>
                        <span className="font-bold text-slate-900 block text-[11px]">{perm.label}</span>
                        <span className="text-[10px] text-slate-500">{perm.desc}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditAdmin(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer"
              >
                Save Permissions
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Admin Confirmation */}
      {deleteTarget && (
        <ConfirmationDialog
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Revoke Administrator Access"
          message={`Are you sure you want to permanently delete the administrator account for ${deleteTarget.fullName} (${deleteTarget.email})? This action is logged in audit trails.`}
          confirmLabel="Revoke & Delete"
          isDestructive
        />
      )}
    </div>
  );
};
