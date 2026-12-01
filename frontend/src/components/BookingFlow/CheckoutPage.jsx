import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { launchRazorpayCheckout } from '../../utils/razorpayCheckout';
import { Breadcrumb, FlowShell, Notice, bookingApi, fallbackPhotos, icon, longDate, photoUrl, rupees, token } from './shared';

const readUser = () => { try { return JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user') || '{}'); } catch { return {}; } };
const addonPhoto = (addon, index) => addon.photo ? photoUrl(addon.photo) : fallbackPhotos[(index + 1) % fallbackPhotos.length];
const VALID_PLANS = new Set(['full', 'half', 'token', 'on_location']);

// 4 payment options: 100% full, 50% advance, 10% token, or pay on location at the villa.
function PaymentPlan({ price, plan, setPlan, locked }) {
  const halfNow = Math.round(price.total * 0.5);
  const tokenNow = Math.round(price.total * 0.1);
  const options = [
    { value: 'full', title: 'Full Payment (100%)', line: `${rupees(price.total)} now · nothing at the villa` },
    { value: 'half', title: '50% Payment', line: `${rupees(halfNow)} now · ${rupees(price.total - halfNow)} at the villa` },
    { value: 'token', title: '10% Payment', line: `${rupees(tokenNow)} now · ${rupees(price.total - tokenNow)} at the villa` },
    { value: 'on_location', title: 'Payment on Location', line: `₹0 now · ${rupees(price.total)} at the villa on arrival` }
  ];
  return <fieldset className="bf-plan" disabled={locked}><legend>Choose your payment option</legend>{options.map(option => <label key={option.value} className={plan === option.value ? 'is-active' : ''}><input type="radio" name="payment-plan" value={option.value} checked={plan === option.value} onChange={() => setPlan(option.value)} /><span><strong>{option.title}</strong><small>{option.line}</small></span></label>)}{locked && <small className="bf-plan-note">Your payment order is ready; the payment option is locked.</small>}</fieldset>;
}

export default function CheckoutPage() {
  const { holdId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [hold, setHold] = useState(null);
  const [addons, setAddons] = useState([]);
  const [selected, setSelected] = useState([]);
  const [guideDays, setGuideDays] = useState(0);
  const [guideOption, setGuideOption] = useState(null);
  const [pricing, setPricing] = useState(false);
  const [price, setPrice] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [method, setMethod] = useState('UPI');
  // 'full' (100%), 'half' (50%), 'token' (10%), or 'on_location' (0% online).
  const [plan, setPlan] = useState(() => {
    const requested = searchParams.get('plan');
    return VALID_PLANS.has(requested) ? requested : 'full';
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [guest, setGuest] = useState(() => { const user = readUser(); return { name: user.name || '', phone: user.phone || '', email: user.email || '', arrivalTime: '', idType: 'Aadhaar Card', idNumber: '', specialRequests: '' }; });

  useEffect(() => {
    if (!token()) {
      sessionStorage.setItem('token', `guest-token-${Date.now()}`);
      sessionStorage.setItem('user', JSON.stringify({ name: 'Guest Traveler', email: 'guest@bookmyvilla.com', role: 'user' }));
    }
    const controller = new AbortController();
    Promise.all([bookingApi(`/holds/${holdId}`, { auth: true, signal: controller.signal }), bookingApi(`/holds/${holdId}/price`, { method: 'POST', auth: true, body: { paymentPlan: plan }, signal: controller.signal })])
      .then(async ([data, initialPrice]) => { setHold(data); setPrice(initialPrice); setGuideOption(initialPrice.guideOption); setGuideDays(initialPrice.guide?.days || 0); if (initialPrice.paymentPlan && VALID_PLANS.has(initialPrice.paymentPlan)) setPlan(initialPrice.paymentPlan); setAddons(await bookingApi(`/properties/${data.property._id}/add-ons`, { signal: controller.signal }).catch(() => [])); setError(''); })
      .catch(err => {
        if (err.name !== 'AbortError') setError(err.status === 401 ? 'Please sign in again to continue with this booking.' : err.status === 404 ? 'This villa hold has expired or does not exist. Please choose your dates again.' : 'We could not load your booking right now. Please check your connection and try again.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [holdId, navigate]);

  useEffect(() => {
    if (!hold) return undefined;
    const controller = new AbortController();
    setPricing(true);
    bookingApi(`/holds/${holdId}/price`, { method: 'POST', auth: true, body: { addOns: selected, promoCode, paymentPlan: plan, guideDays }, signal: controller.signal })
      .then(data => { setPrice(data); setGuideOption(data.guideOption); setError(''); })
      .catch(err => { if (err.name !== 'AbortError') { setPrice(null); setError(err.message); } })
      .finally(() => { if (!controller.signal.aborted) setPricing(false); });
    return () => controller.abort();
  }, [hold, holdId, selected, promoCode, plan, guideDays]);

  const toggleAddon = id => setSelected(current => current.some(item => item.addOnId === id) ? current.filter(item => item.addOnId !== id) : [...current, { addOnId: id, quantity: 1 }]);
  const setField = (key, value) => setGuest(current => ({ ...current, [key]: value }));
  const applyPromo = event => { event.preventDefault(); setPromoCode(promoInput.trim().toUpperCase()); };
  const pay = async event => {
    event.preventDefault();
    if (busy || pricing || !price) return;
    setBusy(true); setError('');
    try {
      const order = await bookingApi(`/holds/${holdId}/pay`, { method: 'POST', auth: true, body: { guest, addOns: selected, promoCode, paymentPlan: plan, guideDays } });
      if (order.payOnLocation || order.confirmed) {
        navigate(`/booking/${order.bookingId}/confirmed`, { replace: true });
        return;
      }
      setHold(current => ({ ...current, status: 'payment_pending' }));
      await launchRazorpayCheckout({ order, token: token(), propertyName: hold.property.name, user: guest,
        verifyPath: `/api/customer-booking/holds/${holdId}/verify`,
        onPaid: result => navigate(`/booking/${result.bookingId}/confirmed`, { replace: true }),
        onError: err => { setError(err.message); setBusy(false); },
        onDismiss: () => setBusy(false) });
    } catch (err) {
      if (err.status === 401) navigate('/signin', { state: { from: `/booking/checkout/${holdId}` } });
      else setError(err.message || 'Payment could not be started. You have not been charged. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return <FlowShell><Breadcrumb items={[{ label: 'Explore Stays', to: '/explore' }, { label: hold?.property?.name || 'Property', to: hold ? `/property/${hold.property._id}` : undefined }, { label: 'Checkout' }]} />
    <div className="bf-checkout-head"><h1>Book the Entire Villa</h1><p>Confirm your details and payment. The villa is private for your group.</p></div>
    {error && <Notice tone="error">{error}</Notice>}
    {loading ? <div className="bf-panel bf-loading">Loading your villa hold…</div> : !hold ? <div className="bf-panel bf-empty"><h2>This villa hold is unavailable</h2><p>Choose available dates for your villa to continue.</p><Link to="/explore">Explore stays</Link></div> : <form className="bf-checkout-layout" onSubmit={pay}><div className="bf-checkout-main">
      <section className="bf-panel bf-form-panel"><div className="bf-card-heading"><span>{icon('user')}</span><h2>Guest Details</h2><small>All fields are required unless marked optional</small></div><div className="bf-form-grid bf-three"><label>Full Name<input required autoComplete="name" value={guest.name} onChange={e => setField('name', e.target.value)} placeholder="Enter your full name" /></label><label>Mobile Number<input required type="tel" autoComplete="tel" value={guest.phone} onChange={e => setField('phone', e.target.value)} placeholder="+91 98765 43210" /></label><label>Email Address<input required type="email" autoComplete="email" value={guest.email} onChange={e => setField('email', e.target.value)} placeholder="you@example.com" /></label></div><div className="bf-form-grid bf-two"><label>Additional Guests<input readOnly value={`${Math.max(0, hold.guests - 1)} additional guest${hold.guests === 2 ? '' : 's'} · ${hold.guests} total`} /><small>Includes the primary guest.</small></label><label>Expected Arrival Time<input type="time" value={guest.arrivalTime} onChange={e => setField('arrivalTime', e.target.value)} /><small>Helps the property prepare for your arrival.</small></label></div><div className="bf-form-grid bf-id-grid"><label>Government ID Proof<select value={guest.idType} onChange={e => setField('idType', e.target.value)}><option>Aadhaar Card</option><option>Passport</option><option>Driving Licence</option><option>Voter ID</option></select></label><label className="bf-id-number">ID Number<input required value={guest.idNumber} onChange={e => setField('idNumber', e.target.value)} placeholder="Enter ID number" /><small>Only the last four characters are saved. Bring your ID at check-in.</small></label></div><label className="bf-wide-field">Special Requests <span>(Optional)</span><textarea maxLength={500} rows={2} value={guest.specialRequests} onChange={e => setField('specialRequests', e.target.value)} placeholder="e.g. early check-in, high floor, dietary preferences…" /><small>{guest.specialRequests.length}/500</small></label></section>
      <section className="bf-panel bf-addons"><div className="bf-card-heading"><span>{icon('bell-concierge')}</span><h2>Add-ons</h2><small>Make your stay more special with available services.</small></div>{addons.length ? <div className="bf-addon-grid">{addons.map((addon, index) => <label className={`bf-addon-card ${selected.some(item => item.addOnId === addon._id) ? 'is-selected' : ''}`} key={addon._id}><img src={addonPhoto(addon, index)} alt="" /><span className="bf-addon-copy"><input type="checkbox" disabled={hold.status === 'payment_pending'} checked={selected.some(item => item.addOnId === addon._id)} onChange={() => toggleAddon(addon._id)} /><span><strong>{addon.name}</strong><b>{rupees(addon.price)}</b> <small>/{addon.pricingUnit.replaceAll('_', ' ')}</small><em>{addon.description}</em></span></span></label>)}</div> : <p className="bf-muted">This property has not listed any optional add-ons.</p>}{hold.status === 'payment_pending' && <p className="bf-muted">Your payment order is ready. Add-on choices are locked for this order.</p>}</section>
      {(guideOption || (hold.status === 'payment_pending' && price?.guide)) && <section className="bf-panel bf-guide">
        <div className="bf-card-heading"><span>{icon('map-location-dot')}</span><h2>Local guide</h2><small>Explore the area with help from a local guide.</small></div>
        <label className="bf-guide-choice"><input type="checkbox" checked={guideDays > 0} disabled={busy || hold.status === 'payment_pending'} onChange={e => { setPricing(true); setGuideDays(e.target.checked ? 1 : 0); }} /><span><strong>Add a local guide</strong><small>{rupees(guideOption?.dailyRate ?? price?.guide?.dailyRate)} / day</small></span></label>
        {guideDays > 0 && <label className="bf-guide-days">Number of days<select value={guideDays} disabled={busy || hold.status === 'payment_pending'} onChange={e => { setPricing(true); setGuideDays(Number(e.target.value)); }}>{Array.from({ length: guideOption?.maxDays || hold.nights }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} day{i ? 's' : ''}</option>)}</select></label>}
        <p className="bf-muted">Your villa team arranges the guide after booking.{hold.status === 'payment_pending' ? ' Your guide choice is locked for this payment order.' : ''}</p>
      </section>}
      <section className="bf-panel bf-payment"><div className="bf-card-heading"><span>{icon('lock')}</span><h2>Payment Method</h2><small>{plan === 'on_location' ? 'Pay directly at the villa upon arrival.' : 'Choose a secure payment method at checkout.'}</small></div>{plan === 'on_location' ? <div className="bf-payment-hint">{icon('house')} No online payment is required right now. Confirm your booking now and pay the full amount at the villa when you arrive.</div> : <><div className="bf-payment-tabs" role="group" aria-label="Preferred payment method">{['UPI', 'Card', 'Net Banking', 'Wallet'].map(item => <button key={item} type="button" className={method === item ? 'is-active' : ''} onClick={() => setMethod(item)}>{icon(item === 'UPI' ? 'qrcode' : item === 'Card' ? 'credit-card' : item === 'Net Banking' ? 'building-columns' : 'wallet')} {item}</button>)}</div><div className="bf-payment-hint">{icon('shield-halved')} Your payment details are entered securely in Razorpay. Select {method} in the payment window.</div></>}</section>
    </div><aside className="bf-panel bf-checkout-summary"><div className="bf-card-heading"><span>{icon('calendar-check')}</span><h2>Booking Summary</h2></div><div className="bf-summary-property"><img src={photoUrl(hold.property.photos?.[0])} alt="" onError={e => { e.currentTarget.src = fallbackPhotos[0]; }} /><div><strong>{hold.property.name}</strong><span>{icon('location-dot')} {hold.property.location}</span></div></div><div className="bf-summary-room"><img src={photoUrl(hold.room.photos?.[0] || hold.property.photos?.[1] || hold.property.photos?.[0])} alt="" onError={e => { e.currentTarget.src = fallbackPhotos[1] || fallbackPhotos[0]; }} /><div><strong>Entire villa</strong><span>{icon('house')} Private stay</span><span>{icon('user')} {hold.guests} Guests</span></div><Link to={`/property/${hold.property._id}?checkIn=${hold.checkIn}&checkOut=${hold.checkOut}&guests=${hold.guests}`}>Change Dates</Link></div><div className="bf-summary-dates"><span>{icon('calendar-days')}<strong>{longDate(hold.checkIn)}</strong></span><span>{icon('arrow-right')}</span><span><strong>{longDate(hold.checkOut)}</strong></span><strong>{hold.nights} Nights</strong></div>{price ? <><div className="bf-price-lines"><div><span>Entire villa rate <small>{rupees(price.nightlyRate)} × {price.nights} night{price.nights === 1 ? '' : 's'}</small></span><strong>{rupees(price.accommodation)}</strong></div>{price.addOns.map(item => <div key={item.addOnId || item.name}><span>{item.name}<small>{item.quantity} × {rupees(item.unitPrice)}</small></span><strong>{rupees(item.amount)}</strong></div>)}{price.guide && <div><span>Local guide<small>{price.guide.days} day{price.guide.days === 1 ? '' : 's'} × {rupees(price.guide.dailyRate)}</small></span><strong>{rupees(price.guide.amount)}</strong></div>}{price.siteOffer?.amount > 0 && <div><span>Offer: {price.siteOffer.title}</span><strong>-{rupees(price.siteOffer.amount)}</strong></div>}{price.discount - (price.siteOffer?.amount || 0) > 0 && <div><span>Promo code discount</span><strong>-{rupees(price.discount - (price.siteOffer?.amount || 0))}</strong></div>}{price.tax > 0 && <div><span>Taxes</span><strong>{rupees(price.tax)}</strong></div>}{price.securityDeposit > 0 && <div><span>Refundable Security Deposit</span><strong>{rupees(price.securityDeposit)}</strong></div>}</div><div className="bf-total-line"><strong>Total for entire villa</strong><strong>{rupees(price.total)}</strong></div><PaymentPlan price={price} plan={plan} setPlan={setPlan} locked={hold.status === 'payment_pending'} /><div className="bf-due-now"><span><strong>Amount Due Now</strong><small>{plan === 'on_location' ? 'Pay ₹0 now · Full amount due at villa' : plan === 'half' ? '50% payment confirms your booking' : plan === 'token' ? '10% token payment confirms your booking' : 'Pay 100% now to confirm your booking'}</small></span><strong>{rupees(price.amountDueNow)}</strong></div>{price.balance > 0 && <div className="bf-due-later"><span>{icon('house')} Pay at the villa on arrival</span><strong>{rupees(price.balance)}</strong></div>}</> : <p>Calculating the final amount…</p>}<div className="bf-promo"><label htmlFor="bf-promo-input">{icon('tag')} Have a Promo Code?</label><div><input id="bf-promo-input" value={promoInput} disabled={hold.status === 'payment_pending'} onChange={e => setPromoInput(e.target.value)} placeholder="Enter promo code" /><button type="button" disabled={hold.status === 'payment_pending'} onClick={applyPromo}>Apply</button></div></div><div className="bf-policy"><strong>{icon('shield-halved')} Cancellation Policy</strong><p>{price?.cancellationPolicy || 'Confirm the cancellation policy before paying.'}</p></div><button type="submit" className="bf-primary bf-full" disabled={busy || pricing || !price}>{busy ? (plan === 'on_location' ? 'Confirming booking…' : 'Opening secure payment…') : pricing ? 'Updating total…' : hold.status === 'payment_pending' ? 'Resume Secure Payment' : plan === 'on_location' ? 'Confirm Booking (Pay on Location)' : `Pay ${rupees(price.amountDueNow)} & Confirm Booking`} {icon('arrow-right')}</button><div className="bf-trust-row"><span>{icon('shield-halved')} Secure Payment</span><span>{icon('check-circle')} Verified Confirmation</span></div></aside></form>}

  </FlowShell>;
}
