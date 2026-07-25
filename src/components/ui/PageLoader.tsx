export function PageLoader() {
  return (
    <div className="min-h-[60vh] w-full flex flex-col items-center justify-center">
      {/* Spinner ring */}
      <div className="relative w-16 h-16">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-4 border-[#E4983A]/20" />
        {/* Spinning arc */}
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#E4983A] animate-spin" />
        {/* Inner pulse dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-[#E4983A] animate-ping opacity-80" />
        </div>
      </div>

      {/* Brand text */}
      <p className="mt-5 text-sm font-semibold tracking-widest text-[#E4983A] uppercase animate-pulse">
        Loading…
      </p>
    </div>
  );
}
