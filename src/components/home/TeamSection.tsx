import { teamPoints } from "@/lib/home";

/** "What it does for your team": four outcome cards. */
export function TeamSection() {
  return (
    <section aria-labelledby="team-title" className="team">
      <div className="team-inner">
        <div className="team-head">
          <span className="team-eyebrow">What it does for your team</span>
          <h2 id="team-title" className="section-title">
            A project your team understands, and can keep building
          </h2>
        </div>
        <div className="team-grid">
          {teamPoints.map((point) => (
            <div key={point.title} className="team-card">
              <span className="team-label">{point.label}</span>
              <h3 className="team-card-title">{point.title}</h3>
              <p className="team-card-body">{point.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
