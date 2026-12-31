import { getAgendas, pickNext } from "../lib/agenda";

export const dynamic = "force-dynamic";

const NOTIFY_MINUTES = 15;

export default async function Home() {
  const agendas = await getAgendas();
  const next = pickNext(agendas);
  const showNotif = next.minutesLeft >= 0 && next.minutesLeft <= NOTIFY_MINUTES;

  return (
    <main>
      <h1>Study Buddy</h1>

      <h2>Tampilan di OLED</h2>
      <div className="oled">
        <strong>{showNotif ? `${next.minutesLeft} menit` : "Aman"}</strong>
        <span>{showNotif ? next.title : "Belum ada agenda"}</span>
      </div>

      <h2>Agenda</h2>
      <ul>
        {agendas.map((agenda) => (
          <li key={agenda.title}>
            {agenda.title}, {pickNext([agenda]).minutesLeft} menit lagi
          </li>
        ))}
      </ul>
    </main>
  );
}
