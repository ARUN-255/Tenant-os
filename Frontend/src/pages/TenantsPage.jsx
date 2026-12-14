import { useCallback, useEffect, useState } from 'react';
import { ArrowUpDown, Building2, Eye, Plus, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { TenantDetailsDrawer } from '../components/tenants/TenantDetailsDrawer';
import { useControlPlane } from '../context/ControlPlaneContext';
import { useDebounce } from '../hooks/useDebounce';
import { tenantService } from '../services/tenantService';
import { formatDateShort } from '../utils/formatters';
import { DEPLOYMENT_REGIONS, getRegionLabel } from '../utils/localization';

export function TenantsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshTenants, preferences } = useControlPlane();

  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 160);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isolationFilter, setIsolationFilter] = useState('ALL');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [inspectedTenant, setInspectedTenant] = useState(null);

  const inspectIdParam = searchParams.get('inspect');

  const loadTenants = useCallback(async () => {
    setLoading(true);
    try {
      const res = await tenantService.list({
        search: debouncedSearch,
        status: statusFilter,
        isolationMode: isolationFilter,
        region: regionFilter,
        sortBy,
        sortDir,
        page,
        limit: 6,
      });
      setTenants(res.tenants);
      setTotalPages(res.pagination.totalPages);
      setTotalCount(res.allMatchingCount);

      if (inspectIdParam) {
        const all = await tenantService.listAll();
        const found = all.find((t) => t.id === inspectIdParam) || null;
        if (found) setInspectedTenant(found);
      }
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    statusFilter,
    isolationFilter,
    regionFilter,
    sortBy,
    sortDir,
    page,
    inspectIdParam,
  ]);

  useEffect(() => {
    loadTenants();
  }, [loadTenants]);

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  const closeDrawer = () => {
    setInspectedTenant(null);
    if (inspectIdParam) {
      searchParams.delete('inspect');
      setSearchParams(searchParams, { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            Tenant Directory
          </h1>
          <p className="mt-1 text-sm text-[#737373] tabular-nums">
            Showing {totalCount} matching organization workspaces across regional pools
          </p>
        </div>

        <Button onClick={() => navigate('/admin/provisioning')}>
          <Plus className="h-4 w-4" />
          New Tenant
        </Button>
      </div>

      <Card padding="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search org, ID, slug, or email..."
              className="w-full rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] py-2 pr-3 pl-9 text-xs text-[#252525] focus:border-[#8BCB62] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="THROTTLED">Throttled</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <select
            aria-label="Filter by isolation tier"
            value={isolationFilter}
            onChange={(e) => {
              setPage(1);
              setIsolationFilter(e.target.value);
            }}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
          >
            <option value="ALL">All Isolation Tiers</option>
            <option value="RLS-SHARED">RLS-SHARED</option>
            <option value="SCHEMA-PER-TENANT">SCHEMA-PER-TENANT</option>
            <option value="DEDICATED-CELL">DEDICATED-CELL</option>
          </select>

          <select
            aria-label="Filter by region"
            value={regionFilter}
            onChange={(e) => {
              setPage(1);
              setRegionFilter(e.target.value);
            }}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
          >
            <option value="ALL">All Configurable Regions</option>
            {DEPLOYMENT_REGIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <SkeletonLoader rows={5} type="table" />
      ) : tenants.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching tenants found"
          description="Clear search criteria or adjust filters to view available workspaces."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setIsolationFilter('ALL');
                setRegionFilter('ALL');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-xs font-semibold text-[#737373]">
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('organization')}
                      className="inline-flex items-center gap-1 hover:text-[#252525]"
                    >
                      Organization <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">ID &amp; Isolation</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('currentSeats')}
                      className="inline-flex items-center gap-1 hover:text-[#252525]"
                    >
                      Seats <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-[#252525]"
                    >
                      Status <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('createdAt')}
                      className="inline-flex items-center gap-1 hover:text-[#252525]"
                    >
                      Created <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] text-xs">
                {tenants.map((t) => {
                  const padY = preferences.compactTables ? 'py-2.5' : 'py-3.5';
                  return (
                    <tr key={t.id} className="transition-colors hover:bg-[#FFFAFA]">
                      <td className={`px-4 ${padY}`}>
                        <div className="font-semibold text-[#252525]">{t.organization}</div>
                        <div className="text-[11px] text-[#737373]">
                          <span className="font-mono">{t.subdomain}</span>
                          {t.sector ? ` · ${t.sector}` : ''}
                        </div>
                      </td>
                      <td className={`px-4 ${padY}`}>
                        <div className="font-mono font-medium text-[#526BD6]">{t.id}</div>
                        <div className="text-[11px] text-[#737373]">{t.isolationMode}</div>
                      </td>
                      <td className={`px-4 ${padY}`}>
                        <div className="font-medium text-[#252525]">{getRegionLabel(t.region)}</div>
                        <div className="text-[11px] text-[#737373]">{t.city || 'Bengaluru'}</div>
                      </td>
                      <td className={`px-4 ${padY} font-mono text-[#252525] tabular-nums`}>
                        {t.currentSeats} / {t.seatLimit}
                      </td>
                      <td className={`px-4 ${padY} font-medium text-[#252525]`}>
                        {t.subscriptionPlan}
                      </td>
                      <td className={`px-4 ${padY}`}>
                        <StatusIndicator status={t.status} compact />
                      </td>
                      <td className={`px-4 ${padY} font-mono text-[#737373] tabular-nums`}>
                        {formatDateShort(t.createdAt)}
                      </td>
                      <td className={`px-4 ${padY} text-right`}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setInspectedTenant(t)}
                        >
                          <Eye className="h-3.5 w-3.5 text-[#526BD6]" />
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[#EAEAEA] bg-[#FFFAFA] px-4 py-3 text-xs">
            <span className="text-[#737373] tabular-nums">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      <TenantDetailsDrawer
        tenant={inspectedTenant}
        onClose={closeDrawer}
        onUpdated={() => {
          loadTenants();
          refreshTenants();
        }}
      />
    </div>
  );
}
