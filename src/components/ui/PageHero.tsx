export function PageHero({
  kicker,
  title,
  sub,
  children,
}: {
  kicker: string;
  title: React.ReactNode;
  sub?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pb-12 pt-10 min-[900px]:pb-14 min-[900px]:pt-36">
      <div className="relative mx-auto max-w-7xl px-5">
        <p className="font-latin mb-4 text-xs text-mute">{kicker}</p>
        <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-6xl">{title}</h1>
        {sub && <p className="mt-5 max-w-2xl leading-8 text-mute">{sub}</p>}
        {children}
      </div>
    </section>
  );
}
