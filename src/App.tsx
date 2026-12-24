import { Header } from './components/Header';
import { ActivePhase } from './components/ActivePhase';
import { ProgressIndicator } from './components/ProgressIndicator';
import { UpcomingDeadlines } from './components/UpcomingDeadlines';
import { TelemetryPanel } from './components/TelemetryPanel';
import { Scanner } from './components/backgrounds/Scanner';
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
    <main className="relative w-screen h-screen editorial-mesh grid grid-cols-10 overflow-hidden">
      {/* Layer 1b: Right 30% Violet Architectural Background */}
      <div
        className="fixed inset-y-0 right-0 w-[30vw] violet-panel z-[1] pointer-events-none"
        aria-hidden="true"
      />

      {/* Layer 2: Subtle Interactive WebGL Scanner Texture */}
      <Scanner
        color1="#A9A0CC"
        color2="#BCA5F5"
        color3="#DCCFFF"
        lightMode={true}
        opacity={0.28}
        brightness={0.85}
        speed={0.12}
        sweepSpeed={0.045}
        sweepWidth={2.2}
        trail={0.4}
        scale={1.5}
        frequency={1.5}
        ripple={0.12}
        bandDensity={8}
        lineWidth={0.9}
        glow={0.15}
        scanDirection="vertical"
        colorSpread={0.12}
        vignette={0.25}
        scanline={false}
        grain={false}
        mouseInteraction={true}
        mouseMode="repel"
        mouseRadius={0.45}
        mouseStrength={0.75}
        clickEffect="ping"
        intro={false}
        dpr={0.75}
      />

      {/* Layer 3: Foreground Editorial Content */}
      <div className="relative z-10 col-span-7 h-full px-8 pt-5 pb-[var(--wallpaper-safe-bottom)] xl:px-12 xl:pt-7 2xl:px-16 2xl:pt-10 flex flex-col gap-3 xl:gap-5 2xl:gap-7 min-h-0">
        <Header schedule={schedule} status={status} isOnline={isOnline} />

        <div className="flex-1 flex flex-col justify-center min-h-0">
          <ActivePhase status={status} />
        </div>

        <div className="flex flex-col gap-3 xl:gap-4 2xl:gap-6 shrink-0 pb-2 xl:pb-3">
          <ProgressIndicator status={status} />
          <UpcomingDeadlines status={status} />
        </div>
      </div>

      <div className="relative z-10 col-span-3 h-full min-h-0">
        <TelemetryPanel schedule={schedule} status={status} />
      </div>
    </main>
  );
}

export default App;
