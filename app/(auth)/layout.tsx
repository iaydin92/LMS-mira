export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 md:px-8 md:py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(111,144,255,0.22),transparent_40%),radial-gradient(circle_at_85%_10%,rgba(126,201,255,0.2),transparent_35%),linear-gradient(180deg,#f4f8ff_0%,#f9fbff_55%,#f3f7ff_100%)]" />
      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center justify-center">
        {children}
      </div>
    </div>
  );
}
