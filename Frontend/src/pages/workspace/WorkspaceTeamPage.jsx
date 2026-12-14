import { useCallback, useEffect, useState } from 'react';
import { Lock, UserPlus, Users } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { useWorkspaceRefresh } from '../../components/layout/TenantLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { workspaceService } from '../../services/workspaceService';
import { formatTimestamp, getInitials } from '../../utils/formatters';

export function WorkspaceTeamPage() {
  const { user, hasPermission } = useAuth();
  const { addToast } = useToast();
  const refreshWorkspace = useWorkspaceRefresh();

  const canManageTeam = hasPermission('rbac:write');

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [roleSlug, setRoleSlug] = useState('VIEWER');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTeam = useCallback(async () => {
    if (!user?.tenantId) return;
    setLoading(true);
    try {
      const res = await workspaceService.getTeam(user.tenantId);
      setTeam(res);
    } finally {
      setLoading(false);
    }
  }, [user?.tenantId]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!canManageTeam) return;
    setError('');
    setSubmitting(true);
    try {
      const invited = await workspaceService.inviteMember(
        user.tenantId,
        { fullName, email, roleSlug },
        user.email
      );
      setInviteOpen(false);
      setFullName('');
      setEmail('');
      setRoleSlug('VIEWER');
      await loadTeam();
      await refreshWorkspace();
      addToast({
        title: 'Team member invited',
        description: `${invited.fullName} added to ${team.tenant.organization}.`,
        tone: 'success',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to invite member.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (memberId, nextRole) => {
    if (!canManageTeam) return;
    try {
      await workspaceService.updateMemberRole(user.tenantId, memberId, nextRole, user.email);
      await loadTeam();
      addToast({ title: 'Member role updated', tone: 'success' });
    } catch (err) {
      addToast({
        title: 'Role update blocked',
        description: err instanceof Error ? err.message : 'Error updating role.',
        tone: 'error',
      });
    }
  };

  const handleToggleStatus = async (memberId) => {
    if (!canManageTeam) return;
    try {
      const updated = await workspaceService.toggleMemberStatus(
        user.tenantId,
        memberId,
        user.id
      );
      await loadTeam();
      addToast({
        title: updated.status === 'DISABLED' ? 'Member access disabled' : 'Member reactivated',
        description: updated.email,
        tone: 'info',
      });
    } catch (err) {
      addToast({
        title: 'Action prevented',
        description: err instanceof Error ? err.message : 'Unable to change status.',
        tone: 'warning',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            Team &amp; Members
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Manage workspace access and role assignments inside {user.organization}.
          </p>
        </div>

        <Button onClick={() => setInviteOpen(true)} disabled={!canManageTeam}>
          <UserPlus className="h-4 w-4" />
          Invite Member
        </Button>
      </div>

      {!canManageTeam ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#F8DB9B] bg-[#FEF8EC] px-4 py-3 text-xs text-[#7A4F07]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#B7770D]" />
          <span>
            Signed in as <strong>{user.roleName}</strong>. Only Workspace Admins can invite members,
            modify roles, or disable accounts.
          </span>
        </div>
      ) : null}

      {loading || !team ? (
        <SkeletonLoader rows={4} type="table" />
      ) : team.members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members registered"
          description="Invite colleagues to collaborate inside your organization workspace."
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] px-6 py-4">
            <h2 className="font-display text-base font-semibold text-[#252525]">
              Organization Roster ({team.members.length})
            </h2>
            <span className="font-mono text-xs text-[#737373] tabular-nums">
              {team.tenant.currentSeats} / {team.tenant.seatLimit} licensed seats
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-xs font-semibold text-[#737373]">
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Workspace Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Last Active</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] text-xs">
                {team.members.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FFFAFA]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#CDE7BC] bg-[#F2FAED] text-xs font-bold text-[#4A7D2A]"
                        >
                          {getInitials(m.fullName)}
                        </span>
                        <div>
                          <div className="font-medium text-[#252525]">{m.fullName}</div>
                          <div className="font-mono text-[11px] text-[#737373]">{m.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        aria-label={`Role for ${m.fullName}`}
                        value={m.roleSlug}
                        disabled={!canManageTeam}
                        onChange={(e) => handleRoleChange(m.id, e.target.value)}
                        className="rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-1.5 text-xs font-medium text-[#252525] disabled:bg-[#F9F9F9] disabled:text-[#737373]"
                      >
                        {team.roles.map((r) => (
                          <option key={r.id} value={r.slug}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusIndicator status={m.status} compact />
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#737373] tabular-nums">
                      {formatTimestamp(m.lastActiveAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={!canManageTeam || m.id === user.id}
                        onClick={() => handleToggleStatus(m.id)}
                      >
                        {m.status === 'DISABLED' ? 'Enable' : 'Disable'}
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
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
        subtitle={`Add a colleague to ${user.organization}`}
      >
        <form onSubmit={handleInvite} className="space-y-4">
          {error ? (
            <div className="rounded-lg border border-[#F7C2C8] bg-[#FDF1F2] px-3 py-2 text-xs text-[#B82838]">
              {error}
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-medium text-[#252525]">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Samira Kapoor"
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252525]">Work Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="samira@bharatcloud.in"
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252525]">Workspace Role</label>
            <select
              value={roleSlug}
              onChange={(e) => setRoleSlug(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
            >
              {(team?.roles || []).map((r) => (
                <option key={r.id} value={r.slug}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Invite'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
