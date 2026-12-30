export const REPEATS = ['Daily', 'Mon-Fri', 'Weekly', 'Monthly', 'Yearly'] as const;
export type Repeat = (typeof REPEATS)[number];

// the occurrence after `from`; anchorDay keeps the 31st from drifting after short months
export function nextDate(from: number, repeat: Repeat, anchorDay = new Date(from).getDate()) {
  const d = new Date(from);
  if (repeat === 'Daily') d.setDate(d.getDate() + 1);
  else if (repeat === 'Weekly') d.setDate(d.getDate() + 7);
  else if (repeat === 'Mon-Fri') {
    do d.setDate(d.getDate() + 1);
    while (d.getDay() === 0 || d.getDay() === 6);
  } else {
    d.setDate(1);
    d.setMonth(d.getMonth() + (repeat === 'Monthly' ? 1 : 12));
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(anchorDay, last));
  }
  return d.getTime();
}
