import { useCallback, useEffect, useState } from 'react';
import { BookOpen, LifeBuoy, Search, Send } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { workspaceService } from '../../services/workspaceService';
import { formatTimestamp } from '../../utils/formatters';

const CUSTOMER_GUIDES = [
  {
    id: 'team-roles',
    title: 'Understanding Workspace Roles',
    category: 'Team & Access',
    summary:
      'Workspace Admins manage billing, members, and settings. Operations Managers handle portal branding and usage monitoring. Read-Only Viewers inspect dashboards and invoices safely.',
  },
  {
    id: 'branding-guide',
    title: 'Configuring Your White-Label Portal',
    category: 'Branding',
    summary:
      'Upload an SVG or PNG organization logo (under 512 KB), select your primary and accent hex colors, and customize your sign-in headline under White-Label Branding.',
  },
  {
    id: 'usage-quotas',
    title: 'Managing API Quotas & Seat Limits',
    category: 'Usage & Billing',
    summary:
      'Automated alerts trigger at 80% usage. Reaching 100% of your monthly API limit places the workspace in rate-limited mode until the next billing cycle or plan upgrade.',
  },
  {
    id: 'invoices-receipts',
    title: 'Downloading & Reviewing Monthly Invoices',
    category: 'Billing',
    summary:
      'Every subscription renewal or plan upgrade creates an itemized invoice visible under Billing & Invoices for Workspace Admins, Operations Managers, and Viewers.',
  },
];

export function WorkspaceSupportPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Access & SSO');
  const [priority, setPriority] = useState('NORMAL');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = useCallback(async () => {
    if (!user?.tenantId) return;
    const list = await workspaceService.getSupportTickets(user.tenantId);
    setTickets(list);
  }, [user?.tenantId]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const filteredGuides = CUSTOMER_GUIDES.filter((g) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      g.title.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q) ||
      g.summary.toLowerCase().includes(q)
    );
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await workspaceService.submitSupportTicket(
        user.tenantId,
        { subject, category, priority, message },
        user.email
      );
      setSubject('');
      setMessage('');
      await loadTickets();
      addToast({
        title: `Support request ${created.id} submitted`,
        description: 'Your organization ticket has been logged.',
        tone: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Incomplete request',
        description: err instanceof Error ? err.message : 'Check fields and try again.',
        tone: 'warning',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            Support &amp; Documentation
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Browse workspace guides or submit a support request for {user.organization}.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help guides..."
            className="w-full rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] py-2 pr-3 pl-9 text-xs text-[#252525] focus:border-[#8BCB62] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#526BD6]" />
            <h2 className="font-display text-base font-semibold text-[#252525]">
              Workspace Guides
            </h2>
          </div>

          {filteredGuides.map((guide) => (
            <Card key={guide.id} padding="p-5">
              <div className="text-xs font-medium text-[#526BD6]">{guide.category}</div>
              <h3 className="font-display mt-1 text-base font-semibold text-[#252525]">
                {guide.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#737373]">{guide.summary}</p>
            </Card>
          ))}
        </div>

        <div className="space-y-6 xl:col-span-6">
          <Card>
            <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-3">
              <LifeBuoy className="h-4 w-4 text-[#4A7D2A]" />
              <h2 className="font-display text-base font-semibold text-[#252525]">
                Submit Support Request
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#252525]">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Custom domain SSL & GSTIN invoice update"
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#252525]">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                  >
                    <option value="Access & SSO">Access &amp; SSO</option>
                    <option value="Billing">Billing</option>
                    <option value="Branding">Branding</option>
                    <option value="API & Quotas">API &amp; Quotas</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#252525]">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">Details</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your question or issue..."
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={submitting}>
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Submitting...' : 'Submit Ticket'}
                </Button>
              </div>
            </form>
          </Card>

          <Card padding="p-0" className="overflow-hidden">
            <div className="border-b border-[#EAEAEA] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-[#252525]">
                Organization Tickets ({tickets.length})
              </h2>
            </div>
            <div className="divide-y divide-[#EAEAEA]">
              {tickets.length === 0 ? (
                <div className="px-6 py-6 text-xs text-[#737373]">
                  No support requests submitted for this workspace yet.
                </div>
              ) : (
                tickets.map((t) => (
                  <div key={t.id} className="px-6 py-4 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#526BD6]">{t.id}</span>
                      <StatusIndicator
                        status={t.status === 'RESOLVED' ? 'COMPLETED' : 'ACTIVE'}
                        compact
                      />
                    </div>
                    <div className="mt-1 text-sm font-medium text-[#252525]">{t.subject}</div>
                    <p className="mt-1 text-[#737373]">{t.message}</p>
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-[#737373]">
                      <span>{t.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{formatTimestamp(t.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
