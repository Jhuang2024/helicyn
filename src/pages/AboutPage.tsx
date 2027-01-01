import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import '@/styles/marketing.css';
import '@/styles/marketing-public.css';
import '@/styles/about.css';

type Founder = {
  name: string;
  role: string;
  portrait?: string;
  linkedin?: string;
};

const founders: Founder[] = [
  { name: 'Jerry Huang', role: 'Founder & CEO', portrait: '/images/team/jerry-huang.webp', linkedin: 'https://www.linkedin.com/in/jerryhuang08/' },
  { name: 'Guannan Du', role: 'Co-founder', portrait: '/images/team/guannan-du.webp', linkedin: 'https://www.linkedin.com/in/guannan-du-5a7a45305' },
  { name: 'Xingrui Chen', role: 'Co-founder', portrait: '/images/team/xingrui-chen.webp', linkedin: 'https://www.linkedin.com/in/xingruichen2' },
  { name: 'Sangyun Shin', role: 'Co-founder', portrait: '/images/team/sangyun-shin.webp' },
];

const milestones = [
  { name: 'Axiom 0.5', detail: 'The initial generation of our predictive model.' },
  { name: 'Axiom 1.0', detail: 'Further development of workload prediction and scheduling capabilities.' },
  { name: 'Axiom 1.5', detail: 'Expanded workload coverage and offline model validation. Released December 2026.', href: '/model-validation' },
  { name: 'Axiom 1.5 PRO', detail: 'Brought multi-site placement to the control plane in January 2027.', href: '/control-plane' },
];

export default function AboutPage() {
  return (
    <div className="page marketing marketing-public about-page">
      <Seo
        title="About Helicyn | Founders and Company History"
        description="Meet the founding team behind Helicyn and explore the development of the Axiom model."
        canonicalPath="/about"
        twitterCard
      />

      <section className="marketing-container about-intro" aria-labelledby="about-heading">
        <div className="about-intro__heading">
          <p className="marketing-kicker">Our story</p>
          <h1 id="about-heading">About Helicyn.</h1>
        </div>
        <div className="marketing-prose about-intro__copy">
          <p>Helicyn started in May 2026 with research into how compute, power and cooling could be managed together rather than in isolation.</p>
          <p>That work developed into a company focused on bringing intelligent optimization to AI infrastructure. Today, our founding team is advancing the Axiom model and working toward validation with data center operators.</p>
        </div>
      </section>

      <section className="marketing-container about-section" aria-labelledby="founders-heading">
        <h2 id="founders-heading">Our founders.</h2>
        <div className="about-founders">
          {founders.map(founder => (
            <article className="about-founder" key={founder.name}>
              <div className="about-founder__portrait">
                {founder.portrait && <img src={founder.portrait} alt={founder.name} width="800" height="800" loading="lazy" decoding="async" />}
              </div>
              <div className="about-founder__body">
                <h3>{founder.name}</h3>
                <p>{founder.role}</p>
                {founder.linkedin && (
                  <a href={founder.linkedin} target="_blank" rel="noopener noreferrer" aria-label={founder.name + ' on LinkedIn'}>
                    LinkedIn <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-container about-section about-history" aria-labelledby="history-heading">
        <h2 id="history-heading">Our progress.</h2>
        <ol className="about-milestones">
          {milestones.map(milestone => (
            <li key={milestone.name}>
              <h3>{milestone.name}</h3>
              <p>{milestone.detail}</p>
              {milestone.href && <Link to={milestone.href}>{milestone.href === '/control-plane' ? 'Open control plane' : 'View validation'} <span aria-hidden="true">↗</span></Link>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
