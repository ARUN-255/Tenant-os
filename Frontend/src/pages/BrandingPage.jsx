import { useEffect, useState } from 'react';
import { Palette, RotateCcw, Save, Upload } from 'lucide-react';
import { WhiteLabelLivePreview } from '../components/branding/WhiteLabelLivePreview';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { useControlPlane } from '../context/ControlPlaneContext';
import { useToast } from '../context/ToastContext';
import { brandingService, buildDefaultBranding } from '../services/brandingService';
import { formatTimestamp } from '../utils/formatters';
import { sanitizeAssetUrl, sanitizeCssHex } from '../utils/validators';

const FRUIT_PRESETS = [
  { name: 'Kiwi Green', hex: '#8BCB62' },
  { name: 'Blueberry Blue', hex: '#526BD6' },
  { name: 'Grape Purple', hex: '#9564C8' },
  { name: 'Mango Orange', hex: '#F5AD38' },
  { name: 'Strawberry Red', hex: '#E94B5B' },
];

const TYPOGRAPHY_OPTIONS = [
  'Plus Jakarta Sans',
  'DM Sans',
  'Outfit',
  'Manrope',
];

export function BrandingPage() {
  const { tenants, activeTenant, setActiveTenantId, preferences } = useControlPlane();
  const { addToast } = useToast();

  const tenantId = activeTenant?.id || 'TEN-9012';
  const orgName = activeTenant?.organization || 'BharatCloud Technologies';

  const [draft, setDraft] = useState(() => buildDefaultBranding(tenantId, orgName));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    brandingService
      .getBranding(tenantId, orgName)
      .then((res) => {
        if (active) setDraft(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId, orgName]);

  const handleFileUpload = (e) => {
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
    setSaving(true);
    try {
      const saved = await brandingService.saveBranding({
        ...draft,
        organizationName: draft.organizationName.trim() || orgName,
        logoUrl: sanitizeAssetUrl(draft.logoUrl),
        faviconUrl: sanitizeAssetUrl(draft.faviconUrl),
        primaryColor: sanitizeCssHex(draft.primaryColor, '#8BCB62'),
        secondaryColor: sanitizeCssHex(draft.secondaryColor, '#FFFAFA'),
        accentColor: sanitizeCssHex(draft.accentColor, '#526BD6'),
      });
      setDraft(saved);
      addToast({
        title: 'White-label branding saved',
        description: `Updated portal theme for ${saved.organizationName}.`,
        tone: 'success',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const defaults = await brandingService.resetBranding(tenantId, orgName);
      setDraft(defaults);
      addToast({
        title: 'Branding reset',
        description: `Restored defaults for ${defaults.organizationName}.`,
        tone: 'info',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            White-Label Branding
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Customize tenant logos, brand palette, portal typography, and login messaging with live preview.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <label className="text-xs font-medium text-[#737373]">Workspace:</label>
          <select
            aria-label="Select tenant workspace for branding"
            value={tenantId}
            onChange={(e) => setActiveTenantId(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs font-medium text-[#252525] focus:border-[#8BCB62] focus:outline-none"
          >
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.organization}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonLoader rows={2} type="cards" />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <form onSubmit={handleSave} className="xl:col-span-6">
            <Card className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-[#4A7D2A]" />
                  <h2 className="font-display text-base font-semibold text-[#252525]">
                    Theme &amp; Identity Settings
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#737373] tabular-nums">
                  Updated {formatTimestamp(draft.updatedAt, preferences?.timezone)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Organization Display Name
                </label>
                <input
                  type="text"
                  value={draft.organizationName}
                  onChange={(e) => setDraft({ ...draft, organizationName: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#252525]">Logo URL</label>
                  <input
                    type="text"
                    value={draft.logoUrl}
                    onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                    placeholder="https://cdn.bharatcloud.in/logo.svg"
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#252525]">Upload Logo</label>
                  <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs font-medium text-[#252525] hover:border-[#8BCB62]">
                    <Upload className="h-3.5 w-3.5 text-[#737373]" />
                    <span>Select Image</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#252525]">
                    Primary Accent Presets
                  </label>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FRUIT_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setDraft({ ...draft, primaryColor: preset.hex })}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
                        draft.primaryColor.toLowerCase() === preset.hex.toLowerCase()
                          ? 'border-[#252525] bg-[#FFFAFA] font-semibold'
                          : 'border-[#EAEAEA] bg-white'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  ['primaryColor', 'Primary Color'],
                  ['secondaryColor', 'Backdrop'],
                  ['accentColor', 'Highlight'],
                ].map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-[#252525]">{label}</label>
                    <div className="mt-1.5 flex items-center overflow-hidden rounded-lg border border-[#EAEAEA] bg-white">
                      <input
                        type="color"
                        aria-label={label}
                        value={sanitizeCssHex(draft[field], '#8BCB62')}
                        onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
                        className="h-9 w-10 cursor-pointer border-r border-[#EAEAEA] bg-transparent p-1"
                      />
                      <input
                        type="text"
                        value={draft[field]}
                        onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
                        className="w-full px-2.5 py-1.5 font-mono text-xs text-[#252525] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Portal Typography
                </label>
                <select
                  value={draft.fontFamily || 'Plus Jakarta Sans'}
                  onChange={(e) => setDraft({ ...draft, fontFamily: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                >
                  {TYPOGRAPHY_OPTIONS.map((font) => (
                    <option key={font} value={font}>
                      {font}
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
                  value={draft.loginHeadline}
                  onChange={(e) => setDraft({ ...draft, loginHeadline: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Login Portal Subtitle
                </label>
                <textarea
                  rows={2}
                  value={draft.loginSubtitle}
                  onChange={(e) => setDraft({ ...draft, loginSubtitle: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap justify-between gap-3 border-t border-[#EAEAEA] pt-4">
                <Button variant="secondary" disabled={saving} onClick={handleReset}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </Button>
                <Button type="submit" disabled={saving}>
                  <Save className="h-3.5 w-3.5" />
                  {saving ? 'Saving...' : 'Save Branding'}
                </Button>
              </div>
            </Card>
          </form>

          <div className="xl:col-span-6">
            <WhiteLabelLivePreview
              config={draft}
              subdomain={activeTenant?.subdomain || 'workspace.tenantos.app'}
            />
          </div>
        </div>
      )}
    </div>
  );
}
