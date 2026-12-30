import type { Metadata } from "next";
import { PageHead, countWord } from "@/components/ui/PageHead";
import { process as stages, services } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Services offered by Bitanga — interactive 3D & WebGL, web engineering, creative direction, and bespoke technical solutions.",
};

function moduleCode(index: number) {
  return `MOD-${String(index + 1).padStart(2, "0")}`;
}

export default function ServicesPage() {
  const noun = services.length === 1 ? "module" : "modules";

  return (
    <>
      <PageHead
        tag="Catalogue"
        caption={`${countWord(services.length)} ${noun}`}
        title="Services"
        intro="We partner across the full lifecycle — strategy, design, and engineering — to ship experiences that stand out and stand up in production."
      />

      <section className="modules" aria-label="Service modules">
        {services.map((service, index) => (
          <article key={service.slug} className="module screws">
            <p className="module-top">
              <span>{moduleCode(index)}</span>
              <span>{service.tagline}</span>
            </p>
            <h2 className="module-title">{service.title}</h2>
            <p className="module-desc">{service.description}</p>
            <ul className="module-list">
              {service.deliverables.map((item) => (
                <li key={item}>
                  <span className="module-bullet" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="process" aria-labelledby="process-title">
        <div className="process-inner">
          <div className="process-head">
            <p className="process-eyebrow">
              <span className="tag">How we work</span>
              <span className="process-rule" aria-hidden="true" />
            </p>
            <h2 id="process-title" className="section-title">
              A process built for clarity and momentum
            </h2>
          </div>
          <ol className="stages">
            {stages.map((stage) => (
              <li key={stage.step} className="stage">
                <div className="stage-marker" aria-hidden="true">
                  <span className="stage-dot" />
                  <span className="stage-line" />
                </div>
                <span className="stage-step">{stage.step}</span>
                <h3 className="stage-title">{stage.title}</h3>
                <p className="stage-desc">{stage.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
