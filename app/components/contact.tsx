import SectionMark from './section-mark';
import SplitReveal from './split-reveal';
import Words from './words';
import { CONTACT_LINKS } from '@/lib/contact';
import { PERSON } from '@/lib/site';

const href = (label: string) => CONTACT_LINKS.find((l) => l.label === label)!.href;
const EMAIL = href('Email');

const LINKS = [
  { label: 'GitHub', href: href('GitHub') },
  { label: 'LinkedIn', href: href('LinkedIn') },
  { label: 'WhatsApp', href: 'https://wa.me/9647777665783' },
  { label: '+964 777 766 5783', href: href('Phone') },
];

/** The page ends at the gate, with the invitation in its opening. */
export default function Contact() {
  return (
    <section id="contact" className="contact" data-scene="gate">
      <div className="contact-gate" data-box>
        <div className="contact-opening">
          <SectionMark no={6} label="Contact" />
          <SplitReveal className="title" text="Let's work *together*" />
          <p><Words text="Open to front-end and full stack roles, remote or on-site. Send me a message and I will reply within a day." /></p>
          <a href={EMAIL} className="btn btn-gold contact-email" data-magnetic>{EMAIL.replace('mailto:', '')}</a>
          <nav id="keep-in-touch" aria-label="Other contact links" className="contact-links">
            {LINKS.map((l) => (
              <a key={l.label} className="textlink" href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel={l.href.startsWith('http') ? 'noreferrer' : undefined}>{l.label}</a>
            ))}
          </nav>
          <p className="contact-sign">© 2026 {PERSON.name}, <span lang="ar" dir="rtl">{PERSON.nameAr}</span></p>
        </div>
      </div>
    </section>
  );
}
