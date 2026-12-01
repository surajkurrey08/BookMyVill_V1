import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { setStructuredData, updateSeoMetadata } from '../../utils/seoMetadata';
import Gallery from './Gallery';
import PropertyMap from './PropertyMap';
import { Amenity, Breadcrumb, DateGuestFields, FlowShell, Notice, addDays, bookingApi, fallbackPhotos, icon, propertyPhotos, queryFor, rupees, today, token, useProperty } from './shared';

// Blue tick: verified by BookMyVilla (managed villas, or owners Admin has verified).
export function VerifiedTick() {
  return <span className="bf-verified" title="Verified by BookMyVilla" aria-label="Verified by BookMyVilla">{icon('circle-check')}<span>Verified</span></span>;
}

export default function PropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { property, loading, error, bookable } = useProperty(id);
  const [search, setSearch] = useState(() => ({
    checkIn: params.get('checkIn') || addDays(today(), 1),
    checkOut: params.get('checkOut') || addDays(today(), 3),
    guests: Math.max(1, Number(params.get('guests')) || 2)
  }));
  const [rooms, setRooms] = useState([]);
  const [roomError, setRoomError] = useState('');
  const [activeTab, setActiveTab] = useState('Overview');
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bookmyvilla-explore-favorites') || '[]').some(value => String(value) === String(id));
    } catch {
      return false;
    }
  });
  const [copied, setCopied] = useState(false);
  const photos = propertyPhotos(property);
  const amenities = Array.isArray(property?.amenities) ? property.amenities : [];

  // Booking & 4-option payment plan state
  const [paymentPlan, setPaymentPlan] = useState('full'); // 'full' | 'half' | 'token' | 'on_location'
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const nights = Math.max(1, Math.round((new Date(`${search.checkOut}T12:00:00`) - new Date(`${search.checkIn}T12:00:00`)) / 86400000) || 1);

  useEffect(() => {
    if (!property) return;

    const location = property.location || 'Maharashtra';
    const propertyName = property.name || 'Villa';
    const description = `Book ${propertyName} in ${location}. Choose full, 50%, 10% token, or pay on location with BookMyVilla.`;

    updateSeoMetadata({
      title: `${propertyName} in ${location} | BookMyVilla`,
      description,
      canonicalUrl: `https://bookmyvilla.online/property/${encodeURIComponent(id)}`,
      shouldIndex: true
    });
  }, [id, property]);

  // Rich-result data for Google.
  useEffect(() => {
    if (!property?.name) return undefined;
    const images = propertyPhotos(property).filter(src => /^https?:\/\//.test(src)).slice(0, 5);
    const hasCoords = Number.isFinite(Number(property.coordinates?.lat)) && Number.isFinite(Number(property.coordinates?.lng));
    setStructuredData('villa', {
      '@context': 'https://schema.org',
      '@type': 'LodgingBusiness',
      name: property.name,
      url: `https://bookmyvilla.online/property/${encodeURIComponent(id)}`,
      ...(property.description && { description: property.description }),
      ...(images.length && { image: images }),
      address: { '@type': 'PostalAddress', addressLocality: property.location || 'Maharashtra', addressRegion: 'Maharashtra', addressCountry: 'IN' },
      ...(hasCoords && { geo: { '@type': 'GeoCoordinates', latitude: Number(property.coordinates.lat), longitude: Number(property.coordinates.lng) } }),
      ...(Array.isArray(property.amenities) && property.amenities.length && { amenityFeature: property.amenities.slice(0, 20).map(name => ({ '@type': 'LocationFeatureSpecification', name, value: true })) }),
      ...(Number(property.rating) > 0 && Number(property.reviewsCount) > 0 && { aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(property.rating), reviewCount: Number(property.reviewsCount) } })
    });
    return () => setStructuredData('villa', null);
  }, [id, property]);

  const unit = rooms.length >= 1 ? rooms[0] : (property ? {
    _id: property._id || property.id || `unit-${id}`,
    name: property.name || 'Entire Villa',
    number: 'ENTIRE',
    type: 'Entire villa',
    capacity: property.details?.guestCapacity || 12,
    status: 'available',
  } : null);

  useEffect(() => {
    if (!bookable) return undefined;
    const controller = new AbortController();
    bookingApi(`/properties/${id}/rooms?${queryFor(search)}`, { signal: controller.signal })
      .then(data => {
        const roomList = Array.isArray(data?.rooms) ? data.rooms : [];
        setRooms(roomList.filter(room => room?.active !== false));
        setRoomError('');
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setRooms([]);
          setRoomError(err.message);
        }
      });
    return () => controller.abort();
  }, [id, bookable, search]);

  const nightlyRate = Number(unit?.baseRate || property?.price || 15000);
  const totalAmount = nightlyRate * nights;

  const paymentOptions = [
    {
      key: 'full',
      title: 'Full Payment (100%)',
      badge: 'Instant Confirm',
      dueNow: totalAmount,
      balance: 0,
      sub: `${rupees(totalAmount)} now · Nothing at villa`
    },
    {
      key: 'half',
      title: '50% Payment',
      badge: 'Popular',
      dueNow: Math.round(totalAmount * 0.5),
      balance: totalAmount - Math.round(totalAmount * 0.5),
      sub: `${rupees(Math.round(totalAmount * 0.5))} now · ${rupees(totalAmount - Math.round(totalAmount * 0.5))} at villa`
    },
    {
      key: 'token',
      title: '10% Payment',
      badge: 'Low Token',
      dueNow: Math.round(totalAmount * 0.1),
      balance: totalAmount - Math.round(totalAmount * 0.1),
      sub: `${rupees(Math.round(totalAmount * 0.1))} now · ${rupees(totalAmount - Math.round(totalAmount * 0.1))} at villa`
    },
    {
      key: 'on_location',
      title: 'Payment on Location',
      badge: 'Pay at Villa',
      dueNow: 0,
      balance: totalAmount,
      sub: `₹0 now · ${rupees(totalAmount)} at villa on arrival`
    }
  ];

  const activePlan = paymentOptions.find(opt => opt.key === paymentPlan) || paymentOptions[0];

  const handleBookNow = async () => {
    if (bookingBusy) return;
    if (!token()) {
      navigate('/signin', { state: { from: `/property/${id}?${queryFor(search)}` } });
      return;
    }
    if (!unit?._id || !/^[a-f0-9]{24}$/i.test(String(property?._id || id))) {
      setBookingError('Online booking is available only for verified live villas.');
      return;
    }
    setBookingBusy(true);
    setBookingError('');
    try {
      const hold = await bookingApi('/holds', {
        method: 'POST',
        auth: true,
        body: {
          propertyId: property._id || id,
          roomId: unit._id,
          checkIn: search.checkIn,
          checkOut: search.checkOut,
          guests: search.guests
        }
      });
      navigate(`/booking/checkout/${hold.holdId}?plan=${encodeURIComponent(paymentPlan)}`);
    } catch (err) {
      if (err.status === 401) {
        navigate('/signin', { state: { from: `/property/${id}?${queryFor(search)}` } });
      } else {
        setBookingError(err.message || 'Could not start booking for these dates. Please try again.');
      }
    } finally {
      setBookingBusy(false);
    }
  };

  const scrollToBooking = () => {
    document.querySelector('.bf-property-booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const toggleSaved = () => {
    try {
      const current = JSON.parse(localStorage.getItem('bookmyvilla-explore-favorites') || '[]');
      const next = saved ? current.filter(value => String(value) !== String(id)) : [...new Set([...current, id])];
      localStorage.setItem('bookmyvilla-explore-favorites', JSON.stringify(next));
    } catch { /* Browser storage can be unavailable */ }
    setSaved(value => !value);
  };

  const tabTargets = {
    Overview: 'bf-overview',
    'The Villa': 'bf-rooms',
    Amenities: 'bf-amenities',
    'Property Highlights': 'bf-highlights',
    'House Rules': 'bf-rules',
    Location: 'bf-location',
    'Nearby Places': 'bf-nearby',
    'Guest Reviews': 'bf-reviews'
  };

  const selectTab = tab => {
    setActiveTab(tab);
    const target = document.getElementById(tabTargets[tab]);
    if (!target) return;
    clearTimeout(window.__bfFlashTimer);
    document.querySelectorAll('.bf-flash').forEach(node => node.classList.remove('bf-flash'));
    void target.offsetWidth;
    target.classList.add('bf-flash');
    window.__bfFlashTimer = setTimeout(() => target.classList.remove('bf-flash'), 3200);
  };

  return (
    <FlowShell>
      <Breadcrumb items={[{ label: 'Explore Stays', to: '/explore' }, { label: property?.name || 'Property' }]} />
      {error && <Notice tone="error">{error}</Notice>}
      {loading && !property ? (
        <div className="bf-panel bf-loading">Loading this stay…</div>
      ) : !property ? (
        <div className="bf-panel bf-empty">
          <h1>Stay not found</h1>
          <Link to="/explore">Explore stays</Link>
        </div>
      ) : (
        <>
          <div className="bf-detail-grid">
            <div className="bf-detail-main">
              <Gallery
                photos={photos}
                name={property.name}
                badge={
                  <span className="bf-rating-badge">
                    {property.rating ? `★ ${Number(property.rating).toFixed(1)}${property.reviewsCount ? ` (${property.reviewsCount})` : ''}` : property.verified ? <>{icon('circle-check')} Verified stay</> : 'Explore this stay'}
                  </span>
                }
              />
              {amenities.length > 0 && (
                <div className="bf-amenity-strip" id="bf-amenities">
                  {amenities.slice(0, 5).map(label => <Amenity key={label} label={label} />)}
                </div>
              )}
            </div>

            <aside className="bf-panel bf-property-booking" style={{ padding: '14px 16px', maxHeight: 'calc(100vh - 85px)', overflowY: 'auto' }}>
              <div className="bf-title-actions">
                <h1 style={{ fontSize: '1.25rem', margin: 0, lineHeight: 1.25 }}>{property.name}{property.verified && <VerifiedTick />}</h1>
                <div>
                  <button type="button" onClick={toggleSaved} aria-label={saved ? 'Remove saved stay' : 'Save stay'}>
                    {icon('heart')} <span>{saved ? 'Saved' : 'Save'}</span>
                  </button>
                  <button type="button" onClick={share}>
                    {icon('share-nodes')} <span>{copied ? 'Copied' : 'Share'}</span>
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', margin: '6px 0 8px' }}>
                <p className="bf-location" style={{ margin: 0, fontSize: '0.8rem' }}>{icon('location-dot')} {property.location || 'Maharashtra'}</p>
                {property.rating && (
                  <p className="bf-rating" style={{ margin: 0, fontSize: '0.8rem' }}>
                    ★ <strong>{Number(property.rating).toFixed(1)}</strong> {property.reviewsCount ? `(${property.reviewsCount})` : ''}
                  </p>
                )}
                <span style={{ fontSize: '0.7rem', background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', padding: '2px 7px', borderRadius: '5px', fontWeight: 600 }}>
                  Whole Villa Stay
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '8px 0 10px', padding: '8px 10px', background: '#f5f8f6', borderRadius: '8px', border: '1px solid #e1ebe6' }}>
                <div>
                  <strong style={{ fontSize: '1.35rem', color: '#0e2922' }}>{rupees(nightlyRate)}</strong>
                  <span style={{ fontSize: '0.78rem', color: '#526071' }}> / night</span>
                </div>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0e2922' }}>
                  {nights} night{nights === 1 ? '' : 's'} · {rupees(totalAmount)} total
                </span>
              </div>

              <DateGuestFields {...search} onChange={setSearch} compact={true} />

              {/* 4 Payment Options Selector */}
              <div className="bf-payment-options-box" style={{ marginTop: '10px' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#17252b', marginBottom: '6px' }}>
                  Choose Payment Option
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px' }}>
                  {paymentOptions.map(opt => {
                    const isSelected = paymentPlan === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setPaymentPlan(opt.key)}
                        style={{
                          textAlign: 'left',
                          padding: '8px 10px',
                          borderRadius: '9px',
                          border: isSelected ? '1.5px solid #0e2922' : '1px solid #d5ded9',
                          background: isSelected ? '#eef6f2' : '#ffffff',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0e2922' }}>{opt.title}</span>
                          {isSelected && <i className="fa-solid fa-circle-check" style={{ color: '#0e2922', fontSize: '0.78rem' }} />}
                        </div>
                        <div style={{ fontSize: '0.67rem', color: '#4f5d56', marginTop: '3px', lineHeight: 1.3 }}>
                          {opt.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payable Now vs Balance Summary */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', padding: '8px 10px', background: '#fdfaf2', border: '1px solid #ede2c4', borderRadius: '8px', fontSize: '0.78rem' }}>
                <div>
                  <span style={{ color: '#5c533c', display: 'block', fontSize: '0.68rem' }}>Payable Now ({activePlan.title})</span>
                  <strong style={{ color: '#0e2922', fontSize: '1.05rem' }}>{rupees(activePlan.dueNow)}</strong>
                </div>
                {activePlan.balance > 0 ? (
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ color: '#7a5a14', display: 'block', fontSize: '0.68rem' }}>Pay on Arrival at Villa</span>
                    <strong style={{ color: '#7a5a14', fontSize: '0.9rem' }}>{rupees(activePlan.balance)}</strong>
                  </div>
                ) : (
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#065f46', background: '#ecfdf5', padding: '3px 8px', borderRadius: '999px' }}>
                    Nothing due at villa
                  </span>
                )}
              </div>

              {bookingError && <div style={{ marginTop: '8px' }}><Notice tone="error">{bookingError}</Notice></div>}

              <button
                type="button"
                disabled={bookingBusy}
                onClick={handleBookNow}
                className="bf-primary"
                style={{ width: '100%', padding: '0.72rem 1rem', fontSize: '0.94rem', fontWeight: 700, cursor: 'pointer', marginTop: '10px', borderRadius: '9px' }}
              >
                {bookingBusy
                  ? 'Reserving Dates…'
                  : activePlan.key === 'on_location'
                    ? 'Book Now · Pay on Location'
                    : `Book Now · Pay ${rupees(activePlan.dueNow)}`}
              </button>

              <div className="bf-trust-row" style={{ marginTop: '0.55rem', fontSize: '0.68rem', opacity: 0.85 }}>
                <span>{icon('shield-halved')} Verified Villa</span>
                <span>{icon('lock')} Secure Checkout</span>
                <span>{icon('check-circle')} Instant Confirmation</span>
              </div>
            </aside>
          </div>

          <nav className="bf-tabs" aria-label="Property sections">
            {Object.entries(tabTargets).map(([tab, target]) => (
              <a
                key={tab}
                href={`#${target}`}
                className={activeTab === tab ? 'is-active' : ''}
                onClick={() => selectTab(tab)}
              >
                {tab === 'Location' && icon('map-location-dot')} {tab}
              </a>
            ))}
          </nav>

          <div className="bf-overview-layout" id="bf-overview">
            <section className="bf-panel bf-about">
              <h2>About This Stay</h2>
              <p>
                {property.description || (
                  <span className="bf-not-yet">{icon('circle-info')} The host has not added a description for this stay yet.</span>
                )}
              </p>
              <div className="bf-about-facts">
                <span>{icon('hotel')}<small>Property Type</small><strong>{property.type || 'Stay'} · entire place</strong></span>
                {property.details?.guestCapacity && (
                  <span>{icon('users')}<small>Guests</small><strong>Up to {property.details.guestCapacity}</strong></span>
                )}
                {property.details?.bedrooms !== undefined && (
                  <span>{icon('bed')}<small>Bedrooms</small><strong>{property.details.bedrooms}</strong></span>
                )}
                {property.details?.bathrooms !== undefined && (
                  <span>{icon('bath')}<small>Bathrooms</small><strong>{property.details.bathrooms}</strong></span>
                )}
                <span>{icon('location-dot')}<small>Location</small><strong>{property.location}</strong></span>
                <span>{icon('calendar-check')}<small>Check-in</small><strong>{property.arrival?.checkInTime || 'Not added yet'}</strong></span>
                <span>{icon('calendar-xmark')}<small>Check-out</small><strong>{property.arrival?.checkOutTime || 'Not added yet'}</strong></span>
              </div>
            </section>

            <section className="bf-panel bf-choose bf-experience-panel" id="bf-rooms">
              <div className="bf-experience-head">
                <div>
                  <h2>Exclusive Private Villa Experience</h2>
                  <p>Entire luxury estate & grounds reserved 100% for your private group</p>
                </div>
                <div className="bf-exclusive-pill">
                  {icon('crown')} <span>Exclusive Reservation</span>
                </div>
              </div>

              {/* Visual Spaces Showcase Strip */}
              <div className="bf-experience-photos">
                <div className="bf-exp-photo-card">
                  <img src={photos[0] || fallbackPhotos[0]} alt="Private Pool & Deck" />
                  <span className="bf-exp-photo-label">{icon('water')} Private Swimming Pool</span>
                </div>
                <div className="bf-exp-photo-card">
                  <img src={photos[1 % photos.length] || fallbackPhotos[1]} alt="Living Lounge" />
                  <span className="bf-exp-photo-label">{icon('couch')} Living Lounge & Dining</span>
                </div>
                <div className="bf-exp-photo-card">
                  <img src={photos[2 % photos.length] || fallbackPhotos[2]} alt="Master Suites" />
                  <span className="bf-exp-photo-label">{icon('bed')} {property.details?.bedrooms || 4} Master Suites</span>
                </div>
              </div>

              {/* 4 Feature Inclusions Grid */}
              <div className="bf-experience-features">
                <div className="bf-exp-feature-box">
                  <div className="bf-exp-feature-icon">{icon('house-chimney-window')}</div>
                  <div className="bf-exp-feature-text">
                    <h4>100% Private Access</h4>
                    <p>Exclusive use of entire villa, private pool, gardens, and terraces. No other guests on property.</p>
                  </div>
                </div>

                <div className="bf-exp-feature-box">
                  <div className="bf-exp-feature-icon">{icon('utensils')}</div>
                  <div className="bf-exp-feature-text">
                    <h4>Private Chef on Request</h4>
                    <p>Cook-on-demand for home-cooked meals, authentic local specialties, and evening barbecues.</p>
                  </div>
                </div>

                <div className="bf-exp-feature-box">
                  <div className="bf-exp-feature-icon">{icon('user-tie')}</div>
                  <div className="bf-exp-feature-text">
                    <h4>Dedicated Caretaker</h4>
                    <p>On-site caretaker assistance for smooth check-in, daily housekeeping, luggage, and bonfire setup.</p>
                  </div>
                </div>

                <div className="bf-exp-feature-box">
                  <div className="bf-exp-feature-icon">{icon('shield-halved')}</div>
                  <div className="bf-exp-feature-text">
                    <h4>Premium Inclusions</h4>
                    <p>High-speed Wi-Fi, 100% power backup, fresh linens, sanitized pool, and direct concierge service.</p>
                  </div>
                </div>
              </div>

              {/* Bottom Quick-Action Bar */}
              <div className="bf-experience-footer">
                <div className="bf-exp-guarantee">
                  {icon('circle-check')}
                  <span>Verified Villa · Direct Host Management · Best Tariff Guarantee</span>
                </div>
                <div className="bf-exp-actions">
                  <button
                    type="button"
                    className="bf-exp-enquire-btn"
                    onClick={scrollToBooking}
                  >
                    Choose Payment Plan &amp; Book {icon('arrow-right')}
                  </button>
                </div>
              </div>
            </section>
          </div>

          <div className="bf-info-grid">
            <section className="bf-panel" id="bf-highlights">
              <h2>Property Highlights</h2>
              {amenities.length ? amenities.slice(0, 3).map(label => <p key={label}>{icon('circle-check')} {label}</p>) : <p className="bf-not-yet">{icon('circle-info')} No highlights have been added for this stay yet.</p>}
            </section>
            <section className="bf-panel">
              <h2>Amenities</h2>
              {amenities.length ? amenities.slice(0, 6).map(label => <p key={label}>{icon('circle-check')} {label}</p>) : <p className="bf-not-yet">{icon('circle-info')} The host has not listed amenities for this stay yet.</p>}
            </section>
            <section className="bf-panel" id="bf-rules">
              <h2>House Rules</h2>
              {property.arrival?.houseRules?.length ? property.arrival.houseRules.map(rule => <p key={rule}>{icon('circle-check')} {rule}</p>) : <p className="bf-not-yet">{icon('circle-info')} The host has not added house rules yet.</p>}
            </section>
            <section className="bf-panel" id="bf-nearby">
              <h2>Nearby Places</h2>
              <p className="bf-not-yet">{icon('circle-info')} Nearby places have not been added for this stay yet.</p>
              {property.location && <p>{icon('location-dot')} Area: {property.location}</p>}
            </section>
            <section className="bf-panel" id="bf-reviews">
              <h2>Guest Reviews</h2>
              {property.reviews?.length ? property.reviews.slice(0, 2).map(review => <p key={review._id}>★ {review.rating} · {review.guestName}: {review.reviewText}</p>) : <p className="bf-not-yet">{icon('circle-info')} No guest reviews yet. Reviews appear here after guests complete a stay.</p>}
            </section>
          </div>

          <PropertyMap
            name={property.name}
            location={property.location}
            mapLink={property.mapLink}
            coordinates={property.coordinates}
          />
        </>
      )}
    </FlowShell>
  );
}
