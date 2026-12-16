export function LotusOrnament({ className = "h-8 w-28" }: { className?: string }) {
  return (
    <div className="flex items-center gap-3 text-[var(--green)]" aria-hidden="true">
      <span className="h-px flex-1 bg-[var(--accent-rule)]" />
      <svg
        viewBox="0 0 120 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={className}
      >
        <path d="M60 6C52 16 52 28 60 36C68 28 68 16 60 6Z" />
        <path d="M60 36C48 31 42 20 44 10C52 14 58 23 60 36Z" />
        <path d="M60 36C72 31 78 20 76 10C68 14 62 23 60 36Z" />
        <path d="M60 36C42 36 30 28 26 19C38 19 50 25 60 36Z" />
        <path d="M60 36C78 36 90 28 94 19C82 19 70 25 60 36Z" />
      </svg>
      <span className="h-px flex-1 bg-[var(--accent-rule)]" />
    </div>
  );
}
