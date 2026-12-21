export function Toast({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div className="animate-[toast-in_0.25s_ease-out] rounded-2xl bg-accent px-5 py-3 text-center text-sm font-bold text-accent-foreground shadow-xl shadow-black/20">
        {message}
      </div>
    </div>
  );
}
