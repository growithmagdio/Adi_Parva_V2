import * as React from 'react';

interface KolamDividerProps {
  className?: string;
}

/** Thin gold rule with a diamond in the middle. */
export function KolamDivider({ className = '' }: KolamDividerProps) {
  return (
    <div className={`flex items-center justify-center gap-3 w-full max-w-[220px] mx-auto ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C8923A]" />
      <span className="w-1 h-1 rotate-45 bg-[#C8923A]" />
      <span className="w-2 h-2 rotate-45 border border-[#C8923A]" />
      <span className="w-1 h-1 rotate-45 bg-[#C8923A]" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C8923A]" />
    </div>
  );
}
