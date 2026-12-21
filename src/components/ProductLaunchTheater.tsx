import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Pause,
  Play,
  Scale,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ApplicationItem, DownloadButtonSettings, Language } from '../types/ecosystem';
import { DEFAULT_DOWNLOAD_BUTTON_SETTINGS } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import { getAppTimelineMilestones, getTheaterProfile } from '../data/universeData';
import { getCopy } from '../data/translations';
import { isSafeExternalUrl } from '../utils/validation';
import { AppIcon } from './AppIcon';
import { AppArtwork } from './AppArtwork';
import { AppMediaGallery } from './AppMediaGallery';
import { ProductMotionPreview } from './ProductMotionPreview';
import { StyledDownloadButton } from './StyledDownloadButton';

interface ProductLaunchTheaterProps {
  app: ApplicationItem;
  allApplications: ApplicationItem[];
  lang: Language;
  sanctuaryMode: boolean;
  motionConfig: MotionConfig;
  reducedMotion: boolean;
  downloadSettings?: DownloadButtonSettings;
  mode?: 'theater' | 'exhibition';
  onChangeMode?: (nextMode: 'theater' | 'exhibition') => void;
  onSelectApp: (app: ApplicationItem) => void;
  onExit: () => void;
  onOpenFullPage: (app: ApplicationItem) => void;
  onOpenComparison: () => void;
  onNavigateToDownload?: (app: ApplicationItem) => void;
}

export const ProductLaunchTheater: React.FC<ProductLaunchTheaterProps> = ({
  app,
  allApplications,
  lang,
  sanctuaryMode,
  motionConfig,
  reducedMotion,
  downloadSettings = DEFAULT_DOWNLOAD_BUTTON_SETTINGS,
  mode = 'theater',
  onChangeMode,
  onSelectApp,
  onExit,
  onOpenFullPage,
  onOpenComparison,
  onNavigateToDownload,
}) => {
  const t = getCopy(lang);
  const isRtl = lang === 'ar';

  const profile = useMemo(() => getTheaterProfile(app), [app]);
  const milestones = useMemo(() => getAppTimelineMilestones(app), [app]);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [showUnlinkedNotice, setShowUnlinkedNotice] = useState(false);

  // Strictly OFF by default ambient synthesizer state
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0.05);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);

  const stopAmbientAudio = useCallback(() => {
    for (const osc of oscillatorsRef.current) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillator
      }
    }
    oscillatorsRef.current = [];
    if (audioCtxRef.current) {
      try {
        void audioCtxRef.current.close();
      } catch {
        // Ignore close error
      }
      audioCtxRef.current = null;
    }
    gainNodeRef.current = null;
  }, []);

  const startAmbientAudio = useCallback(
    (frequencies: [number, number, number], targetVol: number) => {
      stopAmbientAudio();
      if (typeof window === 'undefined') return;
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;

      try {
        const ctx = new AudioCtor();
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(targetVol, ctx.currentTime + 0.6);
        masterGain.connect(ctx.destination);

        const createdOscs: OscillatorNode[] = [];
        frequencies.forEach((hz, idx) => {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(hz, ctx.currentTime);
          oscGain.gain.setValueAtTime(idx === 0 ? 0.5 : 0.25, ctx.currentTime);
          osc.connect(oscGain);
          oscGain.connect(masterGain);
          osc.start();
          createdOscs.push(osc);
        });

        audioCtxRef.current = ctx;
        gainNodeRef.current = masterGain;
        oscillatorsRef.current = createdOscs;
      } catch {
        setAudioEnabled(false);
      }
    },
    [stopAmbientAudio]
  );

  useEffect(() => {
    if (audioEnabled) {
      startAmbientAudio(profile.ambientChordHz, audioVolume);
    } else {
      stopAmbientAudio();
    }
    return () => {
      stopAmbientAudio();
    };
  }, [audioEnabled, profile.ambientChordHz, startAmbientAudio, stopAmbientAudio, audioVolume]);

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current && audioEnabled) {
      gainNodeRef.current.gain.setTargetAtTime(audioVolume, audioCtxRef.current.currentTime, 0.12);
    }
  }, [audioVolume, audioEnabled]);

  useEffect(() => {
    setSceneIdx(0);
    setShowUnlinkedNotice(false);
  }, [app.id]);

  // Auto-advance scenes only when explicitly toggled by user
  useEffect(() => {
    if (!autoAdvance || reducedMotion) return;
    const id = window.setInterval(() => {
      setSceneIdx((prev) => {
        if (prev >= profile.scenes.length - 1) {
          setAutoAdvance(false);
          return prev;
        }
        return prev + 1;
      });
    }, 5000);
    return () => window.clearInterval(id);
  }, [autoAdvance, reducedMotion, profile.scenes.length]);

  const currentIdx = allApplications.findIndex((a) => a.id === app.id);
  const prevApp =
    allApplications.length > 1
      ? allApplications[(currentIdx - 1 + allApplications.length) % allApplications.length]
      : null;
  const nextApp =
    allApplications.length > 1
      ? allApplications[(currentIdx + 1) % allApplications.length]
      : null;

  // Keyboard shortcuts inside Theater / Exhibition
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoAdvance(false);
        setSceneIdx((prev) =>
          isRtl ? Math.max(0, prev - 1) : Math.min(profile.scenes.length - 1, prev + 1)
        );
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoAdvance(false);
        setSceneIdx((prev) =>
          isRtl ? Math.min(profile.scenes.length - 1, prev + 1) : Math.max(0, prev - 1)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isRtl, onExit, profile.scenes.length]);

  const currentScene = profile.scenes[sceneIdx] ?? profile.scenes[0];
  const brandPrimary = app.brandSignature?.primaryHex ?? '#174D38';
  const brandAccent = app.brandSignature?.accentHex ?? '#C6A96A';
  const hasOfficialPackage = isSafeExternalUrl(app.downloadUrl);

  const implementedList = app.implementedCapabilities?.[lang] ?? app.features[lang];
  const plannedList = app.plannedCapabilities?.[lang] ?? [];

  const handleInstallAction = () => {
    if (hasOfficialPackage && onNavigateToDownload) {
      onNavigateToDownload(app);
      return;
    }
    setShowUnlinkedNotice((p) => !p);
  };

  // Distinct per-flavor animation choreography
  const sceneMotionVariant = useMemo(() => {
    if (reducedMotion) {
      return { initial: false as const, animate: { opacity: 1 }, exit: undefined };
    }
    switch (profile.flavor) {
      case 'playful':
        return {
          initial: { opacity: 0, scale: 0.96, y: 12 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.98, y: -10 },
        };
      case 'technical':
      case 'practical':
        return {
          initial: { opacity: 0, x: isRtl ? -18 : 18 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: isRtl ? 18 : -18 },
        };
      case 'serene':
      case 'encouraging':
      case 'private':
      case 'editorial':
      case 'educational':
      default:
        return {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -10 },
        };
    }
  }, [profile.flavor, reducedMotion, isRtl]);

  return (
    <section
      data-testid={`product-launch-theater-${app.slug}`}
      className={`min-h-[calc(100vh-4rem)] text-[var(--fa-text)] transition-colors duration-300 ${
        mode === 'exhibition' ? 'bg-[#0C1D16] text-[#F7F3E9]' : 'bg-[var(--fa-bg)]'
      }`}
    >
      {/* Top Theater / Exhibition Control Header */}
      <div
        className={`border-b ${
          mode === 'exhibition'
            ? 'border-white/15 bg-[#091510]/90 text-[#F7F3E9]'
            : 'border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/80'
        }`}
      >
        <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="theater-exit-btn"
              onClick={onExit}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold cursor-pointer transition-colors ${
                mode === 'exhibition'
                  ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                  : 'border-[var(--fa-border-strong)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
              }`}
            >
              <X size={14} />
              <span>
                {mode === 'exhibition' ? t.theater.exitExhibitionBtn : t.theater.exitBtn}
              </span>
            </button>

            <div className="hidden sm:block text-xs">
              <span className="font-semibold text-[#C6A96A]">
                {mode === 'exhibition' ? t.theater.exhibitionTitle : t.theater.kicker}
              </span>
              <span className="mx-2 opacity-40">·</span>
              <span className="opacity-80">{profile.motionMood[lang]}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Optional Web Audio Control — Strictly OFF by default */}
            <div
              className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs ${
                mode === 'exhibition'
                  ? 'border-white/20 bg-white/5 text-white'
                  : 'border-[var(--fa-border)] bg-[var(--fa-surface)]'
              }`}
            >
              <button
                type="button"
                data-testid="theater-audio-toggle"
                onClick={() => setAudioEnabled((prev) => !prev)}
                aria-pressed={audioEnabled}
                title={t.theater.audioNote}
                className="inline-flex items-center gap-1.5 font-semibold cursor-pointer"
              >
                {audioEnabled ? (
                  <Volume2 size={14} className="text-[#C6A96A]" />
                ) : (
                  <VolumeX size={14} className="opacity-65" />
                )}
                <span className="hidden md:inline">
                  {audioEnabled ? t.theater.audioOn : t.theater.audioOff}
                </span>
              </button>
              {audioEnabled && (
                <input
                  type="range"
                  aria-label={t.theater.audioVolume}
                  min={0.01}
                  max={0.12}
                  step={0.01}
                  value={audioVolume}
                  onChange={(e) => setAudioVolume(Number(e.target.value))}
                  className="w-16 accent-[#C6A96A] cursor-pointer"
                />
              )}
            </div>

            {onChangeMode && (
              <button
                type="button"
                data-testid="theater-exhibition-toggle"
                onClick={() => onChangeMode(mode === 'exhibition' ? 'theater' : 'exhibition')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                  mode === 'exhibition'
                    ? 'border-[#C6A96A] bg-[#C6A96A]/20 text-[#F5D076]'
                    : 'border-[var(--fa-border-strong)] bg-[var(--fa-surface)] hover:border-[var(--fa-accent)]'
                }`}
              >
                <Tv size={14} />
                <span>{t.theater.enterExhibitionBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAutoAdvance((p) => !p)}
              disabled={reducedMotion}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                mode === 'exhibition'
                  ? 'border-white/20 bg-white/10 text-white'
                  : 'border-[var(--fa-border)] bg-[var(--fa-surface)]'
              }`}
            >
              {autoAdvance ? <Pause size={13} /> : <Play size={13} />}
              <span>{autoAdvance ? t.theater.pausePlay : t.theater.autoPlay}</span>
            </button>
          </div>
        </div>

        {/* Exhibition Gallery Product Strip */}
        {mode === 'exhibition' && (
          <div className="mx-auto max-w-[1260px] px-4 pb-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {allApplications.map((item) => {
                const active = item.id === app.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectApp(item)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C6A96A] bg-[#174D38] text-white'
                        : 'border-white/15 bg-white/5 text-white/75 hover:border-white/40'
                    }`}
                  >
                    <AppIcon app={item} size={22} />
                    <span>{item.name[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main 7-Scene Cinematic Stage */}
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 space-y-8">
        {/* Top 7-Scene Timeline Stepper */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {profile.scenes.map((sc, idx) => {
            const active = idx === sceneIdx;
            const visited = idx < sceneIdx;
            return (
              <button
                key={sc.key}
                type="button"
                data-testid={`theater-scene-btn-${sc.index}`}
                onClick={() => {
                  setAutoAdvance(false);
                  setSceneIdx(idx);
                }}
                className={`group rounded-xl border p-2 text-start transition-all cursor-pointer ${
                  active
                    ? mode === 'exhibition'
                      ? 'border-[#C6A96A] bg-[#174D38] text-white'
                      : 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                    : visited
                    ? mode === 'exhibition'
                      ? 'border-white/25 bg-white/10 text-white/90'
                      : 'border-[var(--fa-border-strong)] bg-[var(--fa-surface)] text-[var(--fa-text)]'
                    : mode === 'exhibition'
                    ? 'border-white/10 bg-white/5 text-white/55 hover:border-white/30'
                    : 'border-[var(--fa-border)] bg-[var(--fa-surface)]/70 text-[var(--fa-muted)] hover:border-[var(--fa-accent)]'
                }`}
              >
                <span className="block tabular-nums text-[10px] font-bold">0{sc.index}</span>
                <span className="hidden md:block truncate text-[11px] font-medium mt-0.5">
                  {sc.kicker[lang].split('·')[1]?.trim() || sc.kicker[lang]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Cinematic Scene Card */}
        <div
          style={{
            borderRadius: 'var(--fa-radius)',
            borderColor: mode === 'exhibition' ? 'rgba(198,169,106,0.4)' : undefined,
          }}
          className={`relative overflow-hidden border p-6 sm:p-10 min-h-[460px] flex flex-col justify-between ${
            mode === 'exhibition'
              ? 'bg-[#122B22] text-[#F7F3E9]'
              : 'border-[var(--fa-border-strong)] bg-[var(--fa-surface)]'
          }`}
        >
          {/* Ambient Brand Accent Ribbon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
            style={{
              background: `linear-gradient(90deg, ${brandPrimary}, ${brandAccent})`,
            }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${app.id}-${currentScene.key}`}
              initial={sceneMotionVariant.initial}
              animate={sceneMotionVariant.animate}
              exit={sceneMotionVariant.exit}
              transition={{
                duration: 0.34 / Math.max(0.4, motionConfig.speed),
                ease: [0.16, 1, 0.3, 1],
              }}
              className="space-y-6 my-auto"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className="font-semibold tracking-wider uppercase"
                  style={{ color: brandAccent }}
                >
                  {currentScene.kicker[lang]}
                </span>
                <span className="tabular-nums opacity-70">
                  {t.theater.sceneProgress(sceneIdx + 1, profile.scenes.length)}
                </span>
              </div>

              {/* SCENE 1: IDENTITY */}
              {currentScene.key === 'identity' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex items-center gap-4">
                      <AppIcon app={app} size={72} />
                      <div>
                        <span className="text-xs font-semibold opacity-75">
                          {t.catalog.categoryLabels[app.category]} · {profile.pacingLabel[lang]}
                        </span>
                        <h1
                          className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-1"
                          style={{ textWrap: 'balance' }}
                        >
                          {app.name[lang]}
                        </h1>
                      </div>
                    </div>
                    <p className="text-xl sm:text-2xl font-medium leading-relaxed opacity-90">
                      {app.tagline[lang]}
                    </p>
                  </div>
                  <div className="lg:col-span-5">
                    <AppArtwork
                      app={app}
                      lang={lang}
                      sanctuaryMode={sanctuaryMode || mode === 'exhibition'}
                      showIconBadge
                      className="aspect-[4/3] w-full rounded-2xl border border-[var(--fa-border)]"
                    />
                  </div>
                </div>
              )}

              {/* SCENE 2: PURPOSE & AUDIENCE */}
              {currentScene.key === 'purpose' && (
                <div className="max-w-3xl space-y-5">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                    {currentScene.headline[lang]}
                  </h2>
                  <p className="text-base sm:text-lg leading-relaxed opacity-85">
                    {currentScene.body[lang]}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                    <div className="rounded-xl border border-current/15 bg-black/5 dark:bg-white/5 p-4 space-y-1">
                      <span className="text-xs font-semibold text-[#C6A96A]">
                        {t.compare.fields.audience}
                      </span>
                      <p className="text-sm font-medium">
                        {app.intendedAudience?.[lang] || t.catalog.categoryLabels[app.category]}
                      </p>
                    </div>
                    <div className="rounded-xl border border-current/15 bg-black/5 dark:bg-white/5 p-4 space-y-1">
                      <span className="text-xs font-semibold text-[#C6A96A]">
                        {t.compare.fields.platforms}
                      </span>
                      <p className="text-sm font-medium">
                        {app.platforms.map((p) => t.catalog.platformLabels[p]).join(' · ')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SCENE 3: VISUAL EXPERIENCE */}
              {currentScene.key === 'experience' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-7">
                      <AppArtwork
                        app={app}
                        lang={lang}
                        sanctuaryMode={sanctuaryMode || mode === 'exhibition'}
                        showIconBadge
                        className="aspect-[16/10] w-full rounded-2xl border border-[var(--fa-border-strong)]"
                      />
                    </div>
                    <div className="lg:col-span-5 space-y-4">
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                        {currentScene.headline[lang]}
                      </h2>
                      <p className="text-sm sm:text-base leading-relaxed opacity-85">
                        {currentScene.body[lang]}
                      </p>
                      {app.imageAlt?.[lang] && (
                        <p className="rounded-xl border border-current/15 p-3 text-xs opacity-75">
                          {app.imageAlt[lang]}
                        </p>
                      )}
                    </div>
                  </div>
                  {((app.mediaImages && app.mediaImages.length > 0) ||
                    (app.mediaVideos && app.mediaVideos.length > 0)) && (
                    <AppMediaGallery
                      lang={lang}
                      compact
                      images={app.mediaImages}
                      videos={app.mediaVideos}
                    />
                  )}
                </div>
              )}

              {/* SCENE 4: VERIFIED CAPABILITIES */}
              {currentScene.key === 'features' && (
                <div className="space-y-6">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                    {currentScene.headline[lang]}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {app.features[lang].map((feat, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-current/15 bg-black/5 dark:bg-white/5 p-5 space-y-2"
                      >
                        <span className="tabular-nums font-display text-xl font-bold text-[#C6A96A]">
                          0{idx + 1}
                        </span>
                        <p className="text-sm leading-relaxed">{feat}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="rounded-xl border border-current/15 p-4 space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                        <CheckCircle2 size={14} />
                        {lang === 'ar' ? 'النطاق المحدد حالياً' : 'Defined Scope'}
                      </span>
                      <ul className="space-y-1 text-xs opacity-85">
                        {implementedList.map((item, i) => (
                          <li key={i}>· {item}</li>
                        ))}
                      </ul>
                    </div>
                    {plannedList.length > 0 && (
                      <div className="rounded-xl border border-current/15 p-4 space-y-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6A96A]">
                          <Layers size={14} />
                          {lang === 'ar' ? 'المخطط مستقبلاً' : 'Planned Scope'}
                        </span>
                        <ul className="space-y-1 text-xs opacity-80">
                          {plannedList.map((item, i) => (
                            <li key={i}>· {item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SCENE 5: INTERACTIVE DEMONSTRATION */}
              {currentScene.key === 'demo' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl font-semibold">
                      {currentScene.headline[lang]}
                    </h2>
                    <p className="text-xs sm:text-sm opacity-75 mt-1">
                      {currentScene.body[lang]}
                    </p>
                  </div>
                  <ProductMotionPreview
                    app={app}
                    lang={lang}
                    reducedMotion={reducedMotion}
                  />
                </div>
              )}

              {/* SCENE 6: REAL AVAILABILITY & TIMELINE */}
              {currentScene.key === 'availability' && (
                <div className="space-y-6">
                  <div className="space-y-2 max-w-2xl">
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                      {currentScene.headline[lang]}
                    </h2>
                    <p className="text-sm sm:text-base leading-relaxed opacity-85">
                      {currentScene.body[lang]}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {milestones.map((ms) => (
                      <div
                        key={ms.id}
                        className="rounded-xl border border-current/15 bg-black/5 dark:bg-white/5 p-4 space-y-1.5"
                      >
                        <span className="block text-[11px] font-semibold text-[#C6A96A]">
                          {ms.dateLabel[lang]}
                        </span>
                        <h3 className="font-display text-sm font-semibold">{ms.title[lang]}</h3>
                        <p className="text-xs leading-relaxed opacity-80">{ms.summary[lang]}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SCENE 7: NEXT ACTION */}
              {currentScene.key === 'action' && (
                <div className="space-y-6 max-w-3xl">
                  <div className="flex items-center gap-4">
                    <AppIcon app={app} size={56} />
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                        {currentScene.headline[lang]}
                      </h2>
                      <p className="text-sm opacity-80 mt-1">{currentScene.body[lang]}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenFullPage(app)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-5 py-2.5 text-xs font-bold text-[var(--fa-on-primary)] cursor-pointer"
                    >
                      <ExternalLink size={15} />
                      <span>{t.universe.inspector.fullPageBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onOpenComparison}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-current/25 px-5 py-2.5 text-xs font-semibold cursor-pointer"
                    >
                      <Scale size={15} />
                      <span>{t.universe.compareBtn}</span>
                    </button>

                    <StyledDownloadButton
                      lang={lang}
                      settings={downloadSettings}
                      sizeOverride="compact"
                      unlinked={!hasOfficialPackage}
                      label={
                        app.installLabel?.[lang] ||
                        (lang === 'ar' ? `تثبيت ${app.name.ar}` : `Install ${app.name.en}`)
                      }
                      testId={`theater-install-${app.slug}`}
                      onClick={handleInstallAction}
                    />
                  </div>

                  {showUnlinkedNotice && !hasOfficialPackage && (
                    <div className="rounded-xl border border-[#C6A96A]/45 bg-black/10 dark:bg-white/5 p-3.5 text-xs">
                      <strong className="text-[#C6A96A]">{t.catalog.installComingSoon}:</strong>{' '}
                      <span className="opacity-85">{t.catalog.installUnlinkedNote}</span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Navigation Footer inside Stage */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-current/15 pt-5 mt-8">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={sceneIdx === 0}
                onClick={() => {
                  setAutoAdvance(false);
                  setSceneIdx((i) => Math.max(0, i - 1));
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-current/20 px-4 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                {isRtl ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
                <span>{t.theater.prevScene}</span>
              </button>

              <button
                type="button"
                data-testid="theater-next-scene-btn"
                disabled={sceneIdx >= profile.scenes.length - 1}
                onClick={() => {
                  setAutoAdvance(false);
                  setSceneIdx((i) => Math.min(profile.scenes.length - 1, i + 1));
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#C6A96A] text-[#11241D] px-4 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                <span>{t.theater.nextScene}</span>
                {isRtl ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {prevApp && (
                <button
                  type="button"
                  onClick={() => onSelectApp(prevApp)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-current/20 px-3 text-xs font-medium opacity-85 hover:opacity-100 cursor-pointer"
                >
                  {isRtl ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
                  <span>{prevApp.name[lang]}</span>
                </button>
              )}
              {nextApp && (
                <button
                  type="button"
                  onClick={() => onSelectApp(nextApp)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-current/20 px-3 text-xs font-medium opacity-85 hover:opacity-100 cursor-pointer"
                >
                  <span>{nextApp.name[lang]}</span>
                  {isRtl ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
