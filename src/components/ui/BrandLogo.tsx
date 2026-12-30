import { cn } from "@/lib/utils";
import {
  ANGA_PATH,
  BIT_OUTLINE_PATH,
  BIT_PATH,
  BRAND_VIEWBOX,
  STUDIO_PATH,
} from "./brandLogoPaths";

type BrandLogoProps = {
  /** Accessible name. Leave out when the logo is decorative. */
  title?: string;
  className?: string;
};

/**
 * Inline Bitanga Studio logo, traced from the master artwork by
 * `tools/brand/build_logo.py`.
 *
 * "Bit" and "Studio" are solid orange (`--logo-orange`). "anga" (and the
 * optional outline around "Bit", off by default) uses `--logo-line`: slate
 * in the light theme, white in the dark theme. Being inline, it follows the
 * theme with no second image request and no flash. Styles are in
 * `globals.css` (`.brand-logo*`).
 *
 * Without `title` it is hidden from assistive technology, so the element
 * around it (a link, say) must carry the name.
 */
export function BrandLogo({ title, className }: BrandLogoProps) {
  const a11y = title
    ? ({ role: "img", "aria-label": title } as const)
    : ({ "aria-hidden": true } as const);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={BRAND_VIEWBOX}
      focusable="false"
      className={cn("brand-logo", className)}
      {...a11y}
    >
      {title ? <title>{title}</title> : null}
      <path className="brand-logo-orange" d={BIT_PATH} />
      {BIT_OUTLINE_PATH ? (
        <path className="brand-logo-line" d={BIT_OUTLINE_PATH} />
      ) : null}
      <path className="brand-logo-line" d={ANGA_PATH} />
      <path className="brand-logo-orange" d={STUDIO_PATH} />
    </svg>
  );
}
