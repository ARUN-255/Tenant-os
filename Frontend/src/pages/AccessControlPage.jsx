import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus, UserPlus, Users } from 'lucide-react';
import { InviteUserModal } from '../components/access-control/InviteUserModal';
import { RoleMatrixPanel } from '../components/access-control/RoleMatrixPanel';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Modal } from '../components/common/Modal';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { useControlPlane } from '../context/ControlPlaneContext';
import { useToast } from '../context/ToastContext';
import { rbacService } from '../services/rbacService';
import { formatTimestamp } from '../utils/formatters';

export function AccessControlPage() {
  const { tenants, preferences } = useControlPlane();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('roles');
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [loading, setLoading] = useState(true);

  const [createRoleOpen, setCreateRoleOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleSlug, setNewRoleSlug] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [roleError, setRoleError] = useState('');

  const loadRbac = useCallback(async () => {
    setLoading(true);
    try {
      const state = await rbacService.getRbacState();
      setRoles(state.roles);
      setPermissions(state.permissions);
      setUsers(state.users);
      setSelectedRoleId((prev) =>
        prev && state.roles.some((r) => r.id === prev) ? prev : state.roles[0]?.id || ''
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRbac();
  }, [loadRbac]);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || null;

  const handleSaveRole = async (updated) => {
    await rbacService.saveRole(updated);
    await loadRbac();
    addToast({
      title: 'Role updated',
      description: `Saved ${updated.permissions.length} permissions for ${updated.name}.`,
      tone: 'success',
    });
  };

  const handleDeleteRole = async (roleId) => {
    await rbacService.deleteCustomRole(roleId);
    setSelectedRoleId('');
    await loadRbac();
    addToast({ title: 'Custom role removed', tone: 'info' });
  };

  const handleCreateCustomRole = async (e) => {
    e.preventDefault();
    setRoleError('');
    if (!newRoleName.trim() || !newRoleSlug.trim()) {
      setRoleError('Both role name and slug are required.');
      return;
    }
    try {
      const created = await rbacService.createCustomRole({
        name: newRoleName,
        slug: newRoleSlug,
        description: newRoleDesc,
        permissions: ['tenants:read', 'usage:read'],
      });
      setNewRoleName('');
      setNewRoleSlug('');
      setNewRoleDesc('');
      setCreateRoleOpen(false);
      await loadRbac();
      setSelectedRoleId(created.id);
      addToast({
        title: 'Custom role created',
        description: `${created.name} is ready for permission assignment.`,
        tone: 'success',
      });
    } catch (err) {
      setRoleError(err instanceof Error ? err.message : 'Unable to create role.');
    }
  };

  const handleInviteUser = async (payload) => {
    const invited = await rbacService.inviteUser(payload);
    await loadRbac();
    addToast({
      title: 'Invitation recorded',
      description: `${invited.fullName} added with role ${invited.roleSlug}.`,
      tone: 'success',
    });
  };

  const handleAssignUserRole = async (userId, roleSlug) => {
    const updated = await rbacService.assignUserRole(userId, roleSlug);
    await loadRbac();
    addToast({
      title: 'User role updated',
      description: `${updated.fullName} assigned ${roleSlug}.`,
      tone: 'success',
    });
  };

  const handleToggleUserStatus = async (userId) => {
    const updated = await rbacService.toggleUserStatus(userId);
    await loadRbac();
    addToast({
      title: `User ${updated.status === 'ACTIVE' ? 'activated' : 'disabled'}`,
      description: `${updated.fullName} status changed to ${updated.status}.`,
      tone: 'info',
    });
  };

  const tenantNameById = (id) => tenants.find((t) => t.id === id)?.organization || id;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            Access Control &amp; RBAC
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Configure role permission matrices, create custom policies, and manage workspace users.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={() => setCreateRoleOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Role
          </Button>
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Invite User
          </Button>
        </div>
      </div>

      <div className="flex gap-1 rounded-xl border border-[#EAEAEA] bg-white p-1.5 w-fit">
        {[
          { id: 'roles', label: 'Roles & Permissions Matrix', icon: KeyRound },
          { id: 'users', label: `User Management (${users.length})`, icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#F2FAED] text-[#252525] ring-1 ring-[#CDE7BC]'
                  : 'text-[#737373] hover:text-[#252525]'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#4A7D2A]' : 'text-[#737373]'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <SkeletonLoader rows={5} type="table" />
      ) : activeTab === 'roles' ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-3 xl:col-span-4">
            {roles.map((role) => {
              const active = role.id === selectedRoleId;
              const userCount = users.filter((u) => u.roleSlug === role.slug).length;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-all ${
                    active
                      ? 'border-[#8BCB62] bg-[#F2FAED]/60 shadow-xs'
                      : 'border-[#EAEAEA] bg-white hover:bg-[#FFFAFA]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#526BD6]">{role.slug}</span>
                    <span className="text-[#737373]">
                      {role.isSystem ? 'System' : 'Custom'}
                    </span>
                  </div>
                  <div className="font-display mt-1 text-base font-semibold text-[#252525]">
                    {role.name}
                  </div>
                  <p className="mt-1 text-xs text-[#737373]">{role.description}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-[#EAEAEA] pt-2.5 text-[11px] text-[#737373] tabular-nums">
                    <span>{role.permissions.length} permissions</span>
                    <span>{userCount} users</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="xl:col-span-8">
            <RoleMatrixPanel
              role={selectedRole}
              permissions={permissions}
              onSave={handleSaveRole}
              onDelete={handleDeleteRole}
            />
          </div>
        </div>
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-xs font-semibold text-[#737373]">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Workspace</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-4 py-3">Role Assignment</th>
                  <th className="px-4 py-3 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] text-xs">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FFFAFA]">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#252525]">{u.fullName}</div>
                      <div className="font-mono text-[11px] text-[#737373]">{u.email}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[#526BD6] font-medium">
                      {tenantNameById(u.tenantId)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusIndicator status={u.status} compact />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[#737373] tabular-nums">
                      {formatTimestamp(u.lastActiveAt, preferences?.timezone)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Role for ${u.fullName}`}
                        value={u.roleSlug}
                        onChange={(e) => handleAssignUserRole(u.id, e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-1.5 font-mono text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.slug}>
                            {r.slug}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleToggleUserStatus(u.id)}
                      >
                        {u.status === 'DISABLED' ? 'Enable' : 'Disable'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={createRoleOpen}
        onClose={() => setCreateRoleOpen(false)}
        title="Create Custom Role"
        subtitle="Role-Based Access Control"
      >
        <form onSubmit={handleCreateCustomRole} className="space-y-4">
          {roleError ? (
            <div className="rounded-lg border border-[#F7C2C8] bg-[#FDF1F2] px-3 py-2 text-xs text-[#B82838]">
              {roleError}
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-medium text-[#252525]">Role Display Name</label>
            <input
              type="text"
              value={newRoleName}
              onChange={(e) => {
                setNewRoleName(e.target.value);
                setNewRoleSlug(
                  e.target.value
                    .trim()
                    .toUpperCase()
                    .replace(/[^A-Z0-9]+/g, '_')
                    .replace(/^_+|_+$/g, '')
                );
              }}
              placeholder="Compliance Auditor"
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252525]">Role Identifier Slug</label>
            <input
              type="text"
              value={newRoleSlug}
              onChange={(e) => setNewRoleSlug(e.target.value)}
              placeholder="COMPLIANCE_AUDITOR"
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252525]">Description</label>
            <input
              type="text"
              value={newRoleDesc}
              onChange={(e) => setNewRoleDesc(e.target.value)}
              placeholder="Read-only audit log and billing review access"
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#EAEAEA] pt-4">
            <Button variant="secondary" onClick={() => setCreateRoleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Role</Button>
          </div>
        </form>
      </Modal>

      <InviteUserModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        roles={roles}
        tenants={tenants}
        onInvite={handleInviteUser}
      />
    </div>
  );
}
