import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import HomeHeader from '../Home/HomeHeader';
import HomeFooter from '../Home/HomeFooter';
import '../Home/Home.css';
import './BookingPartnersPage.css';

const supportPhone = '8600021234';
const whatsappNumber = '918600021234';
const supportEmail = 'support@bookmyvilla.in';

const branches = [
  {
    id: 'lonavala',
    name: 'Lonavala Branch',
    city: 'Lonavala',
    region: 'LONAVALA & KHANDALA',
    shortAddress: 'Gold Valley, Tungarli',
    address: 'Gold Leaf Society, Gold Valley, Sector A/D, Tungarli, Villa No. A/D-34, Lonavala, Maval, Maharashtra 410403',
    mapQuery: 'Gold Leaf Society, Gold Valley Sector A/D, Tungarli, Villa A/D-34, Lonavala, Maharashtra 410403',
    hours: 'Open Daily · 9:00 AM – 8:30 PM',
    services: ['On-ground villa assistance', 'Group & event planning', 'Check-in support'],
    icon: 'fa-mountain-sun',
  },
  {
    id: 'mahabaleshwar',
    name: 'Mahabaleshwar Branch',
    city: 'Mahabaleshwar',
    region: 'MAHABALESHWAR & PANCHGANI',
    shortAddress: 'Gulmohar City, Metgutad',
    address: 'Row Houses A-C 12, Gulmohar City, Panchgani - Mahabaleshwar Road, Post Metgutad, Mahabaleshwar, Maharashtra 412806',
    mapQuery: 'Row Houses A-C 12, Gulmohar City, Panchgani Mahabaleshwar Road, Metgutad, Maharashtra 412806',
    hours: 'Open Daily · 9:00 AM – 8:30 PM',
    services: ['Local villa walkthroughs', 'Custom stay packages', '24x7 guest desk'],
    icon: 'fa-tree',
  },
];

const partnerAreas = [
  { name: 'Hinjewadi', zone: 'West Pune' },
  { name: 'Baner', zone: 'West Pune' },
  { name: 'Kothrud', zone: 'West-Central' },
  { name: 'Katraj', zone: 'South Pune' },
  { name: 'Shivajinagar', zone: 'Central Pune' },
  { name: 'Nigdi', zone: 'PCMC' },
  { name: 'Bhosari', zone: 'PCMC' },
  { name: 'Sangamwadi', zone: 'Central Pune' },
  { name: 'Yerwada', zone: 'East Pune' },
  { name: 'Chandan Nagar Bypass', zone: 'East Pune' },
  { name: 'Wagholi', zone: 'East Pune' },
  { name: 'Shikrapur', zone: 'Pune-Nagar Rd' },
];

const BookingPartnersPage = () => {
  const [areaSearch, setAreaSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState(partnerAreas[0].name);
  const [copiedBranchId, setCopiedBranchId] = useState('');

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const filteredAreas = useMemo(() => {
    const q = areaSearch.trim().toLowerCase();
    if (!q) return partnerAreas;
    return partnerAreas.filter(
      (a) => a.name.toLowerCase().includes(q) || a.zone.toLowerCase().includes(q)
    );
  }, [areaSearch]);

  const handleCopyAddress = async (branch) => {
    try {
      await navigator.clipboard.writeText(branch.address);
      setCopiedBranchId(branch.id);
      setTimeout(() => setCopiedBranchId(''), 2200);
    } catch {
      setCopiedBranchId('');
    }
  };

  const whatsappUrlForArea = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi BookMyVilla, I am near ${selectedArea}, Pune and would like to connect with the nearest authorized booking partner.`
  )}`;

  const generalWhatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hi BookMyVilla Support, I would like assistance with booking a luxury villa.'
  )}`;

  return (
    <div className="hp-root bp-page">
      <HomeHeader />
      <main>
        {/* HERO SECTION */}
        <section className="bp-hero" aria-labelledby="bp-title">
          <div className="bp-hero-orbit bp-hero-orbit-one" aria-hidden="true" />
          <div className="bp-hero-orbit bp-hero-orbit-two" aria-hidden="true" />
          <div className="hp-container bp-hero-inner">
            <div className="bp-hero-copy">
              <p className="bp-eyebrow">
                <i className="fa-solid fa-location-dot" aria-hidden="true" /> LOCAL SUPPORT, WHERE YOU NEED IT
              </p>
              <h1 id="bp-title">
                Book with a<br />
                <span>trusted local team.</span>
              </h1>
              <p className="bp-hero-description">
                Visit our on-ground branches in Lonavala and Mahabaleshwar, or connect with an authorized BookMyVilla booking partner across 12 Pune neighborhoods.
              </p>
              <div className="bp-hero-actions">
                <a className="bp-button bp-button-gold" href={`tel:+91${supportPhone}`}>
                  <i className="fa-solid fa-phone" aria-hidden="true" /> Call +91 {supportPhone}
                </a>
                <a
                  className="bp-button bp-button-whatsapp"
                  href={generalWhatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Chat on WhatsApp
                </a>
                <a className="bp-button bp-button-outline" href={`mailto:${supportEmail}`}>
                  <i className="fa-regular fa-envelope" aria-hidden="true" /> Email Support
                </a>
              </div>
              <div className="bp-hero-badges">
                <span><i className="fa-solid fa-shield-halved" aria-hidden="true" /> Verified Local Offices</span>
                <span><i className="fa-solid fa-clock" aria-hidden="true" /> Daily 9:00 AM – 9:00 PM</span>
                <span><i className="fa-solid fa-handshake" aria-hidden="true" /> Zero Hidden Fees</span>
              </div>
            </div>

            <aside className="bp-contact-card" aria-label="Booking support contact details">
              <div className="bp-contact-card-head">
                <div className="bp-contact-card-icon">
                  <i className="fa-solid fa-headset" aria-hidden="true" />
                </div>
                <span className="bp-live-pill">
                  <span className="bp-live-dot" aria-hidden="true" /> Direct Desk
                </span>
              </div>
              <p className="bp-card-kicker">BOOKING SUPPORT</p>
              <h2>We’re here to help.</h2>
              <p>Questions about villa availability, custom packages, or a local partner? Reach our team directly.</p>

              <div className="bp-contact-lines">
                <a href={`tel:+91${supportPhone}`} className="bp-contact-line">
                  <i className="fa-solid fa-phone" aria-hidden="true" />
                  <span>
                    <small>24x7 Helpline</small>
                    <strong>+91 {supportPhone}</strong>
                  </span>
                  <i className="fa-solid fa-arrow-up-right-from-square bp-contact-arrow" aria-hidden="true" />
                </a>

                <a
                  href={generalWhatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bp-contact-line is-whatsapp"
                >
                  <i className="fa-brands fa-whatsapp" aria-hidden="true" />
                  <span>
                    <small>WhatsApp Concierge</small>
                    <strong>Instant Chat Support</strong>
                  </span>
                  <i className="fa-solid fa-arrow-up-right-from-square bp-contact-arrow" aria-hidden="true" />
                </a>

                <a href={`mailto:${supportEmail}`} className="bp-contact-line">
                  <i className="fa-regular fa-envelope" aria-hidden="true" />
                  <span>
                    <small>Official Email</small>
                    <strong>{supportEmail}</strong>
                  </span>
                  <i className="fa-solid fa-arrow-up-right-from-square bp-contact-arrow" aria-hidden="true" />
                </a>
              </div>

              <div className="bp-contact-foot">
                <i className="fa-solid fa-circle-check" aria-hidden="true" /> Official contact details verified by BookMyVilla
              </div>
            </aside>
          </div>
          <div className="bp-hero-bottom" aria-hidden="true">
            <span><i className="fa-solid fa-compass" /> LOCAL KNOWLEDGE</span>
            <span className="bp-dot" />
            <span><i className="fa-solid fa-user-check" /> PERSONAL SUPPORT</span>
            <span className="bp-dot" />
            <span><i className="fa-solid fa-bolt" /> FASTER ENQUIRIES</span>
          </div>
        </section>

        {/* BRANCHES SECTION */}
        <section className="bp-branches bp-section" aria-labelledby="bp-branches-title">
          <div className="hp-container">
            <div className="bp-section-heading">
              <div>
                <p className="bp-overline">VISIT A BRANCH</p>
                <h2 id="bp-branches-title">Local teams in the hills.</h2>
              </div>
              <p>Walk into our hill-station branches for curated villa recommendations, site assistance, and local travel help.</p>
            </div>

            <div className="bp-branch-grid">
              {branches.map((branch) => {
                const isCopied = copiedBranchId === branch.id;
                const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.mapQuery)}`;
                return (
                  <article className="bp-branch-card" key={branch.id}>
                    <div className="bp-branch-topline">
                      <span className="bp-branch-icon">
                        <i className={`fa-solid ${branch.icon}`} aria-hidden="true" />
                      </span>
                      <div className="bp-branch-badges">
                        <span className="bp-branch-label">
                          <i className="fa-solid fa-circle-check" aria-hidden="true" /> OFFICIAL BRANCH
                        </span>
                      </div>
                    </div>

                    <p className="bp-branch-region">{branch.region}</p>
                    <h3>{branch.city}</h3>
                    <p className="bp-branch-short">
                      <span>{branch.shortAddress}</span>
                      <span className="bp-branch-hours">
                        <i className="fa-regular fa-clock" aria-hidden="true" /> {branch.hours}
                      </span>
                    </p>

                    <div className="bp-branch-services">
                      {branch.services.map((srv) => (
                        <span key={srv} className="bp-service-tag">
                          <i className="fa-solid fa-check" aria-hidden="true" /> {srv}
                        </span>
                      ))}
                    </div>

                    <div className="bp-branch-address">
                      <i className="fa-solid fa-location-dot" aria-hidden="true" />
                      <address>{branch.address}</address>
                    </div>

                    <div className="bp-branch-actions">
                      <a
                        className="bp-branch-btn bp-branch-btn-primary"
                        href={mapHref}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <i className="fa-solid fa-diamond-turn-right" aria-hidden="true" /> Get Directions
                      </a>
                      <button
                        type="button"
                        className={`bp-branch-btn bp-branch-btn-secondary ${isCopied ? 'is-copied' : ''}`}
                        onClick={() => handleCopyAddress(branch)}
                      >
                        <i className={`fa-solid ${isCopied ? 'fa-check' : 'fa-copy'}`} aria-hidden="true" />{' '}
                        {isCopied ? 'Copied!' : 'Copy Address'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* PUNE PARTNER NETWORK SECTION */}
        <section className="bp-partners bp-section" aria-labelledby="bp-partners-title">
          <div className="hp-container bp-partners-layout">
            <div className="bp-partners-copy">
              <p className="bp-overline">PUNE BOOKING NETWORK</p>
              <h2 id="bp-partners-title">An authorized partner, closer to you.</h2>
              <p>
                Select your neighborhood in Pune to connect with an authorized BookMyVilla booking partner. Our team will share the exact partner location and assist with your reservation.
              </p>

              {/* Selected Area Action Box */}
              <div className="bp-selected-partner-box">
                <div className="bp-selected-badge">SELECTED AREA</div>
                <div className="bp-selected-row">
                  <i className="fa-solid fa-location-crosshairs" aria-hidden="true" />
                  <div>
                    <strong>{selectedArea}, Pune</strong>
                    <span>Authorized Booking Partner Point Available</span>
                  </div>
                </div>
                <div className="bp-selected-actions">
                  <a className="bp-button bp-button-dark" href={`tel:+91${supportPhone}`}>
                    <i className="fa-solid fa-phone" aria-hidden="true" /> Call for {selectedArea} Partner
                  </a>
                  <a
                    className="bp-button bp-button-whatsapp-outline"
                    href={whatsappUrlForArea}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="fa-brands fa-whatsapp" aria-hidden="true" /> WhatsApp
                  </a>
                </div>
              </div>

              <p className="bp-partner-note">
                <i className="fa-solid fa-circle-info" aria-hidden="true" /> For security and verified service, our support desk confirms the exact partner office address over call or WhatsApp before your visit.
              </p>
            </div>

            <div className="bp-area-panel">
              <div className="bp-area-panel-head">
                <span><i className="fa-solid fa-map-location-dot" aria-hidden="true" /></span>
                <div>
                  <strong>Pune &amp; Nearby Areas</strong>
                  <small>Tap your area to connect with a local partner</small>
                </div>
                <b>{partnerAreas.length}</b>
              </div>

              <div className="bp-area-search-wrap">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search Pune area (e.g. Baner, Hinjewadi, Kothrud)..."
                  value={areaSearch}
                  onChange={(e) => setAreaSearch(e.target.value)}
                  aria-label="Search Pune booking partner areas"
                />
                {areaSearch && (
                  <button
                    type="button"
                    className="bp-area-clear"
                    onClick={() => setAreaSearch('')}
                    aria-label="Clear search"
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true" />
                  </button>
                )}
              </div>

              {filteredAreas.length === 0 ? (
                <div className="bp-area-empty">
                  <p>No area matching “{areaSearch}”. Call our helpline and we’ll find the closest partner to you.</p>
                </div>
              ) : (
                <ul className="bp-area-list" role="listbox" aria-label="Pune booking partner areas">
                  {filteredAreas.map((area, index) => {
                    const isSelected = selectedArea === area.name;
                    return (
                      <li key={area.name}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`bp-area-btn ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => setSelectedArea(area.name)}
                        >
                          <span className="bp-area-number">{String(index + 1).padStart(2, '0')}</span>
                          <span className="bp-area-name-wrap">
                            <strong>{area.name}</strong>
                            <small>{area.zone}</small>
                          </span>
                          <i
                            className={`fa-solid ${isSelected ? 'fa-circle-check' : 'fa-chevron-right'}`}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="bp-area-panel-foot">
                <i className="fa-solid fa-headset" aria-hidden="true" />
                <span>
                  Not sure which partner is closest?{' '}
                  <a href={`tel:+91${supportPhone}`}>Call +91 {supportPhone}</a> or{' '}
                  <a href={whatsappUrlForArea} target="_blank" rel="noreferrer">WhatsApp us</a>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CONFIDENCE STRIP */}
        <section className="bp-confidence" aria-label="Booking with confidence">
          <div className="hp-container bp-confidence-inner">
            <div className="bp-confidence-intro">
              <p className="bp-overline">BOOK WITH CONFIDENCE</p>
              <h2>A real team, within reach.</h2>
            </div>
            <div className="bp-confidence-point">
              <span><i className="fa-solid fa-comments" aria-hidden="true" /></span>
              <div>
                <strong>Speak to a real person</strong>
                <p>Reach our villa specialists by phone, WhatsApp, or email.</p>
              </div>
            </div>
            <div className="bp-confidence-point">
              <span><i className="fa-solid fa-map-location-dot" aria-hidden="true" /></span>
              <div>
                <strong>Verified hill offices</strong>
                <p>Visit our Lonavala or Mahabaleshwar branches anytime.</p>
              </div>
            </div>
            <div className="bp-confidence-point">
              <span><i className="fa-solid fa-handshake-angle" aria-hidden="true" /></span>
              <div>
                <strong>Guided partner visits</strong>
                <p>We confirm your nearest Pune partner point before you visit.</p>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="bp-bottom-cta" aria-labelledby="bp-cta-title">
          <div className="hp-container bp-bottom-cta-inner">
            <div>
              <p className="bp-overline">YOUR NEXT GETAWAY STARTS HERE</p>
              <h2 id="bp-cta-title">
                Found your local contact?<br />
                <span>Now find your stay.</span>
              </h2>
            </div>
            <Link to="/explore" className="bp-button bp-button-gold">
              Explore Luxury Stays <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
};

export default BookingPartnersPage;
