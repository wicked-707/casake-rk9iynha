import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Globe } from 'lucide-react';

import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';
import { MERU_AREAS } from '@/utils/areas';

const FOOTER_LINKS = {
  'Find Accommodation': [
    { to: '/listings?category=bedsitter', label: 'Bedsitters' },
    { to: '/listings?category=one-bedroom', label: 'One Bedrooms' },
    { to: '/listings?category=two-bedroom', label: 'Two Bedrooms' },
    { to: '/listings?category=hostel', label: 'Hostels' },
    { to: '/listings?category=hotel-room', label: 'Hotels' },
    { to: '/listings?category=airbnb', label: 'Short Stays' },
  ],
  'For Landlords': [
    { to: '/register?role=landlord', label: 'List Your Property' },
    { to: '/dashboard', label: 'Manage Listings' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/pricing', label: 'Pricing & Promotions' },
  ],
  Company: [
    { to: '/about', label: 'About KaaMeru' },
    { to: '/contact', label: 'Contact Us' },
    { to: '/privacy', label: 'Privacy Policy' },
    { to: '/terms', label: 'Terms of Service' },
  ],
};

const SOCIAL = [
  { icon: FaFacebook, href: 'https://facebook.com/kaameru', label: 'Facebook' },
  { icon: FaTwitter, href: 'https://twitter.com/kaameru', label: 'Twitter' },
  {
    icon: FaInstagram,
    href: 'https://instagram.com/kaameru',
    label: 'Instagram',
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const featuredAreas = MERU_AREAS.slice(0, 8);

  return (
    <footer className="bg-forest-600 text-cream-100 mt-auto">
      <div className="page-container py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 group mb-4">
              <div className="w-9 h-9 rounded-lg bg-terra-500 flex items-center justify-center">
                <MapPin size={18} className="text-white" />
              </div>
              <span className="font-display font-semibold text-2xl">
                Kaa<span className="text-terra-300">Meru</span>
              </span>
            </Link>

            <p className="text-cream-300 text-sm mb-6 max-w-xs">
              The easiest way to find houses, hostels, and accommodation across
              Meru County, Kenya.
            </p>

            {/* Contact */}
            <div className="flex flex-col gap-2 text-sm text-cream-300">
              <a href="tel:+254700000000" className="flex items-center gap-2">
                <Phone size={14} /> +254 700 000 000
              </a>
              <a
                href="mailto:hello@kaameru.co.ke"
                className="flex items-center gap-2"
              >
                <Mail size={14} /> hello@kaameru.co.ke
              </a>
              <span className="flex items-center gap-2">
                <MapPin size={14} /> Meru Town, Kenya
              </span>
            </div>

            {/* Social */}
            <div className="flex gap-3 mt-6">
              {SOCIAL.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-forest-500 flex items-center justify-center hover:bg-terra-500"
                >
                  <Icon size={16} className="text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="text-sm font-semibold uppercase mb-4">
                {heading}
              </h4>
              <ul className="flex flex-col gap-2">
                {links.map(({ to, label }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="text-sm text-cream-300 hover:text-terra-300"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Areas */}
        <div className="mt-12 pt-8 border-t border-forest-500">
          <div className="flex flex-wrap gap-3">
            {featuredAreas.map((area) => (
              <Link
                key={area.id}
                to={`/listings?area=${area.id}`}
                className="text-sm text-cream-300 hover:text-terra-300"
              >
                {area.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-forest-500 py-4 text-center text-xs text-cream-400">
        © {currentYear} KaaMeru. All rights reserved.
      </div>
    </footer>
  );
}
