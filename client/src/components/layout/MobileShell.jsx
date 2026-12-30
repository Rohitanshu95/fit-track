import BottomNav from './BottomNav.jsx';

export default function MobileShell({ children, hideNav = false }) {
  return (
    <div className="min-h-dvh w-full max-w-[480px] mx-auto bg-obsidian border-x border-white/[0.06] flex flex-col relative">
      <main className={`flex-1 ${hideNav ? '' : 'pb-24'}`}>{children}</main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
