export default function Loading() {
  return (
    <div
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
      aria-busy="true"
      aria-label="Loading page content"
    >
      <div className="h-3 w-28 rounded-[3px] bg-[var(--cream-soft)]" />
      <div className="mt-4 h-10 w-64 max-w-full rounded-[3px] bg-[var(--cream-soft)]" />
      <div className="mt-3 h-4 w-96 max-w-full rounded-[3px] bg-[var(--cream-soft)]" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-64 rounded-[3px] border hairline bg-[var(--cream-light)]" />
        <div className="h-64 rounded-[3px] border hairline bg-[var(--cream-light)]" />
        <div className="h-64 rounded-[3px] border hairline bg-[var(--cream-light)]" />
      </div>
    </div>
  );
}
