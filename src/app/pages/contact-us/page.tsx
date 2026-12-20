import type { Metadata } from 'next';
import { ContactForm } from '@/components/Common/ContactForm';
import { PageHeading } from '@/components/Common/PageHeading';

export const metadata: Metadata = { title: 'Contact Us' };
const MAP = 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d13608.10518666037!2d74.374801!3d31.495961!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391905c6901c24ab%3A0x32900f3ceec28793!2sFurniture%20City!5e0!3m2!1sen!2s!4v1685690662255!5m2!1sen!2s';

export default function Contact() {
  return (
    <>
      <PageHeading title="Contact Us" />
      <div className="shopify-section nt_section type_custom_html"><div className="nt_full"><div className="code_setting"><iframe title="Furniture City on Google Maps" src={MAP} width="100%" height="450" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div></div></div>
      <div className="shopify-section"><div className="container mt__100 mb__100"><div className="row fl_center">
        <div className="contact-form col-12 col-md-6 mb__20"><h3 className="mb__20">DROP US A LINE</h3><ContactForm idPrefix="contact" /></div>
        <div className="contact-content col-12 col-md-6"><p><strong>Address:</strong> E 27 C, Walton Road Defence Chowk Lahore Cantt&nbsp; Punjab&nbsp; Pakistan</p><p>&nbsp;</p><p>M. Tariq Zahoor</p><p>Mob: 0333-4314464</p><p>&nbsp;</p><p>M. Haziq Tariq</p><p>Mob: 0309-9911144</p><p>Ph: +92 - 42 - 36654617</p></div>
      </div></div></div>
    </>
  );
}
