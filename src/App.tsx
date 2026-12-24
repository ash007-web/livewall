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
      <div className="col-span-7 h-full px-8 pt-5 pb-[var(--wallpaper-safe-bottom)] xl:px-12 xl:pt-7 2xl:px-16 2xl:pt-10 flex flex-col gap-3 xl:gap-5 2xl:gap-7 min-h-0">
        <Header schedule={schedule} status={status} isOnline={isOnline} />

        <div className="flex-1 flex flex-col justify-center min-h-0">
          <ActivePhase status={status} />
        </div>

        <div className="flex flex-col gap-3 xl:gap-4 2xl:gap-6 shrink-0 pb-2 xl:pb-3">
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
