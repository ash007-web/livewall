import { Header } from './components/Header';
import { ActivePhase } from './components/ActivePhase';
import { ProgressIndicator } from './components/ProgressIndicator';
import { UpcomingDeadlines } from './components/UpcomingDeadlines';
import { TelemetryPanel } from './components/TelemetryPanel';
import { useClock } from './hooks/useClock';
import { useSchedule } from './hooks/useSchedule';
import { useProjectStatus } from './hooks/useProjectStatus';
import { useVersionCheck } from './hooks/useVersionCheck';

export function App() {
  useVersionCheck();
  const now = useClock(1000);
  const { schedule, isOnline } = useSchedule();
  const status = useProjectStatus(schedule, now);

  return (
    <main className="w-screen h-screen editorial-mesh grid grid-cols-10 overflow-hidden">
      {/* LEFT SECTION — 70% Editorial Poster Composition */}
      <div className="col-span-7 h-full px-8 py-6 xl:px-12 xl:py-8 2xl:px-16 2xl:py-12 flex flex-col justify-between min-h-0">
        <Header schedule={schedule} status={status} isOnline={isOnline} />

        <ActivePhase status={status} />

        <div className="flex flex-col gap-4 xl:gap-5 shrink-0">
          <ProgressIndicator status={status} />
          <UpcomingDeadlines status={status} />
        </div>
      </div>

      {/* RIGHT SECTION — 30% Electric-Violet Architectural Panel */}
      <div className="col-span-3 h-full min-h-0">
        <TelemetryPanel schedule={schedule} status={status} />
      </div>
    </main>
  );
}

export default App;
