import { initials } from "../../lib/format";

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base"
};

const Avatar = ({ name = "", src, size = "md", className = "" }) => {
  const base = `${SIZES[size]} shrink-0 rounded-full object-cover ring-2 ring-line ${className}`;

  if (src) {
    return <img src={src} alt={name} className={base} loading="lazy" />;
  }

  return (
    <span
      className={`${base} grid place-items-center bg-gradient-to-br from-brand to-accent font-bold text-white`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
};

export default Avatar;
