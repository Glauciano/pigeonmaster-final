type Props = {
  size?: number;
  withTile?: boolean;
  className?: string;
  interactive?: boolean;
};

export function PigeonLogo({
  size = 64,
  withTile = true,
  className = "",
  interactive = true,
}: Props) {
  const bird = (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className={withTile ? "" : className}
    >
      <path d="M14 40 L8 46 L14 44 L10 50 L18 46 Z" fill="#0a0f1c" />
      <path
        d="M16 38 C16 26 26 18 38 20 C50 22 54 32 50 42 C46 50 34 52 24 50 C18 48 16 44 16 38 Z"
        fill="#0a0f1c"
      />
      <circle cx="42" cy="26" r="9" fill="#0a0f1c" />
      <path d="M50 25 L58 27 L50 30 Z" fill="#0a0f1c" />
      <circle cx="44" cy="25" r="1.6" fill="#f5b50a" />
      <path
        className={interactive ? "wing" : ""}
        d="M26 32 C30 28 38 28 42 34 C40 40 32 42 26 40 C24 38 24 34 26 32 Z"
        fill="#1a2438"
        stroke="#f5b50a"
        strokeWidth="1"
      />
    </svg>
  );

  if (!withTile) return bird;

  return (
    <div
      className={`group relative inline-flex items-center justify-center rounded-2xl bg-gold-400 shadow-[0_10px_30px_-10px_rgba(245,181,10,0.55)] ${interactive ? "bob" : ""} ${className}`}
      style={{ width: size, height: size }}
    >
      {bird}
    </div>
  );
}