import { sections } from "~/data/kindness";
import { kindnessSponsorGroups } from "~/data/kindness-sponsors";
import { HopHeading, ShoutEyebrow } from "./ui";

export default function Sponsors() {
  const section = sections.sponsors;
  if (!section.show) return null;

  return (
    <section className="rk-sec rk-sponsors" id={section.id} aria-labelledby="rk-sponsors-heading">
      <div className="rk-sponsors__inner">
        <header className="rk-sponsors__header">
          <ShoutEyebrow>THE PEOPLE WHO MADE IT POSSIBLE</ShoutEyebrow>
          <HopHeading id="rk-sponsors-heading" lines={["SPONSORS & PARTNERS"]} />
          <p>Thanks to the people who kept tickets free, equipped teams to build and brought our communities together.</p>
        </header>
        {kindnessSponsorGroups.map((group) => (
          <section key={group.id} className="rk-sponsors__group" aria-labelledby={`rk-sponsors-${group.id}`}>
            <h3 id={`rk-sponsors-${group.id}`}>{group.title}</h3>
            <ul className="rk-sponsors__grid">
              {group.entries.map((sponsor) => (
                <li className="rk-sponsors__card" key={sponsor.name}>
                  <div className={sponsor.darkLogoField ? "rk-sponsors__logo rk-sponsors__logo--dark" : "rk-sponsors__logo"}>
                    <img src={sponsor.logo} loading="lazy" decoding="async" alt="" />
                  </div>
                  <h4><a href={sponsor.url}>{sponsor.name}</a></h4>
                  <p>{sponsor.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
