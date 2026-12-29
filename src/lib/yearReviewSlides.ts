// The cards of the Årsåterblick, as plain text: one source for the web story and the mobile app.
import { getLevel } from '@/lib/level';
import { SUBJECT_ICONS, SUBJECT_LABELS, type Subject } from '@/types/homework';
import type { ParentArchetype, ParentReview, StudentArchetype, StudentReview, TimeOfDay } from '@/lib/yearReview';

export type Tone = 'teal' | 'coral' | 'sun' | 'violet' | 'green';

export interface Slide {
  key: string;
  tone: Tone;
  emoji: string;
  kicker: string;
  title: string;
  body?: string;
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

export function studentSlides(name: string, year: number, r: StudentReview): Slide[] {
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

export function parentSlides(year: number, r: ParentReview): Slide[] {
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

