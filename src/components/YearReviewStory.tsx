import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Share2, X } from 'lucide-react';
import { toBlob } from 'html-to-image';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { celebrateStars, haptic } from '@/lib/confetti';
import { getLevel } from '@/components/StreakStats';
import { SUBJECT_ICONS, SUBJECT_LABELS, type Subject } from '@/types/homework';
import type { ParentArchetype, ParentReview, StudentArchetype, StudentReview, TimeOfDay } from '@/lib/yearReview';

type Tone = 'teal' | 'coral' | 'sun' | 'violet' | 'green';

const TONES: Record<Tone, string> = {
  teal: 'from-primary to-subject-music text-primary-foreground',
  coral: 'from-accent to-subject-math text-accent-foreground',
  sun: 'from-celebration to-warning text-celebration-foreground',
  violet: 'from-subject-language to-subject-art text-accent-foreground',
  green: 'from-success to-primary text-success-foreground',
};

interface Slide {
  key: string;
  tone: Tone;
  emoji: string;
  kicker: string;
  title: ReactNode;
  body?: ReactNode;
  chips?: string[];
}

const WEEKDAYS = ['måndagar', 'tisdagar', 'onsdagar', 'torsdagar', 'fredagar', 'lördagar', 'söndagar'];
const TIME_OF_DAY: Record<TimeOfDay, string> = {
  morning: 'på förmiddagen',
  afternoon: 'på eftermiddagen',
  evening: 'på kvällen',
};

const STUDENT_ARCHETYPES: Record<StudentArchetype, { emoji: string; name: string; text: string }> = {
  nystartaren: { emoji: '🌱', name: 'Nystartaren', text: 'Du har precis kommit igång – nästa år blir ditt.' },
  strategen: { emoji: '🧠', name: 'Strategen', text: 'Du delar upp plugget inför förhör och prov och tar det i lugn takt.' },
  sprintern: { emoji: '⚡', name: 'Sprintern', text: 'Du kör på eftermiddagen och blir klar samma dag.' },
  kvallsugglan: { emoji: '🦉', name: 'Kvällsugglan', text: 'Du pluggar bäst när det har blivit kväll.' },
  fredagsfiraren: { emoji: '🎉', name: 'Fredagsfiraren', text: 'Du gör klart i veckan och håller helgen läxfri.' },
  kampen: { emoji: '💪', name: 'Kämpen', text: 'Du ger dig inte – även när det drar ut på tiden blir det klart.' },
};

const PARENT_ARCHETYPES: Record<ParentArchetype, { emoji: string; name: string; text: string }> = {
  nystartaren: { emoji: '🌱', name: 'Nystartaren', text: 'Ni har precis börjat – nästa år syns det på riktigt.' },
  hejaklacken: { emoji: '📣', name: 'Hejaklacken', text: 'Du peppar ofta och finns där när det behövs.' },
  logistikmastaren: { emoji: '🗂️', name: 'Logistikmästaren', text: 'Läxorna ligger inne i god tid, långt före sista kvällen.' },
  stottepelaren: { emoji: '🤝', name: 'Den lugna stöttepelaren', text: 'Du låter barnen ta ansvar och finns kvar som trygghet.' },
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function subjectLabel(subject: string) {
  return {
    label: SUBJECT_LABELS[subject as Subject] ?? 'Övrigt',
    icon: SUBJECT_ICONS[subject as Subject] ?? '📝',
  };
}

function studentSlides(name: string, year: number, r: StudentReview): Slide[] {
  const intro: Slide = {
    key: 'intro',
    tone: 'teal',
    emoji: '🎬',
    kicker: `Ditt skolår ${year}`,
    title: `${name}, så gick ditt år`,
    body: 'Tryck till höger för att bläddra.',
  };

  if (r.completedTasks === 0) {
    return [
      intro,
      {
        key: 'empty',
        tone: 'green',
        emoji: '🌱',
        kicker: 'Ditt år börjar nu',
        title: 'Här kommer dina rekord att synas',
        body: 'Bocka av dina läxor i appen, så har du en hel återblick att titta på nästa gång.',
      },
    ];
  }

  const slides: Slide[] = [
    intro,
    {
      key: 'score',
      tone: 'coral',
      emoji: '✅',
      kicker: 'Avbockat i år',
      title: plural(r.completedTasks, 'uppgift', 'uppgifter'),
      body: 'Varje bock är ett pluggpass du faktiskt gjorde.',
      chips: [
        r.homeworkDone > 0 ? plural(r.homeworkDone, 'läxa helt klar', 'läxor helt klara') : '',
        r.testsDone > 0 ? plural(r.testsDone, 'förhör eller prov', 'förhör och prov') : '',
      ].filter(Boolean),
    },
  ];

  if (r.topSubject) {
    const { label, icon } = subjectLabel(r.topSubject.subject);
    slides.push({
      key: 'subject',
      tone: 'violet',
      emoji: icon,
      kicker: 'Ditt signaturämne',
      title: label,
      body: `${plural(r.topSubject.count, 'uppgift', 'uppgifter')} fixade i ${label} – mer än i något annat ämne.`,
    });
  }

  if (r.perfectDays > 0) {
    const rhythm = [
      r.bestWeekday !== null ? `Flest bockar på ${WEEKDAYS[r.bestWeekday]}` : '',
      r.timeOfDay ? `Oftast ${TIME_OF_DAY[r.timeOfDay]}` : '',
    ].filter(Boolean);
    slides.push({
      key: 'streak',
      tone: 'sun',
      emoji: '🔥',
      kicker: 'Din längsta svit',
      title: `${plural(r.longestStreak, 'dag', 'dagar')} i rad`,
      body: `Du hade ${plural(r.perfectDays, 'perfekt dag', 'perfekta dagar')} där allt blev klart.`,
      chips: rhythm,
    });
  }

  slides.push(
    r.lateButDone > 0
      ? {
          key: 'honest',
          tone: 'teal',
          emoji: '😅',
          kicker: 'Ärligt talat',
          title: `${plural(r.lateButDone, 'uppgift', 'uppgifter')} blev klara lite senare än planerat`,
          body: 'Men de blev klara. Det är det som räknas.',
        }
      : {
          key: 'honest',
          tone: 'teal',
          emoji: '⏱️',
          kicker: 'Alltid i tid',
          title: 'Inte en enda uppgift blev sen',
          body: 'Allt du bockade av gjorde du den dag det var planerat.',
        },
  );

  const type = STUDENT_ARCHETYPES[r.archetype];
  slides.push({
    key: 'type',
    tone: 'green',
    emoji: type.emoji,
    kicker: 'Din pluggstil',
    title: type.name,
    body: type.text,
  });

  slides.push({
    key: 'final',
    tone: 'coral',
    emoji: '🏆',
    kicker: `${name} · ${year}`,
    title: getLevel(r.completedTasks).title,
    body: `${type.emoji} ${type.name}`,
    chips: [
      plural(r.completedTasks, 'uppgift', 'uppgifter'),
      r.longestStreak > 0 ? `${plural(r.longestStreak, 'dag', 'dagar')} i rad` : '',
      r.topSubject ? `Bäst i ${subjectLabel(r.topSubject.subject).label}` : '',
    ].filter(Boolean),
  });

  return slides;
}

function parentSlides(year: number, r: ParentReview): Slide[] {
  const intro: Slide = {
    key: 'intro',
    tone: 'teal',
    emoji: '🎬',
    kicker: `Föräldrakollen ${year}`,
    title: 'Så gick familjens läxår',
    body: 'Tryck till höger för att bläddra.',
  };

  if (r.homeworkPlanned === 0 && r.completedTasks === 0) {
    return [
      intro,
      {
        key: 'empty',
        tone: 'green',
        emoji: '🌱',
        kicker: 'Ert år börjar nu',
        title: 'Här kommer familjens år att synas',
        body: 'Lägg in läxorna i appen, så får ni en hel återblick nästa gång.',
      },
    ];
  }

  const slides: Slide[] = [
    intro,
    {
      key: 'planned',
      tone: 'violet',
      emoji: '🗓️',
      kicker: 'Koll på läget',
      title: `${plural(r.homeworkPlanned, 'läxa och prov', 'läxor och prov')} inlagda`,
      body:
        r.plannedAhead > 0
          ? `${r.plannedAhead} av dem lades in minst tre dagar i förväg. Mindre panik kvällen innan.`
          : 'Allt samlat på ett ställe i stället för i huvudet.',
      chips: r.testsPlanned > 0 ? [plural(r.testsPlanned, 'förhör eller prov', 'förhör och prov')] : [],
    },
    {
      key: 'kids',
      tone: 'coral',
      emoji: '🙌',
      kicker: 'Barnens insats',
      title: `${plural(r.completedTasks, 'uppgift', 'uppgifter')} avbockade`,
      body: 'Pluggpass och småsysslor som faktiskt blev gjorda.',
      chips: r.perChild.length > 1 ? r.perChild.map((c) => `${c.name}: ${c.completed}`) : [],
    },
  ];

  if (r.toughestWeek && r.toughestWeek.count > 1) {
    slides.push({
      key: 'week',
      tone: 'sun',
      emoji: '🏔️',
      kicker: 'Årets tuffaste vecka',
      title: `Vecka ${r.toughestWeek.week}`,
      body: `${r.toughestWeek.count} läxor och prov skulle vara klara samma vecka. Ni tog er igenom den tillsammans.`,
    });
  }

  const type = PARENT_ARCHETYPES[r.archetype];
  slides.push({
    key: 'type',
    tone: 'green',
    emoji: type.emoji,
    kicker: 'Din superkraft som förälder',
    title: type.name,
    body: type.text,
    chips: r.nudgesSent > 0 ? [`${r.nudgesSent} pepp skickade`] : [],
  });

  slides.push({
    key: 'final',
    tone: 'teal',
    emoji: '💛',
    kicker: `Föräldrakollen ${year}`,
    title: 'Bra jobbat i år',
    body: `${type.emoji} ${type.name}`,
    chips: [
      `${plural(r.homeworkPlanned, 'läxa och prov', 'läxor och prov')}`,
      `${plural(r.completedTasks, 'avbockad uppgift', 'avbockade uppgifter')}`,
    ],
  });

  return slides;
}

interface YearReviewStoryProps {
  open: boolean;
  onClose: () => void;
  edition: 'student' | 'parent';
  name: string;
  year: number;
  loading: boolean;
  failed?: boolean;
  student?: StudentReview | undefined;
  parent?: ParentReview | undefined;
}

export function YearReviewStory({ open, onClose, edition, name, year, loading, failed, student, parent }: YearReviewStoryProps) {
  const [index, setIndex] = useState(0);
  const [shareFile, setShareFile] = useState<File | null>(null);
  const [shareFailed, setShareFailed] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const slides = useMemo<Slide[]>(() => {
    if (edition === 'student' && student) return studentSlides(name, year, student);
    if (edition === 'parent' && parent) return parentSlides(year, parent);
    return [];
  }, [edition, name, year, student, parent]);

  const ready = !loading && !failed && slides.length > 0;
  const slide = ready ? slides[Math.min(index, slides.length - 1)] : null;
  const isLast = ready && index >= slides.length - 1;
  const summary = slides.find((s) => s.key === 'final');

  useEffect(() => {
    if (open) setIndex(0);
  }, [open, edition, name]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i >= slides.length - 1) return i;
      haptic('light');
      return i + 1;
    });
  }, [slides.length]);
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, next, prev, onClose]);

  useEffect(() => {
    if (open && isLast && slides.length > 2) celebrateStars();
  }, [open, isLast, slides.length]);

  // Prepare before the tap: Safari requires sharing to start during user activation.
  useEffect(() => {
    setShareFile(null);
    setShareFailed(false);
    if (!open || !summary || !cardRef.current) return;
    let cancelled = false;
    toBlob(cardRef.current, { pixelRatio: 2, cacheBust: true, skipFonts: true })
      .then((blob) => {
        if (!blob) throw new Error('Empty image');
        if (!cancelled) setShareFile(new File([blob], `arsaterblick-${year}.png`, { type: 'image/png' }));
      })
      .catch(() => { if (!cancelled) setShareFailed(true); });
    return () => { cancelled = true; };
  }, [open, summary, year]);

  const saveImage = () => {
    if (!shareFile) return;
    const url = URL.createObjectURL(shareFile);
    const a = document.createElement('a');
    a.href = url;
    a.download = shareFile.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  const handleShare = async () => {
    if (!shareFile) return;
    try {
      if (navigator.canShare?.({ files: [shareFile] })) {
        await navigator.share({ files: [shareFile], title: `Årsåterblick ${year}`,
          text: `${edition === 'parent' ? 'Vårt' : 'Mitt'} läxår ${year} i Läxhjälp 🏆 https://laxhjalp.app` });
      } else {
        saveImage();
        toast.success('Bilden är sparad – bifoga den i ett meddelande eller inlägg.');
      }
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') toast.error('Kunde inte dela. Prova Spara bild i stället.');
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Årsåterblick ${year}`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/80 backdrop-blur-sm sm:p-6"
        >
          <div
            data-testid="year-review-view"
            className={cn(
              'relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-br sm:h-[min(780px,100%)] sm:max-w-[420px] sm:rounded-3xl',
              TONES[slide?.tone ?? 'teal'],
            )}
          >
            {/* Progress */}
            <div className="relative z-20 flex gap-1 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
              {(ready ? slides : [null]).map((s, i) => (
                <div key={s?.key ?? 'loading'} className="h-1 flex-1 overflow-hidden rounded-full bg-background/30">
                  <div className={cn('h-full rounded-full bg-background transition-all duration-300', i <= index && ready ? 'w-full' : 'w-0')} />
                </div>
              ))}
            </div>

            <div className="relative z-20 flex items-center justify-between px-4 pt-3">
              <span className="text-sm font-bold opacity-90">📚 Läxhjälp</span>
              <button
                onClick={onClose}
                aria-label="Stäng"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-background/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tap zones */}
            {ready && (
              <>
                <button aria-label="Föregående" onClick={prev} className="absolute inset-y-0 left-0 z-10 w-1/3" />
                <button aria-label="Nästa" onClick={next} className="absolute inset-y-0 right-0 z-10 w-2/3" />
              </>
            )}

            <div className="pointer-events-none relative flex flex-1 flex-col justify-center px-7 pb-8">
              {!ready && (
                <p className="text-center text-xl font-bold">
                  {failed ? 'Det gick inte att hämta året just nu. Försök igen om en stund.' : 'Räknar ihop året…'}
                </p>
              )}
              {slide && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slide.key}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.25 }}
                  >
                    <motion.div
                      initial={{ scale: 0.4, rotate: -15 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 14 }}
                      className="mb-5 text-7xl"
                    >
                      {slide.emoji}
                    </motion.div>
                    <p className="mb-2 text-sm font-bold uppercase tracking-widest opacity-80">{slide.kicker}</p>
                    <h2 className="text-balance text-4xl font-extrabold leading-tight">{slide.title}</h2>
                    {slide.body && <p className="mt-4 text-lg font-semibold leading-snug opacity-90">{slide.body}</p>}
                    {slide.chips && slide.chips.length > 0 && (
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {slide.chips.map((chip) => (
                          <li key={chip} className="rounded-full bg-background/20 px-4 py-2 text-sm font-bold">
                            {chip}
                          </li>
                        ))}
                      </ul>
                    )}
                    {slide.key === 'final' && (
                      <p className="mt-8 inline-flex rounded-full bg-background/20 px-5 py-2.5 text-xl font-extrabold tracking-tight">
                        laxhjalp.app
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {ready && summary && !isLast && (
              <div className="relative z-20 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                <button onClick={() => setIndex(slides.length - 1)} className="w-full rounded-2xl bg-background/20 py-3 text-sm font-bold">
                  Visa mitt delningskort
                </button>
              </div>
            )}

            {isLast && (
              <div className="relative z-20 flex flex-wrap gap-3 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                {slide?.key === 'final' && (
                  <button
                    onClick={handleShare}
                    disabled={!shareFile}
                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-background py-3 font-bold text-foreground disabled:opacity-60"
                  >
                    <Share2 className="h-4 w-4" />
                    {shareFile ? 'Dela' : shareFailed ? 'Bilden kunde inte skapas' : 'Skapar bild…'}
                  </button>
                )}
                {summary && shareFile && (
                  <button onClick={saveImage} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-background/20 py-3 font-bold">
                    <Download className="h-4 w-4" /> Spara bild
                  </button>
                )}
                {summary && <p className="order-first w-full text-center text-sm font-semibold">Dela med vänner via meddelande eller sociala medier. Du väljer själv vem som får se bilden.</p>}
                <button onClick={onClose} className="flex-1 rounded-2xl bg-background/20 py-3 font-bold">
                  Klar
                </button>
              </div>
            )}
          </div>
          {summary && (
            <div aria-hidden="true" className="pointer-events-none fixed left-[-10000px] top-0">
              <div ref={cardRef} className={cn('flex h-[720px] w-[405px] flex-col justify-between bg-gradient-to-br p-8', TONES[summary.tone])}>
                <p className="text-lg font-bold">📚 Läxhjälp · Årsåterblick {year}</p>
                <div>
                  <p className="mb-6 text-7xl">{summary.emoji}</p>
                  <p className="mb-3 text-sm font-bold uppercase tracking-widest">{summary.kicker}</p>
                  <p className="text-4xl font-extrabold leading-tight">{summary.title}</p>
                  <p className="mt-5 text-xl font-semibold">{summary.body}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {summary.chips?.map((chip) => <span key={chip} className="rounded-full bg-background/20 px-4 py-2 text-sm font-bold">{chip}</span>)}
                  </div>
                </div>
                <div>
                  <p className="mb-4 text-sm font-semibold">Små steg. Ett helt läxår.</p>
                  <p className="inline-flex rounded-2xl bg-background/20 px-5 py-3 text-2xl font-extrabold tracking-tight">laxhjalp.app</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
