import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Heart,
  Palette,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  ColorLabState,
  ColorTokenKey,
  CustomColorSlot,
  FullColorTokens,
  SavedColorPalette,
} from '../../types/creativeStudio';
import { COLOR_TOKEN_CATALOG } from '../../data/creativeStudioData';
import {
  auditPaletteAccessibility,
  createDefaultDarkColorTokens,
  createDefaultLightColorTokens,
  generateCohesivePaletteFromAccent,
  generateColorHarmonies,
  hexToHsl,
  hexToRgb,
  hslToHex,
  normalizeHex,
  rgbToHex,
} from '../../utils/colorIntelligence';

interface ColorLabPanelProps {
  lang: Language;
  colorLab: ColorLabState;
  isDark: boolean;
  publishingToSite?: boolean;
  onUpdateColorLab: (next: ColorLabState, note?: string) => void;
  onFavoritePalette?: (name: string, tokens: FullColorTokens) => void;
  onPublishToPublicSite?: (tokens: FullColorTokens, isDark: boolean) => Promise<void>;
}

export const ColorLabPanel: React.FC<ColorLabPanelProps> = ({
  lang,
  colorLab,
  isDark,
  publishingToSite = false,
  onUpdateColorLab,
  onFavoritePalette,
  onPublishToPublicSite,
}) => {
  const isAr = lang === 'ar';
  const [selectedKey, setSelectedKey] = useState<ColorTokenKey>('primary');
  const [groupFilter, setGroupFilter] = useState<'all' | 'brand' | 'surfaces' | 'typography' | 'states' | 'semantic'>('all');
  const [newPaletteName, setNewPaletteName] = useState('');
  const [importJson, setImportJson] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [suggestedPreview, setSuggestedPreview] = useState<{
    seed: string;
    tokens: FullColorTokens;
  } | null>(null);
  const [hexDraft, setHexDraft] = useState<string>(colorLab.tokens.primary);
  const [hexError, setHexError] = useState<string | null>(null);
  const [newCustomName, setNewCustomName] = useState('');
  const [newCustomHex, setNewCustomHex] = useState('#144D36');
  const [newCustomTarget, setNewCustomTarget] = useState<CustomColorSlot['target']>('accent');

  const activeHex = /^#[0-9a-fA-F]{6}$/.test(colorLab.tokens[selectedKey])
    ? colorLab.tokens[selectedKey]
    : normalizeHex(colorLab.tokens[selectedKey], '#144D36');
  React.useEffect(() => {
    setHexDraft(activeHex);
    setHexError(null);
  }, [activeHex, selectedKey]);

  const rgb = useMemo(() => hexToRgb(activeHex), [activeHex]);
  const hsl = useMemo(() => hexToHsl(activeHex), [activeHex]);
  const harmonies = useMemo(() => generateColorHarmonies(activeHex), [activeHex]);
  const contrastIssues = useMemo(
    () => auditPaletteAccessibility(colorLab.tokens),
    [colorLab.tokens]
  );

  const customColors = colorLab.customColors ?? [];

  const handleAddCustomColor = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCustomName.trim();
    if (!cleanName || !/^#?[0-9a-fA-F]{3,6}$/.test(newCustomHex.trim())) return;
    const entry: CustomColorSlot = {
      id: `cc-${Date.now().toString(36)}`,
      name: cleanName.slice(0, 36),
      hex: normalizeHex(newCustomHex),
      target: newCustomTarget,
    };
    onUpdateColorLab(
      { ...colorLab, customColors: [entry, ...customColors].slice(0, 24) },
      isAr ? `إضافة لون مخصص: ${cleanName}` : `Added custom color: ${cleanName}`
    );
    setNewCustomName('');
  };

  const handleApplyCustomColor = (slot: CustomColorSlot) => {
    const tokenMap: Record<CustomColorSlot['target'], ColorTokenKey> = {
      background: 'background',
      text: 'text',
      border: 'border',
      button: 'primary',
      accent: 'accent',
    };
    const key = tokenMap[slot.target];
    setTokenColor(key, slot.hex);
    setSelectedKey(key);
  };

  const setTokenColor = (key: ColorTokenKey, hexVal: string, trackHistory = true) => {
    const clean = normalizeHex(hexVal, colorLab.tokens[key]);
    const nextRecent = trackHistory
      ? [clean, ...colorLab.recentColors.filter((c) => c !== clean)].slice(0, 20)
      : colorLab.recentColors;
    onUpdateColorLab({
      ...colorLab,
      tokens: { ...colorLab.tokens, [key]: clean },
      recentColors: nextRecent,
    });
  };

  const toggleFavoriteColor = (hex: string) => {
    const clean = normalizeHex(hex);
    const exists = colorLab.favoriteColors.includes(clean);
    const nextFav = exists
      ? colorLab.favoriteColors.filter((c) => c !== clean)
      : [clean, ...colorLab.favoriteColors].slice(0, 32);
    onUpdateColorLab({ ...colorLab, favoriteColors: nextFav });
  };

  const addCustomSwatch = (hex: string) => {
    const clean = normalizeHex(hex);
    if (colorLab.customSwatches.includes(clean)) return;
    onUpdateColorLab({
      ...colorLab,
      customSwatches: [clean, ...colorLab.customSwatches].slice(0, 36),
    });
  };

  const handleGenerateCohesiveSuggestion = (darkTarget: boolean) => {
    const generated = generateCohesivePaletteFromAccent(activeHex, darkTarget);
    setSuggestedPreview({ seed: activeHex, tokens: generated });
  };

  const handleSavePalette = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPaletteName.trim();
    if (!clean) return;
    const entry: SavedColorPalette = {
      id: `pal-${Date.now().toString(36)}`,
      name: clean,
      isDark,
      tokens: { ...colorLab.tokens },
      createdAtMs: Date.now(),
    };
    onUpdateColorLab(
      { ...colorLab, savedPalettes: [entry, ...colorLab.savedPalettes].slice(0, 24) },
      isAr ? `حفظ لوحة ألوان: ${clean}` : `Saved color palette: ${clean}`
    );
    setNewPaletteName('');
  };

  const handleExportPaletteJson = async () => {
    const payload = JSON.stringify(colorLab.tokens, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // Fallback download
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'family-apps-palette.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleImportPaletteJson = () => {
    setImportError(null);
    try {
      const parsed = JSON.parse(importJson) as Partial<FullColorTokens>;
      if (!parsed || typeof parsed !== 'object' || !parsed.primary || !parsed.background) {
        setImportError(
          isAr
            ? 'ملف JSON لا يحتوي على مفاتيح ألوان صالحة (primary, background...)'
            : 'Invalid palette JSON: requires valid primary & background hex fields.'
        );
        return;
      }
      const nextTokens: FullColorTokens = { ...colorLab.tokens };
      for (const item of COLOR_TOKEN_CATALOG) {
        const candidate = parsed[item.key];
        if (typeof candidate === 'string' && /^#?[0-9a-fA-F]{3,6}$/.test(candidate.trim())) {
          nextTokens[item.key] = normalizeHex(candidate, nextTokens[item.key]);
        }
      }
      onUpdateColorLab(
        { ...colorLab, tokens: nextTokens },
        isAr ? 'استيراد لوحة ألوان JSON' : 'Imported JSON color palette'
      );
      setShowImportBox(false);
      setImportJson('');
    } catch {
      setImportError(isAr ? 'تنسيق JSON غير صالح.' : 'Invalid JSON syntax.');
    }
  };

  const visibleTokens = COLOR_TOKEN_CATALOG.filter(
    (t) => groupFilter === 'all' || t.group === groupFilter
  );

  const selectedMeta =
    COLOR_TOKEN_CATALOG.find((t) => t.key === selectedKey) ?? COLOR_TOKEN_CATALOG[0];

  return (
    <div data-testid="color-lab-panel" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-[var(--cmd-accent)]" />
            <h2 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'مختبر الألوان المتقدم والذكاء اللوني' : 'Advanced Color Lab & Intelligence'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? 'تحكم كامل بـ ٢٦ متغيراً لونياً مع محرر HEX/RGB/HSL وتوليد تناغمات وفحص تباين WCAG.'
              : 'Full 26-token control with HEX/RGB/HSL editors, harmony intelligence, contrast audits, and palette import/export.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() =>
              onUpdateColorLab(
                {
                  ...colorLab,
                  tokens: isDark ? createDefaultDarkColorTokens() : createDefaultLightColorTokens(),
                },
                isAr ? 'استعادة ألوان النظام الرسمية' : 'Restored baseline palette'
              )
            }
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>{isAr ? 'استعادة الأساسي' : 'Reset Palette'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleExportPaletteJson()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold cursor-pointer"
          >
            <Download size={13} />
            <span>{isAr ? 'نسخ / تصدير JSON' : 'Export JSON'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowImportBox((v) => !v)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold cursor-pointer"
          >
            <Upload size={13} />
            <span>{isAr ? 'استيراد JSON' : 'Import'}</span>
          </button>

          {onPublishToPublicSite && (
            <button
              type="button"
              disabled={publishingToSite}
              onClick={() => void onPublishToPublicSite(colorLab.tokens, isDark).catch(() => {})}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
            >
              <Send size={13} />
              <span>
                {publishingToSite
                  ? isAr
                    ? 'جارٍ النشر...'
                    : 'Publishing...'
                  : isAr
                  ? isDark
                    ? 'نشر للوضع الليلي بالموقع'
                    : 'نشر للوضع النهاري بالموقع'
                  : isDark
                  ? 'Publish to Site (Dark)'
                  : 'Publish to Site (Light)'}
              </span>
            </button>
          )}
        </div>
      </div>

      {showImportBox && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-4 space-y-3 text-xs">
          <span className="font-semibold block">
            {isAr ? 'ألصق كائن JSON للوحة الألوان:' : 'Paste Palette JSON Object:'}
          </span>
          <textarea
            dir="ltr"
            rows={4}
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            placeholder='{"primary":"#174D38","background":"#F7F3E9", ...}'
            className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5 font-mono"
          />
          {importError && <p className="text-red-500 font-medium">{importError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowImportBox(false)}
              className="rounded-lg border border-[var(--cmd-border)] px-3 py-1.5 font-semibold cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleImportPaletteJson}
              className="rounded-lg bg-[var(--cmd-primary)] px-4 py-1.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
            >
              {isAr ? 'تطبيق المستورد' : 'Apply Imported'}
            </button>
          </div>
        </div>
      )}

      {/* Main Split: 26 Token Grid + Active Precision Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Token Selector (Left 2 cols) */}
        <div className="xl:col-span-2 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cmd-border)] pb-3">
            <h3 className="font-semibold text-sm">
              {isAr ? 'عناصر الهوية اللونية (٢٦ متغيراً)' : 'Interface Color Tokens (26)'}
            </h3>
            <div className="flex flex-wrap gap-1 text-[11px]">
              {(
                [
                  { id: 'all', en: 'All', ar: 'الكل' },
                  { id: 'brand', en: 'Brand', ar: 'الهوية' },
                  { id: 'surfaces', en: 'Surfaces', ar: 'الأسطح' },
                  { id: 'typography', en: 'Text', ar: 'النصوص' },
                  { id: 'states', en: 'States', ar: 'التفاعل' },
                  { id: 'semantic', en: 'Semantic', ar: 'الحالات' },
                ] as const
              ).map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setGroupFilter(grp.id)}
                  className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                    groupFilter === grp.id
                      ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                      : 'bg-[var(--cmd-bg)] text-[var(--cmd-muted)]'
                  }`}
                >
                  {isAr ? grp.ar : grp.en}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
            {visibleTokens.map((tok) => {
              const hex = colorLab.tokens[tok.key];
              const active = selectedKey === tok.key;
              return (
                <button
                  key={tok.key}
                  type="button"
                  onClick={() => setSelectedKey(tok.key)}
                  className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-start cursor-pointer transition-all ${
                    active
                      ? 'border-[var(--cmd-primary)] bg-[var(--cmd-bg)] ring-1 ring-[var(--cmd-primary)]'
                      : 'border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 hover:border-[var(--cmd-accent)]'
                  }`}
                >
                  <span
                    className="h-7 w-7 rounded-md border border-black/15 shrink-0"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="min-w-0">
                    <strong className="block truncate text-[11px] font-semibold">
                      {isAr ? tok.labelAr : tok.labelEn}
                    </strong>
                    <span dir="ltr" className="block font-mono text-[10px] text-[var(--cmd-muted)]">
                      {hex}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Color Precision Editor (HEX / RGB / HSL) */}
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-[var(--cmd-border)] pb-3">
            <div>
              <span className="text-[11px] text-[var(--cmd-accent)] font-semibold block">
                {isAr ? 'العنصر المحدد' : 'Editing Token'}
              </span>
              <strong className="text-sm font-semibold">
                {isAr ? selectedMeta.labelAr : selectedMeta.labelEn}
              </strong>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleFavoriteColor(activeHex)}
                title={isAr ? 'إضافة للمفضلة' : 'Favorite color'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer ${
                  colorLab.favoriteColors.includes(activeHex)
                    ? 'border-[var(--cmd-accent)] text-[var(--cmd-accent)]'
                    : 'border-[var(--cmd-border)] text-[var(--cmd-muted)]'
                }`}
              >
                <Heart size={13} />
              </button>
              <button
                type="button"
                onClick={() => addCustomSwatch(activeHex)}
                title={isAr ? 'إضافة للعينة المخصصة' : 'Save custom swatch'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] text-[var(--cmd-text)] cursor-pointer"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>

          {/* Native Picker + HEX Input */}
          <div className="flex items-center gap-3">
            <input
              type="color"
              aria-label="Visual color picker"
              value={activeHex}
              onChange={(e) => setTokenColor(selectedKey, e.target.value)}
              className="h-12 w-16 rounded-lg border border-[var(--cmd-border)] cursor-pointer bg-transparent shrink-0"
            />
            <label className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[11px]">HEX</span>
                {hexError && (
                  <span className="text-[10px] font-medium text-red-500">{hexError}</span>
                )}
              </div>
              <input
                dir="ltr"
                type="text"
                value={hexDraft}
                maxLength={7}
                onChange={(e) => {
                  const val = e.target.value;
                  setHexDraft(val);
                  if (/^#?[0-9a-fA-F]{6}$/.test(val.trim())) {
                    setHexError(null);
                    setTokenColor(selectedKey, val.trim());
                  } else if (/^#?[0-9a-fA-F]{3}$/.test(val.trim())) {
                    setHexError(null);
                  } else {
                    setHexError(isAr ? 'أدخل رمز HEX صالح (#RRGGBB)' : 'Enter valid #RRGGBB');
                  }
                }}
                onBlur={() => {
                  if (/^#?[0-9a-fA-F]{3,6}$/.test(hexDraft.trim())) {
                    setTokenColor(selectedKey, hexDraft.trim());
                    setHexError(null);
                  } else {
                    setHexDraft(activeHex);
                    setHexError(null);
                  }
                }}
                className={`w-full min-h-[38px] rounded-lg border bg-[var(--cmd-bg)] px-2.5 font-mono uppercase ${
                  hexError ? 'border-red-500' : 'border-[var(--cmd-border)]'
                }`}
              />
            </label>
          </div>

          {/* RGB Editors */}
          <div className="space-y-1.5">
            <span className="font-semibold text-[11px] block">RGB</span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { ch: 'r' as const, val: rgb.r },
                  { ch: 'g' as const, val: rgb.g },
                  { ch: 'b' as const, val: rgb.b },
                ] as const
              ).map(({ ch, val }) => (
                <label key={ch} className="space-y-1">
                  <span className="uppercase font-mono text-[10px] text-[var(--cmd-muted)]">{ch}</span>
                  <input
                    dir="ltr"
                    type="number"
                    min={0}
                    max={255}
                    value={val}
                    onChange={(e) => {
                      const nextNum = Math.max(0, Math.min(255, Number(e.target.value) || 0));
                      const nextRgb = { ...rgb, [ch]: nextNum };
                      setTokenColor(selectedKey, rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b));
                    }}
                    className="w-full min-h-[34px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-mono tabular-nums"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* HSL Sliders */}
          <div className="space-y-2">
            <span className="font-semibold text-[11px] block">HSL</span>
            {[
              { key: 'h' as const, label: 'H', max: 360, val: hsl.h, unit: '°' },
              { key: 's' as const, label: 'S', max: 100, val: hsl.s, unit: '%' },
              { key: 'l' as const, label: 'L', max: 100, val: hsl.l, unit: '%' },
            ].map((item) => (
              <label key={item.key} className="block space-y-1">
                <div className="flex justify-between font-mono text-[10px]">
                  <span>{item.label}</span>
                  <span className="tabular-nums">
                    {item.val}
                    {item.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={item.max}
                  value={item.val}
                  onChange={(e) => {
                    const next = { ...hsl, [item.key]: Number(e.target.value) };
                    setTokenColor(selectedKey, hslToHex(next.h, next.s, next.l));
                  }}
                  className="w-full accent-[var(--cmd-primary)] cursor-pointer"
                />
              </label>
            ))}
          </div>

          {/* Harmonies & Smart Palette Suggestion Trigger */}
          <div className="border-t border-[var(--cmd-border)] pt-3 space-y-2.5">
            <span className="font-semibold text-[11px] flex items-center gap-1.5">
              <Palette size={12} className="text-[var(--cmd-accent)]" />
              <span>{isAr ? 'الذكاء اللوني والتناغمات' : 'Color Harmonies & Smart Builder'}</span>
            </span>
            <div className="space-y-1.5 text-[11px]">
              {[
                { label: isAr ? 'متكامل' : 'Complementary', list: harmonies.complementary },
                { label: isAr ? 'متجاور' : 'Analogous', list: harmonies.analogous },
                { label: isAr ? 'ثلاثي' : 'Triadic', list: harmonies.triadic },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <span className="text-[var(--cmd-muted)]">{row.label}</span>
                  <div className="flex items-center gap-1">
                    {row.list.map((c, idx) => (
                      <button
                        key={`${row.label}-${idx}`}
                        type="button"
                        onClick={() => setTokenColor(selectedKey, c)}
                        title={c}
                        className="h-5 w-5 rounded border border-black/15 cursor-pointer"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleGenerateCohesiveSuggestion(false)}
                className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
              >
                {isAr ? 'توليد نهاري متناسق' : 'Suggest Day Suite'}
              </button>
              <button
                type="button"
                onClick={() => handleGenerateCohesiveSuggestion(true)}
                className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
              >
                {isAr ? 'توليد ليلي متناسق' : 'Suggest Night Suite'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cohesive Suggestion Preview Banner (Accept or Reject — never silent overwrite) */}
      {suggestedPreview && (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong className="text-sm font-semibold block">
                {isAr ? 'معاينة اللوحة المقترحة المشتقة من' : 'Cohesive Palette Suggestion from'}{' '}
                <span dir="ltr" className="font-mono">
                  {suggestedPreview.seed}
                </span>
              </strong>
              <span className="text-[var(--cmd-muted)]">
                {isAr
                  ? 'اختر قبول لتطبيق الـ ٢٦ لوناً أو رفض للإبقاء على إعداداتك الحالية.'
                  : 'Accept to apply all 26 balanced tokens or Reject to keep your current palette untouched.'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSuggestedPreview(null)}
                className="rounded-lg border border-[var(--cmd-border)] px-3 py-1.5 font-semibold cursor-pointer"
              >
                {isAr ? 'رفض' : 'Reject'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateColorLab(
                    { ...colorLab, tokens: suggestedPreview.tokens },
                    isAr ? 'قبول لوحة الذكاء اللوني المقترحة' : 'Accepted intelligent palette suggestion'
                  );
                  setSuggestedPreview(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-4 py-1.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
              >
                <Check size={13} />
                <span>{isAr ? 'قبول وتطبيق' : 'Accept Palette'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                'background',
                'surface',
                'card',
                'primary',
                'secondary',
                'accent',
                'text',
                'border',
              ] as ColorTokenKey[]
            ).map((k) => (
              <div key={k} className="flex items-center gap-1.5 rounded border border-[var(--cmd-border)] px-2 py-1">
                <span
                  className="h-4 w-4 rounded border border-black/15"
                  style={{ backgroundColor: suggestedPreview.tokens[k] }}
                />
                <span className="font-mono text-[10px]">{k}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contrast Audit + Swatch Libraries & Saved Palettes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
        {/* WCAG Accessibility Audit */}
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
          <h3 className="font-semibold text-sm flex items-center gap-2 border-b border-[var(--cmd-border)] pb-2.5">
            <ShieldCheck size={15} className="text-[var(--cmd-primary)]" />
            <span>{isAr ? 'فحص التباين وسهولة القراءة (WCAG)' : 'Contrast & Accessibility Checker'}</span>
          </h3>

          <div className="space-y-2">
            {contrastIssues.map((issue) => (
              <div
                key={issue.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/50 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  {issue.passed ? (
                    <Check size={14} className="text-emerald-500 shrink-0" />
                  ) : (
                    <AlertTriangle size={14} className="text-amber-500 shrink-0" />
                  )}
                  <div>
                    <strong className="block">{isAr ? issue.pairLabelAr : issue.pairLabelEn}</strong>
                    <span className="font-mono text-[11px] text-[var(--cmd-muted)] tabular-nums">
                      {issue.ratio}:1 (min {issue.requiredRatio}:1)
                    </span>
                  </div>
                </div>

                {!issue.passed && (
                  <button
                    type="button"
                    onClick={() => setTokenColor(issue.targetToken, issue.suggestedFgHex)}
                    className="rounded border border-[var(--cmd-accent)] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                  >
                    {isAr ? 'تصحيح التباين' : 'Fix Contrast'}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Recent, Favorite & Custom Swatches */}
          <div className="space-y-2 pt-2 border-t border-[var(--cmd-border)]">
            <span className="font-semibold block">{isAr ? 'السجل والمفضلة والعينات' : 'Recent, Favorites & Custom Swatches'}</span>
            <div className="flex flex-wrap gap-1.5">
              {[...new Set([...colorLab.favoriteColors, ...colorLab.customSwatches, ...colorLab.recentColors])].slice(0, 24).map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setTokenColor(selectedKey, hex, false)}
                  title={hex}
                  className="h-6 w-6 rounded-md border border-black/20 cursor-pointer"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Saved Palettes Manager */}
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
          <h3 className="font-semibold text-sm border-b border-[var(--cmd-border)] pb-2.5">
            {isAr ? 'لوحات الألوان المحفوظة' : 'Saved Color Palettes'}
          </h3>

          <form onSubmit={handleSavePalette} className="flex gap-2">
            <input
              type="text"
              value={newPaletteName}
              onChange={(e) => setNewPaletteName(e.target.value)}
              maxLength={40}
              placeholder={isAr ? 'اسم اللوحة الجديدة...' : 'New palette name...'}
              className="flex-1 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
            />
            <button
              type="submit"
              disabled={!newPaletteName.trim()}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-50 cursor-pointer"
            >
              <Plus size={13} />
              <span>{isAr ? 'حفظ' : 'Save'}</span>
            </button>
          </form>

          <div className="space-y-2 max-h-[260px] overflow-y-auto">
            {colorLab.savedPalettes.map((pal) => (
              <div
                key={pal.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 px-3 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex -space-x-1 shrink-0">
                    {[pal.tokens.background, pal.tokens.primary, pal.tokens.accent].map((c, i) => (
                      <span
                        key={i}
                        className="h-4 w-4 rounded-full border border-black/20"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <strong className="truncate">{pal.name}</strong>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateColorLab(
                        { ...colorLab, tokens: { ...pal.tokens } },
                        isAr ? `تطبيق لوحة الألوان: ${pal.name}` : `Applied palette: ${pal.name}`
                      )
                    }
                    className="rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-1 text-[11px] font-semibold cursor-pointer"
                  >
                    {isAr ? 'تطبيق' : 'Apply'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateColorLab({
                        ...colorLab,
                        savedPalettes: [
                          {
                            ...pal,
                            id: `pal-${Date.now().toString(36)}`,
                            name: `${pal.name} (Copy)`,
                            isBuiltIn: false,
                            createdAtMs: Date.now(),
                          },
                          ...colorLab.savedPalettes,
                        ].slice(0, 24),
                      })
                    }
                    title={isAr ? 'تكرار' : 'Duplicate'}
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] cursor-pointer"
                  >
                    <Copy size={11} />
                  </button>
                  {onFavoritePalette && (
                    <button
                      type="button"
                      onClick={() => onFavoritePalette(pal.name, pal.tokens)}
                      title={isAr ? 'تثبيت في المفضلة' : 'Add to favorites'}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] text-[var(--cmd-accent)] cursor-pointer"
                    >
                      <Heart size={11} />
                    </button>
                  )}
                  {!pal.isBuiltIn && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateColorLab({
                          ...colorLab,
                          savedPalettes: colorLab.savedPalettes.filter((p) => p.id !== pal.id),
                        })
                      }
                      aria-label="Delete palette"
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* User-Defined Custom Named Colors CRUD */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cmd-border)] pb-3">
          <div>
            <h3 className="font-semibold text-sm">
              {isAr ? 'الألوان المخصصة المسماة (إضافة / تطبيق / حذف)' : 'Custom Named Colors'}
            </h3>
            <p className="text-[11px] text-[var(--cmd-muted)]">
              {isAr
                ? 'أضف ألوانك الخاصة وطبّقها مباشرة على الخلفيات أو النصوص أو الحدود أو الأزرار.'
                : 'Define reusable custom colors and apply them directly to backgrounds, text, borders, buttons, or accents.'}
            </p>
          </div>
          <span className="tabular-nums text-[11px] text-[var(--cmd-muted)]">
            {customColors.length}/24
          </span>
        </div>

        <form onSubmit={handleAddCustomColor} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <label className="sm:col-span-4 space-y-1">
            <span className="font-semibold">{isAr ? 'اسم اللون' : 'Color Name'}</span>
            <input
              type="text"
              value={newCustomName}
              maxLength={36}
              onChange={(e) => setNewCustomName(e.target.value)}
              placeholder={isAr ? 'مثال: ذهبي البطاقات' : 'e.g. Card Gold'}
              className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
            />
          </label>
          <label className="sm:col-span-3 space-y-1">
            <span className="font-semibold">{isAr ? 'القيمة (HEX)' : 'Color Value'}</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={normalizeHex(newCustomHex, '#144D36')}
                onChange={(e) => setNewCustomHex(e.target.value)}
                className="h-9 w-11 rounded border border-[var(--cmd-border)] bg-transparent cursor-pointer shrink-0"
              />
              <input
                dir="ltr"
                type="text"
                value={newCustomHex}
                maxLength={7}
                onChange={(e) => setNewCustomHex(e.target.value)}
                className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-mono uppercase"
              />
            </div>
          </label>
          <label className="sm:col-span-3 space-y-1">
            <span className="font-semibold">{isAr ? 'العنصر المستهدف' : 'Target Element'}</span>
            <select
              value={newCustomTarget}
              onChange={(e) => setNewCustomTarget(e.target.value as CustomColorSlot['target'])}
              className="w-full min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
            >
              <option value="background">{isAr ? 'الخلفية' : 'Background'}</option>
              <option value="text">{isAr ? 'النص' : 'Text'}</option>
              <option value="border">{isAr ? 'الحدود' : 'Border'}</option>
              <option value="button">{isAr ? 'الأزرار / الأساسي' : 'Buttons / Primary'}</option>
              <option value="accent">{isAr ? 'لون التمييز' : 'Accent'}</option>
            </select>
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={!newCustomName.trim()}
              className="w-full inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-3 font-semibold text-[var(--cmd-on-primary)] disabled:opacity-45 cursor-pointer"
            >
              <Plus size={13} />
              <span>{isAr ? 'إضافة' : 'Add'}</span>
            </button>
          </div>
        </form>

        {customColors.length === 0 ? (
          <p className="text-[11px] text-[var(--cmd-muted)]">
            {isAr
              ? 'لا توجد ألوان مخصصة مضافة بعد.'
              : 'No custom colors added yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {customColors.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/60 p-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-7 w-7 rounded-md border border-black/15 shrink-0"
                    style={{ backgroundColor: normalizeHex(slot.hex) }}
                  />
                  <div className="min-w-0">
                    <strong className="block truncate">{slot.name}</strong>
                    <span dir="ltr" className="block font-mono text-[10px] text-[var(--cmd-muted)]">
                      {normalizeHex(slot.hex)} · {slot.target}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleApplyCustomColor(slot)}
                    className="rounded border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--cmd-primary)] cursor-pointer"
                  >
                    {isAr ? 'تطبيق' : 'Apply'}
                  </button>
                  <button
                    type="button"
                    aria-label={isAr ? `حذف ${slot.name}` : `Delete ${slot.name}`}
                    onClick={() =>
                      onUpdateColorLab({
                        ...colorLab,
                        customColors: customColors.filter((c) => c.id !== slot.id),
                      })
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
