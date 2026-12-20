import type { Metadata } from 'next';
import { ContactForm } from '@/components/Common/ContactForm';
import { WhatsAppIcon } from '@/components/Common/Icons';
import { PageHeading } from '@/components/Common/PageHeading';
import { whatsappLink } from '@/lib/contact';

export const metadata: Metadata = { title: 'Contact us' };
const MAP = 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d13608.10518666037!2d74.374801!3d31.495961!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391905c6901c24ab%3A0x32900f3ceec28793!2sFurniture%20City!5e0!3m2!1sen!2s!4v1685690662255!5m2!1sen!2s';

export default function Contact() {
  return (
    <><PageHeading title="Contact us" /><div className="wrap page split"><section><h2>Send us a message</h2><ContactForm idPrefix="contact" /></section>
        <aside className="box"><h2>Visit or call</h2><p>E 27 C, Walton Road, Defence Chowk, Lahore Cantt, Punjab, Pakistan</p><p><strong>M. Haziq Tariq</strong><br /><a href="tel:+923099911144">0309-9911144</a></p><p><strong>M. Tariq Zahoor</strong><br /><a href="tel:+923334314464">0333-4314464</a></p><p><strong>Store phone</strong><br /><a href="tel:+924236654617">+92 42 36654617</a></p><a className="btn is-wa" href={whatsappLink('Hello Furniture City, I have a question.')} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Chat on WhatsApp</a></aside></div>
      <iframe className="map" title="Furniture City on Google Maps" src={MAP} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" /></>
  );
}
