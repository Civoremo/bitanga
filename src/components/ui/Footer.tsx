import { site } from "@/lib/site";
import { BrandLogo } from "./BrandLogo";

const socialLinks = [
  ...site.social.github,
  { label: "LinkedIn", href: site.social.linkedin },
] as const;

/**
 * Site footer on every page. It is dark in both themes, so it sets its
 * own focus and hover colours (`.site-footer` in `globals.css`), and the
 * logo's line colour (white). The logo is decorative: the © line names it.
 */
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-bottom">
          <div className="footer-brand">
            <BrandLogo className="footer-logo" />
            <p className="footer-copy-line">&copy; {site.legalName}</p>
          </div>
          <ul className="footer-social" aria-label="Social">
            {socialLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
