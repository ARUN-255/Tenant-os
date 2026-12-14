import { useEffect, useState } from 'react';
import { Lock, Palette, RotateCcw, Save, Upload } from 'lucide-react';
import { WhiteLabelLivePreview } from '../../components/branding/WhiteLabelLivePreview';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { useWorkspaceRefresh } from '../../components/layout/TenantLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { brandingService, buildDefaultBranding } from '../../services/brandingService';
import { workspaceService } from '../../services/workspaceService';
import { formatTimestamp } from '../../utils/formatters';
import { sanitizeAssetUrl, sanitizeCssHex } from '../../utils/validators';

const FRUIT_PRESETS = [
  { name: 'Kiwi Green', hex: '#8BCB62' },
  { name: 'Blueberry Blue', hex: '#526BD6' },
  { name: 'Grape Purple', hex: '#9564C8' },
  { name: 'Mango Orange', hex: '#F5AD38' },
  { name: 'Strawberry Red', hex: '#E94B5B' },
];

const TYPOGRAPHY_OPTIONS = ['Plus Jakarta Sans', 'DM Sans', 'Outfit', 'Manrope'];

export function WorkspaceBrandingPage() {
  const { user, hasPermission } = useAuth();
  const { addToast } = useToast();
  const refreshWorkspace = useWorkspaceRefresh();

  const canEditBranding = hasPermission('branding:write');
  const tenantId = user?.tenantId || '';
  const orgName = user?.organization || 'Workspace';

  const [draft, setDraft] = useState(() => buildDefaultBranding(tenantId, orgName));
  const [subdomain, setSubdomain] = useState('bharatcloud.tenantos.app');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!tenantId) return;
    let active = true;
    setLoading(true);
    Promise.all([
      brandingService.getBranding(tenantId, orgName),
      workspaceService.getWorkspaceContext(tenantId),
    ])
      .then(([brandingRes, ctx]) => {
        if (!active) return;
        setDraft(brandingRes);
        if (ctx?.subdomain) setSubdomain(ctx.subdomain);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId, orgName]);

  const handleFileUpload = (e) => {
    if (!canEditBranding) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      addToast({
        title: 'File too large',
        description: 'Select an image smaller than 512 KB.',
        tone: 'warning',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const safe = sanitizeAssetUrl(reader.result);
        if (!safe) {
          addToast({
            title: 'Unsupported format',
            description: 'Upload a PNG, JPEG, WebP, or SVG image.',
            tone: 'error',
          });
          return;
        }
        setDraft((prev) => ({ ...prev, logoUrl: safe }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canEditBranding) return;
    setSaving(true);
    try {
      const saved = await brandingService.saveBranding({
        ...draft,
        tenantId,
        organizationName: draft.organizationName.trim() || orgName,
        logoUrl: sanitizeAssetUrl(draft.logoUrl),
        faviconUrl: sanitizeAssetUrl(draft.faviconUrl),
        primaryColor: sanitizeCssHex(draft.primaryColor, '#8BCB62'),
        secondaryColor: sanitizeCssHex(draft.secondaryColor, '#FFFAFA'),
        accentColor: sanitizeCssHex(draft.accentColor, '#526BD6'),
      });
      setDraft(saved);
      await refreshWorkspace();
      addToast({
        title: 'Workspace branding saved',
        description: `Applied portal theme for ${saved.organizationName}.`,
        tone: 'success',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!canEditBranding) return;
    setSaving(true);
    try {
      const defaults = await brandingService.resetBranding(tenantId, orgName);
      setDraft(defaults);
      await refreshWorkspace();
      addToast({
        title: 'Branding reset',
        description: 'Restored default workspace portal theme.',
        tone: 'info',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
          Workspace Branding &amp; White-Label Portal
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Customize {orgName}&apos;s logo, brand colors, typography, and member login portal appearance.
        </p>
      </div>

      {!canEditBranding ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#F8DB9B] bg-[#FEF8EC] px-4 py-3 text-xs text-[#7A4F07]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#B7770D]" />
          <span>
            Signed in as <strong>{user.roleName}</strong>. Branding preview is available in read-only
            mode; contact a Workspace Admin or Operations Manager to save updates.
          </span>
        </div>
      ) : null}

      {loading ? (
        <SkeletonLoader rows={5} type="cards" />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <form onSubmit={handleSave} className="xl:col-span-6">
            <Card className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-[#526BD6]" />
                  <h2 className="font-display text-base font-semibold text-[#252525]">
                    Brand Appearance
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#737373]">
                  Updated {formatTimestamp(draft.updatedAt)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Display Portal Name
                </label>
                <input
                  type="text"
                  disabled={!canEditBranding}
                  value={draft.organizationName}
                  onChange={(e) => setDraft({ ...draft, organizationName: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] disabled:bg-[#F9F9F9] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Logo URL or Upload
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    disabled={!canEditBranding}
                    value={draft.logoUrl}
                    onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                    placeholder="https://cdn.bharatcloud.in/logo.svg"
                    className="w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525] disabled:bg-[#F9F9F9] focus:border-[#8BCB62] focus:outline-none"
                  />
                  <label
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs font-medium text-[#252525] ${
                      canEditBranding ? 'cursor-pointer hover:border-[#8BCB62]' : 'opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      disabled={!canEditBranding}
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#252525]">Primary Color Preset</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FRUIT_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      disabled={!canEditBranding}
                      onClick={() => setDraft({ ...draft, primaryColor: preset.hex })}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                        draft.primaryColor.toUpperCase() === preset.hex
                          ? 'border-[#252525] bg-[#FFFAFA] text-[#252525]'
                          : 'border-[#EAEAEA] bg-white text-[#737373] hover:text-[#252525]'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: preset.hex }}
                      />
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  ['primaryColor', 'Primary Color'],
                  ['secondaryColor', 'Surface Color'],
                  ['accentColor', 'Accent Color'],
                ].map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-[#252525]">{label}</label>
                    <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-2.5 py-1.5">
                      <input
                        type="color"
                        disabled={!canEditBranding}
                        value={sanitizeCssHex(draft[field], '#8BCB62')}
                        onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
                        className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <input
                        type="text"
                        disabled={!canEditBranding}
                        value={draft[field]}
                        onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
                        className="w-full font-mono text-xs text-[#252525] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">Typography</label>
                <select
                  disabled={!canEditBranding}
                  value={draft.fontFamily}
                  onChange={(e) => setDraft({ ...draft, fontFamily: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                >
                  {TYPOGRAPHY_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Login Portal Headline
                </label>
                <input
                  type="text"
                  disabled={!canEditBranding}
                  value={draft.loginHeadline}
                  onChange={(e) => setDraft({ ...draft, loginHeadline: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] disabled:bg-[#F9F9F9] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Login Portal Subtitle
                </label>
                <textarea
                  rows={2}
                  disabled={!canEditBranding}
                  value={draft.loginSubtitle}
                  onChange={(e) => setDraft({ ...draft, loginSubtitle: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525] disabled:bg-[#F9F9F9] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap justify-between gap-2 border-t border-[#EAEAEA] pt-4">
                <Button
                  variant="secondary"
                  onClick={handleReset}
                  disabled={!canEditBranding || saving}
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Defaults
                </Button>
                <Button type="submit" disabled={!canEditBranding || saving}>
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Branding'}
                </Button>
              </div>
            </Card>
          </form>

          <div className="xl:col-span-6">
            <WhiteLabelLivePreview config={draft} subdomain={subdomain} />
          </div>
        </div>
      )}
    </div>
  );
}
