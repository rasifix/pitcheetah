function addCalendarMonthsIsoDate(from: Date, monthOffset: number): string {
  const targetMonth = new Date(
    from.getFullYear(),
    from.getMonth() + monthOffset,
    1,
  );
  const year = targetMonth.getFullYear();
  const month = targetMonth.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const day = Math.min(from.getDate(), lastDay);
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getDirectoryDateWindow(now: Date) {
  return {
    pastFrom: addCalendarMonthsIsoDate(now, -3),
    upcomingThrough: addCalendarMonthsIsoDate(now, 9),
  };
}
