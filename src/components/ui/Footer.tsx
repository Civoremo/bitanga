import { site } from "@/lib/site";

const socialLinks = [
  { label: "GitHub", href: site.social.github },
  { label: "LinkedIn", href: site.social.linkedin },
  { label: "X", href: site.social.x },
] as const;

/**
 * Contact footer on every page. It is dark in both themes, so it sets its
 * own focus and hover colours (`.site-footer` in `globals.css`).
 * "Start a project" in the header links here via `#contact`.
 */
export function Footer() {
  return (
    <footer id="contact" className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-copy">
            <p className="footer-eyebrow">Contact</p>
            <h2 className="footer-title">Hiring, or have a project in mind?</h2>
            <p className="footer-lede">
              Recruiters and clients reach the same inbox.
            </p>
          </div>
          <a href={`mailto:${site.email}`} className="footer-email">
            {site.email}
          </a>
        </div>

        <div className="footer-bottom">
          <p>&copy; {site.name}</p>
          <ul className="footer-social" aria-label="Social">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
