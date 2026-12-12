import { Link } from "react-router-dom";

type BrandLogoProps = {
  to?: string;
  showWordmark?: boolean;
  size?: number;
  className?: string;
};

export function BrandLogo({
  to,
  showWordmark = true,
  size = 40,
  className = "",
}: BrandLogoProps) {
  const mark = (
    <img
      className="brand-logo-mark"
      src="/logo.png?v=3"
      alt=""
      width={size}
      height={size}
      decoding="async"
    />
  );

  const content = (
    <span
      className={`brand-logo ${className}`.trim()}
      style={{ ["--logo-size" as string]: `${size}px` }}
    >
      {mark}
      {showWordmark ? (
        <span className="brand-logo-text">SUMUDO 27</span>
      ) : null}
    </span>
  );

  if (to) {
    return (
      <Link to={to} className="brand-logo-link" aria-label="Sumudo27 home">
        {content}
      </Link>
    );
  }

  return content;
}
