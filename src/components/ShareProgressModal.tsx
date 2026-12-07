import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, HeartHandshake, Share2, Sparkles, X } from 'lucide-react';
import { Language, StreamId } from '../types';
import { STREAM_LABELS, TRANSLATIONS } from '../i18n';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ChallengeProgressSummary } from '../utils/challengeUtils';

type CardFormat = 'story' | 'square';
type CardTheme = 'dark_neon' | 'slate_minimal' | 'warm_study';
export type ShareBadgeMode = 'none' | 'weekly' | 'milestone' | 'challenge';

interface ShareProgressModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  stream: StreamId;
  syllabusPct: number;
  completedUnits: number;
  totalUnits: number;
  avgScore: number | null;
  recentScore: number | null;
  currentStreak: number;
  totalFocusMinutes: number;
  daysRemaining: number;
  dreamCourseName: string | null;
  dreamTargetZ: number | null;
  challengeSummary: ChallengeProgressSummary;
  onUpdateChallengeCta?: (nextCta: string) => void;
  challengeLaunchNonce?: number;
  storagePrefix?: string;
}

interface ThemePalette {
  bgTop: string;
  bgBottom: string;
  gridLine: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  progressTrack: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
}

const THEMES: Record<CardTheme, ThemePalette> = {
  dark_neon: {
    bgTop: '#070D19',
    bgBottom: '#0F172A',
    gridLine: 'rgba(148, 163, 184, 0.06)',
    cardBg: 'rgba(17, 24, 39, 0.88)',
    cardBorder: 'rgba(52, 211, 153, 0.24)',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    accent: '#10B981',
    accentSoft: 'rgba(16, 185, 129, 0.14)',
    accentText: '#34D399',
    progressTrack: 'rgba(51, 65, 85, 0.7)',
    badgeBg: 'rgba(16, 185, 129, 0.16)',
    badgeBorder: 'rgba(52, 211, 153, 0.45)',
    badgeText: '#6EE7B7',
  },
  slate_minimal: {
    bgTop: '#F8FAFC',
    bgBottom: '#EFF4F9',
    gridLine: 'rgba(15, 23, 42, 0.045)',
    cardBg: '#FFFFFF',
    cardBorder: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.1)',
    accentText: '#059669',
    progressTrack: '#E2E8F0',
    badgeBg: '#ECFDF5',
    badgeBorder: '#A7F3D0',
    badgeText: '#047857',
  },
  warm_study: {
    bgTop: '#1C1917',
    bgBottom: '#292524',
    gridLine: 'rgba(245, 158, 11, 0.06)',
    cardBg: 'rgba(41, 37, 36, 0.92)',
    cardBorder: 'rgba(245, 158, 11, 0.26)',
    textPrimary: '#FAFAF9',
    textSecondary: '#E7E5E4',
    textMuted: '#A8A29E',
    accent: '#F59E0B',
    accentSoft: 'rgba(245, 158, 11, 0.14)',
    accentText: '#FBBF24',
    progressTrack: 'rgba(87, 83, 78, 0.7)',
    badgeBg: 'rgba(245, 158, 11, 0.16)',
    badgeBorder: 'rgba(251, 191, 36, 0.42)',
    badgeText: '#FCD34D',
  },
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length >= maxLines) break;
        current = word;
      } else {
        let slice = word;
        while (slice.length > 1 && ctx.measureText(slice + '…').width > maxWidth) {
          slice = slice.slice(0, -1);
        }
        lines.push(slice + '…');
        if (lines.length >= maxLines) {
          current = '';
          break;
        }
        current = '';
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  } else if (current && lines.length === maxLines) {
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = last.endsWith('…') ? last : `${last}…`;
  }

  return lines;
}

export function ShareProgressModal({
  open,
  onClose,
  language,
  stream,
  syllabusPct,
  completedUnits,
  totalUnits,
  avgScore,
  recentScore,
  currentStreak,
  totalFocusMinutes,
  daysRemaining,
  dreamCourseName,
  dreamTargetZ,
  challengeSummary,
  onUpdateChallengeCta,
  challengeLaunchNonce = 0,
  storagePrefix = 'lanka_al',
}: ShareProgressModalProps) {
  const t = TRANSLATIONS[language];
  const sc = t.shareCard;
  const streamLabel = STREAM_LABELS[stream][language];

  const [format, setFormat] = useLocalStorage<CardFormat>(`${storagePrefix}_share_format`, 'story');
  const [theme, setTheme] = useLocalStorage<CardTheme>(`${storagePrefix}_share_theme`, 'dark_neon');
  const [badgeMode, setBadgeMode] = useLocalStorage<ShareBadgeMode>(
    `${storagePrefix}_share_badge`,
    'weekly'
  );
  const [includeChallenge, setIncludeChallenge] = useLocalStorage<boolean>(
    `${storagePrefix}_share_include_challenge`,
    true
  );
  const [motto, setMotto] = useLocalStorage<string>(`${storagePrefix}_share_motto`, '');

  const [copied, setCopied] = useState(false);
  const [canWebShare, setCanWebShare] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastHandledNonceRef = useRef<number>(0);

  useEffect(() => {
    setCanWebShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  useEffect(() => {
    if (challengeLaunchNonce > 0 && challengeLaunchNonce !== lastHandledNonceRef.current) {
      lastHandledNonceRef.current = challengeLaunchNonce;
      setBadgeMode('challenge');
      setIncludeChallenge(true);
    }
  }, [challengeLaunchNonce, setBadgeMode, setIncludeChallenge]);

  const handleSelectBadge = (next: ShareBadgeMode) => {
    setBadgeMode(next);
    if (next === 'challenge') {
      setIncludeChallenge(true);
    }
  };

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const renderCard = async () => {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // Proceed with fallback fonts
        }
      }
      if (cancelled) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const isStory = format === 'story';
      const W = 1080;
      const H = isStory ? 1920 : 1080;
      canvas.width = W;
      canvas.height = H;

      const pal = THEMES[theme];
      const sansFont = '"Plus Jakarta Sans", "Noto Sans Sinhala", system-ui, sans-serif';
      const monoFont = '"JetBrains Mono", ui-monospace, monospace';

      // Compactness helper for 1:1 Square when Challenge + Dream Course are both shown
      const compactSquare = !isStory && includeChallenge;

      // 1. Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, pal.bgTop);
      bgGrad.addColorStop(1, pal.bgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // 2. Subtle architectural grid lines
      ctx.strokeStyle = pal.gridLine;
      ctx.lineWidth = 1;
      const step = 90;
      for (let gx = step; gx < W; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = step; gy < H; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Top structural accent bar
      ctx.fillStyle = pal.accent;
      ctx.fillRect(0, 0, W, 12);

      const padX = isStory ? 84 : 72;
      const innerW = W - padX * 2;
      let cursorY = isStory ? 104 : compactSquare ? 52 : 70;

      // 3. Top Header Row: Eyebrow + Optional Highlight Badge
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${isStory ? 24 : 19}px ${sansFont}`;
      ctx.fillStyle = pal.accentText;
      ctx.fillText(sc.cardEyebrow, padX, cursorY + 16);

      if (badgeMode !== 'none') {
        const badgeText =
          badgeMode === 'weekly'
            ? sc.cardWeeklyTag
            : badgeMode === 'milestone'
              ? sc.cardMilestoneTag
              : sc.cardChallengeTag;
        ctx.font = `700 ${isStory ? 22 : 17}px ${sansFont}`;
        const textW = ctx.measureText(badgeText).width;
        const badgePadX = 20;
        const badgeW = textW + badgePadX * 2;
        const badgeH = isStory ? 44 : 36;
        const badgeX = W - padX - badgeW;
        const badgeY = cursorY - 2;

        roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 10);
        ctx.fillStyle = pal.badgeBg;
        ctx.fill();
        ctx.strokeStyle = pal.badgeBorder;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = pal.badgeText;
        ctx.fillText(badgeText, badgeX + badgePadX, badgeY + badgeH / 2 + 1);
      }

      cursorY += isStory ? 58 : compactSquare ? 44 : 48;

      // 4. Stream Title + Exam Countdown Line
      ctx.textBaseline = 'top';
      ctx.font = `800 ${isStory ? 58 : compactSquare ? 42 : 46}px ${sansFont}`;
      ctx.fillStyle = pal.textPrimary;
      const streamLines = wrapTextLines(ctx, streamLabel, innerW, 2);
      streamLines.forEach((line) => {
        ctx.fillText(line, padX, cursorY);
        cursorY += isStory ? 70 : compactSquare ? 48 : 54;
      });

      const daysDisplay =
        daysRemaining > 0 ? `${daysRemaining} ${sc.cardDaysUnit}` : t.overview.examPassed;
      ctx.font = `600 ${isStory ? 28 : compactSquare ? 20 : 22}px ${sansFont}`;
      ctx.fillStyle = pal.textMuted;
      ctx.fillText(`${sc.cardDaysLeft}:  ${daysDisplay}`, padX, cursorY + 4);
      cursorY += isStory ? 72 : compactSquare ? 40 : 52;

      // 5. Hero Syllabus Mastery Card
      const heroCardH = isStory ? 250 : compactSquare ? 154 : 186;
      roundRect(ctx, padX, cursorY, innerW, heroCardH, 22);
      ctx.fillStyle = pal.cardBg;
      ctx.fill();
      ctx.strokeStyle = pal.cardBorder;
      ctx.lineWidth = 2;
      ctx.stroke();

      const heroPad = isStory ? 38 : compactSquare ? 24 : 28;
      ctx.font = `600 ${isStory ? 25 : 20}px ${sansFont}`;
      ctx.fillStyle = pal.textMuted;
      ctx.fillText(sc.cardSyllabus, padX + heroPad, cursorY + heroPad);

      ctx.font = `800 ${isStory ? 92 : compactSquare ? 58 : 66}px ${monoFont}`;
      ctx.fillStyle = pal.accentText;
      ctx.fillText(`${syllabusPct}%`, padX + heroPad, cursorY + heroPad + (isStory ? 42 : 28));

      const unitsText = `${completedUnits} / ${totalUnits} ${sc.cardUnits}`;
      ctx.font = `600 ${isStory ? 25 : 19}px ${sansFont}`;
      ctx.fillStyle = pal.textSecondary;
      const unitsW = ctx.measureText(unitsText).width;
      ctx.fillText(
        unitsText,
        padX + innerW - heroPad - unitsW,
        cursorY + heroPad + (isStory ? 98 : compactSquare ? 58 : 70)
      );

      const barY = cursorY + heroCardH - (isStory ? 52 : compactSquare ? 34 : 40);
      const barW = innerW - heroPad * 2;
      const barH = isStory ? 18 : 14;
      roundRect(ctx, padX + heroPad, barY, barW, barH, barH / 2);
      ctx.fillStyle = pal.progressTrack;
      ctx.fill();

      const fillW = Math.max(
        syllabusPct > 0 ? barH : 0,
        (barW * Math.min(100, Math.max(0, syllabusPct))) / 100
      );
      if (fillW > 0) {
        roundRect(ctx, padX + heroPad, barY, fillW, barH, barH / 2);
        ctx.fillStyle = pal.accent;
        ctx.fill();
      }

      cursorY += heroCardH + (isStory ? 30 : compactSquare ? 16 : 22);

      // 6. 2x2 Metrics Grid
      const gap = isStory ? 26 : compactSquare ? 16 : 20;
      const cellW = (innerW - gap) / 2;
      const cellH = isStory ? 204 : compactSquare ? 118 : 144;

      const avgDisplay = avgScore !== null ? `${avgScore}%` : '—';
      const recentDisplay = recentScore !== null ? `${recentScore}%` : '—';
      const streakDisplay = `${currentStreak} ${sc.cardDaysUnit}`;
      const focusHours = Math.floor(totalFocusMinutes / 60);
      const focusRemMins = totalFocusMinutes % 60;
      const focusDisplay =
        totalFocusMinutes >= 60
          ? `${focusHours}h ${focusRemMins}m`
          : `${totalFocusMinutes} ${sc.cardMinsUnit}`;

      const metrics = [
        {
          label: sc.cardAvgScore,
          value: avgDisplay,
          sub: avgScore === null ? sc.cardNoScore : '',
        },
        {
          label: sc.cardRecentScore,
          value: recentDisplay,
          sub: recentScore === null ? sc.cardNoScore : '',
        },
        {
          label: sc.cardStreak,
          value: streakDisplay,
          sub: '',
        },
        {
          label: sc.cardFocus,
          value: focusDisplay,
          sub: '',
        },
      ];

      metrics.forEach((m, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const mx = padX + col * (cellW + gap);
        const my = cursorY + row * (cellH + gap);

        roundRect(ctx, mx, my, cellW, cellH, 18);
        ctx.fillStyle = pal.cardBg;
        ctx.fill();
        ctx.strokeStyle = pal.cardBorder;
        ctx.lineWidth = 2;
        ctx.stroke();

        const mPad = isStory ? 30 : compactSquare ? 20 : 24;
        ctx.font = `600 ${isStory ? 23 : compactSquare ? 17 : 19}px ${sansFont}`;
        ctx.fillStyle = pal.textMuted;
        ctx.fillText(m.label, mx + mPad, my + mPad);

        ctx.font = `700 ${isStory ? 54 : compactSquare ? 36 : 42}px ${monoFont}`;
        ctx.fillStyle = pal.textPrimary;
        ctx.fillText(m.value, mx + mPad, my + mPad + (isStory ? 48 : compactSquare ? 30 : 36));

        if (m.sub && !compactSquare) {
          ctx.font = `500 ${isStory ? 19 : 15}px ${sansFont}`;
          ctx.fillStyle = pal.textMuted;
          ctx.fillText(m.sub, mx + mPad, my + cellH - (isStory ? 40 : 30));
        }
      });

      cursorY += cellH * 2 + gap + (isStory ? 30 : compactSquare ? 16 : 22);

      // 7. Weekly Buddy Challenge Section (when enabled)
      if (includeChallenge) {
        const chH = isStory ? 216 : 152;
        roundRect(ctx, padX, cursorY, innerW, chH, 20);
        ctx.fillStyle = pal.badgeBg;
        ctx.fill();
        ctx.strokeStyle = pal.badgeBorder;
        ctx.lineWidth = 2;
        ctx.stroke();

        const cPad = isStory ? 32 : 22;

        // Top row: Weekly Challenge Title (left) + Goal / Status (right)
        ctx.font = `700 ${isStory ? 22 : 17}px ${sansFont}`;
        ctx.fillStyle = pal.accentText;
        ctx.fillText(sc.cardChallengeGoal.toUpperCase(), padX + cPad, cursorY + cPad);

        const rightStatText = challengeSummary.goalMet
          ? `${challengeSummary.progressLabel} · ${sc.cardChallengeGoalMet}`
          : `${sc.cardChallengeProgress}: ${challengeSummary.progressLabel}`;
        ctx.font = `700 ${isStory ? 24 : 18}px ${monoFont}`;
        ctx.fillStyle = pal.textPrimary;
        const rightStatW = ctx.measureText(rightStatText).width;
        ctx.fillText(rightStatText, padX + innerW - cPad - rightStatW, cursorY + cPad - 1);

        // Goal Target line
        ctx.font = `700 ${isStory ? 34 : 24}px ${sansFont}`;
        ctx.fillStyle = pal.textPrimary;
        ctx.fillText(
          challengeSummary.goalLabel,
          padX + cPad,
          cursorY + cPad + (isStory ? 40 : 28)
        );

        // Mini progress bar
        const chBarY = cursorY + cPad + (isStory ? 90 : 62);
        const chBarW = innerW - cPad * 2;
        const chBarH = isStory ? 12 : 10;
        roundRect(ctx, padX + cPad, chBarY, chBarW, chBarH, chBarH / 2);
        ctx.fillStyle = pal.progressTrack;
        ctx.fill();

        const chFillW = Math.max(
          challengeSummary.pct > 0 ? chBarH : 0,
          (chBarW * Math.min(100, Math.max(0, challengeSummary.pct))) / 100
        );
        if (chFillW > 0) {
          roundRect(ctx, padX + cPad, chBarY, chFillW, chBarH, chBarH / 2);
          ctx.fillStyle = pal.accent;
          ctx.fill();
        }

        // Friendly Call-to-Action Line
        ctx.font = `600 ${isStory ? 27 : 20}px ${sansFont}`;
        ctx.fillStyle = pal.badgeText;
        const ctaLines = wrapTextLines(
          ctx,
          `“${challengeSummary.ctaLine}”`,
          innerW - cPad * 2,
          isStory ? 2 : 1
        );
        let ctaY = chBarY + (isStory ? 26 : 18);
        ctaLines.forEach((line) => {
          ctx.fillText(line, padX + cPad, ctaY);
          ctaY += isStory ? 34 : 26;
        });

        cursorY += chH + (isStory ? 28 : 16);
      }

      // 8. Pinned Dream Course Card (if set and space permits cleanly)
      const footerReserve = isStory ? 122 : 76;
      if (dreamCourseName) {
        const dreamH = isStory ? 172 : compactSquare ? 94 : 112;
        if (cursorY + dreamH <= H - footerReserve) {
          roundRect(ctx, padX, cursorY, innerW, dreamH, 20);
          ctx.fillStyle = pal.accentSoft;
          ctx.fill();
          ctx.strokeStyle = pal.badgeBorder;
          ctx.lineWidth = 2;
          ctx.stroke();

          const dPad = isStory ? 30 : compactSquare ? 18 : 24;
          ctx.font = `700 ${isStory ? 21 : 16}px ${sansFont}`;
          ctx.fillStyle = pal.accentText;
          ctx.fillText(sc.cardDreamTarget.toUpperCase(), padX + dPad, cursorY + dPad);

          const zBadgeText =
            dreamTargetZ !== null
              ? `Z ${dreamTargetZ >= 0 ? `+${dreamTargetZ.toFixed(2)}` : dreamTargetZ.toFixed(2)}`
              : '';
          let zBadgeW = 0;
          if (zBadgeText) {
            ctx.font = `700 ${isStory ? 34 : compactSquare ? 24 : 26}px ${monoFont}`;
            zBadgeW = ctx.measureText(zBadgeText).width;
            ctx.fillStyle = pal.textPrimary;
            ctx.fillText(
              zBadgeText,
              padX + innerW - dPad - zBadgeW,
              cursorY + (isStory ? 76 : compactSquare ? 42 : 50)
            );
          }

          const maxCourseW = innerW - dPad * 2 - (zBadgeW ? zBadgeW + 26 : 0);
          ctx.font = `700 ${isStory ? 30 : compactSquare ? 22 : 24}px ${sansFont}`;
          ctx.fillStyle = pal.textPrimary;
          const courseLines = wrapTextLines(ctx, dreamCourseName, maxCourseW, isStory ? 2 : 1);
          let cy = cursorY + dPad + (isStory ? 42 : compactSquare ? 28 : 32);
          courseLines.forEach((line) => {
            ctx.fillText(line, padX + dPad, cy);
            cy += isStory ? 40 : 28;
          });

          cursorY += dreamH + (isStory ? 28 : 14);
        }
      }

      // 9. Optional Custom Motto / Status Note
      const cleanMotto = motto.trim();
      if (cleanMotto) {
        ctx.font = `500 ${isStory ? 28 : 20}px ${sansFont}`;
        const mottoLines = wrapTextLines(
          ctx,
          `“${cleanMotto}”`,
          innerW - 44,
          isStory ? 3 : 1
        );
        const mottoBoxH = mottoLines.length * (isStory ? 38 : 26) + (isStory ? 34 : 22);
        const remainingSpace = H - footerReserve - cursorY;

        if (remainingSpace >= mottoBoxH) {
          roundRect(ctx, padX, cursorY, innerW, mottoBoxH, 16);
          ctx.fillStyle = pal.cardBg;
          ctx.fill();
          ctx.strokeStyle = pal.cardBorder;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = pal.textSecondary;
          let my = cursorY + (isStory ? 20 : 12);
          mottoLines.forEach((line) => {
            ctx.fillText(line, padX + 22, my);
            my += isStory ? 38 : 26;
          });
        }
      }

      // 10. Subtle Footer
      const footerY = H - (isStory ? 74 : 44);
      ctx.strokeStyle = pal.cardBorder;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX, footerY - (isStory ? 32 : 20));
      ctx.lineTo(W - padX, footerY - (isStory ? 32 : 20));
      ctx.stroke();

      ctx.textBaseline = 'middle';
      ctx.font = `700 ${isStory ? 26 : 20}px ${sansFont}`;
      ctx.fillStyle = pal.textSecondary;
      ctx.fillText(sc.cardFooter, padX, footerY);

      const dateStr = new Date().toLocaleDateString(language === 'si' ? 'si-LK' : 'en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      ctx.font = `500 ${isStory ? 24 : 18}px ${monoFont}`;
      ctx.fillStyle = pal.textMuted;
      const dateW = ctx.measureText(dateStr).width;
      ctx.fillText(dateStr, W - padX - dateW, footerY);
    };

    renderCard();

    return () => {
      cancelled = true;
    };
  }, [
    open,
    format,
    theme,
    badgeMode,
    includeChallenge,
    motto,
    language,
    streamLabel,
    syllabusPct,
    completedUnits,
    totalUnits,
    avgScore,
    recentScore,
    currentStreak,
    totalFocusMinutes,
    daysRemaining,
    dreamCourseName,
    dreamTargetZ,
    challengeSummary,
    sc,
    t.overview.examPassed,
  ]);

  if (!open) return null;

  const getPngBlob = (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        resolve(null);
        return;
      }
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
    });
  };

  const buildShareText = (): string => {
    const lines = [
      `LankaAL Study Hub — ${streamLabel}`,
      `${sc.cardSyllabus}: ${syllabusPct}% (${completedUnits}/${totalUnits})`,
      avgScore !== null ? `${sc.cardAvgScore}: ${avgScore}%` : null,
      `${sc.cardStreak}: ${currentStreak} ${sc.cardDaysUnit}`,
      includeChallenge
        ? `${sc.cardChallengeGoal}: ${challengeSummary.goalLabel} (${challengeSummary.progressLabel}) — "${challengeSummary.ctaLine}"`
        : null,
      dreamCourseName && dreamTargetZ !== null
        ? `${sc.cardDreamTarget}: ${dreamCourseName} (Z ${dreamTargetZ >= 0 ? `+${dreamTargetZ.toFixed(2)}` : dreamTargetZ.toFixed(2)})`
        : null,
      motto.trim() ? `"${motto.trim()}"` : null,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleDownloadPng = async () => {
    const blob = await getPngBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `LankaAL-Progress-${dateStamp}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleWebShare = async () => {
    if (!canWebShare) return;
    const text = buildShareText();
    try {
      const blob = await getPngBlob();
      if (blob) {
        const dateStamp = new Date().toISOString().slice(0, 10);
        const file = new File([blob], `LankaAL-Progress-${dateStamp}.png`, {
          type: 'image/png',
        });
        if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: sc.cardFooter,
            text,
          });
          return;
        }
      }
      await navigator.share({
        title: sc.cardFooter,
        text,
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-progress-title"
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div>
            <h2
              id="share-progress-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{sc.modalTitle}</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {sc.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={sc.closeBtn}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: Preview + Controls */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Canvas Preview */}
          <div className="lg:col-span-6 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/60 p-4 min-h-[340px]">
            <canvas
              ref={canvasRef}
              className={`rounded-xl shadow-lg max-w-full ${
                format === 'story' ? 'max-h-[480px] w-auto' : 'max-h-[400px] w-auto'
              }`}
            />
          </div>

          {/* Customization Controls & Actions */}
          <div className="lg:col-span-6 space-y-4">
            {/* Format Switcher */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {sc.formatLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'story', label: sc.formatStory },
                    { id: 'square', label: sc.formatSquare },
                  ] as const
                ).map((item) => {
                  const active = format === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFormat(item.id)}
                      className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visual Theme Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {sc.themeLabel}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'dark_neon', label: sc.themeDarkNeon, swatch: 'bg-[#0F172A] border-emerald-500' },
                    { id: 'slate_minimal', label: sc.themeSlateMinimal, swatch: 'bg-slate-100 border-slate-400' },
                    { id: 'warm_study', label: sc.themeWarmStudy, swatch: 'bg-stone-800 border-amber-500' },
                  ] as const
                ).map((item) => {
                  const active = theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      className={`flex items-center justify-center gap-2 px-2.5 py-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-sm border shrink-0 ${item.swatch}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Highlight / Milestone / Challenge Badge */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {sc.badgeLabel}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'none', label: sc.badgeNone },
                    { id: 'weekly', label: sc.badgeWeekly },
                    { id: 'milestone', label: sc.badgeMilestone },
                    { id: 'challenge', label: sc.badgeChallenge },
                  ] as const
                ).map((item) => {
                  const active = badgeMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectBadge(item.id)}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap truncate ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Buddy Challenge Toggle & Custom CTA */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-3">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <HeartHandshake className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{sc.includeChallengeLabel}</span>
                </span>
                <input
                  type="checkbox"
                  checked={includeChallenge}
                  onChange={(e) => setIncludeChallenge(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
              </label>

              {includeChallenge && onUpdateChallengeCta && (
                <div>
                  <label
                    htmlFor="share-challenge-cta-input"
                    className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1"
                  >
                    {sc.challengeCtaFieldLabel}
                  </label>
                  <input
                    id="share-challenge-cta-input"
                    type="text"
                    maxLength={85}
                    value={challengeSummary.ctaLine}
                    onChange={(e) => onUpdateChallengeCta(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}
            </div>

            {/* Optional Custom Motto / Status Note */}
            <div>
              <label
                htmlFor="share-motto-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {sc.mottoLabel}
              </label>
              <input
                id="share-motto-input"
                type="text"
                maxLength={110}
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                placeholder={sc.mottoPlaceholder}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-1 flex flex-col sm:flex-row flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{sc.downloadBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{sc.copiedBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" />
                    <span>{sc.copyTextBtn}</span>
                  </>
                )}
              </button>

              {canWebShare && (
                <button
                  type="button"
                  onClick={handleWebShare}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border border-emerald-600/40 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>{sc.shareBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
