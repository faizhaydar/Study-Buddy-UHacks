// TODO: ganti data palsu ini dengan database atau Google Calendar.
// Bentuk tiap agenda: { title: string, startsAt: Date }
export async function getAgendas() {
  const now = Date.now();
  return [
    { title: "Belajar Kalkulus", startsAt: new Date(now + 10 * 60_000) },
    { title: "Kerja kelompok", startsAt: new Date(now + 90 * 60_000) },
  ];
}

// Format hasilnya mengikuti docs/api.md.
export function pickNext(agendas, now = Date.now()) {
  const next = agendas
    .filter((agenda) => agenda.startsAt.getTime() >= now)
    .sort((a, b) => a.startsAt - b.startsAt)[0];

  if (!next) return { title: "", minutesLeft: -1 };

  return {
    title: next.title,
    minutesLeft: Math.ceil((next.startsAt.getTime() - now) / 60_000),
  };
}
