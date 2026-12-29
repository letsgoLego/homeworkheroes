// Which reminders the phone plans. Today's say what is actually left and are skipped when
// nothing is; from tomorrow on they are the general daily ones, re-planned each time the app opens.

export interface ReminderPlanInput {
  now: Date;
  /** Homework titles of today's unfinished sessions (overdue ones included). */
  left: string[];
  /** Labels of things not yet packed for the next school day. */
  unpacked: string[];
  /** Titles of homework waiting in the inbox for days to be picked. */
  inbox: string[];
  packLabel: string;
}

export interface PlannedReminder {
  id: string;
  kind: "pack" | "study" | "evening";
  title: string;
  body: string;
  at: Date | { daily: { hour: number; minute: number }; from: Date };
}

function names(titles: string[]): string {
  const unique = [...new Set(titles)];
  return unique.length > 2 ? `${unique.slice(0, 2).join(", ")} och ${unique.length - 2} till` : unique.join(" och ");
}

export function planReminders({ now, left, unpacked, inbox, packLabel }: ReminderPlanInput): PlannedReminder[] {
  const at = (hour: number, minute: number) => {
    const d = new Date(now);
    d.setHours(hour, minute, 0, 0);
    return d;
  };
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const leftText = left.length === 1 ? "1 pluggpass kvar" : `${left.length} pluggpass kvar`;

  const list: PlannedReminder[] = [
    { id: "daily-pack", kind: "pack", title: "Dags att packa skolväskan", body: "Kolla packlistan inför i morgon.", at: { daily: { hour: 14, minute: 30 }, from: tomorrow } },
    { id: "daily-study", kind: "study", title: "Dagens pluggpass", body: "20 minuter nu ger en lugnare kväll.", at: { daily: { hour: 15, minute: 30 }, from: tomorrow } },
    { id: "daily-evening", kind: "evening", title: "Kvällskoll", body: "Se om allt är avbockat för dagen.", at: { daily: { hour: 18, minute: 30 }, from: tomorrow } },
  ];
  if (unpacked.length > 0 && at(14, 30) > now) {
    list.push({ id: "today-pack", kind: "pack", title: "Dags att packa skolväskan", body: `Till skolan ${packLabel}: ${names(unpacked)}.`, at: at(14, 30) });
  }
  if (left.length > 0 && at(15, 30) > now) {
    list.push({ id: "today-study", kind: "study", title: leftText, body: `${names(left)}. 20 minuter nu ger en lugnare kväll.`, at: at(15, 30) });
  }
  if (inbox.length > 0 && at(16, 0) > now) {
    list.push({ id: "today-inbox", kind: "study", title: "Läxor väntar på planering", body: `${names(inbox)}: välj vilka dagar du vill plugga.`, at: at(16, 0) });
  }
  if (left.length > 0 && at(18, 30) > now) {
    list.push({ id: "today-evening", kind: "evening", title: "Kvällskoll", body: `${leftText} idag: ${names(left)}.`, at: at(18, 30) });
  }
  return list;
}
