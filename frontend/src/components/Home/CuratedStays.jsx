import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { stayFilters } from './homeData';
import { API_BASE_URL } from '../../config';

const WISHLIST_KEY = 'hp-wishlist';

const loadWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || {};
  } catch {
    return {};
  }
};

const sorters = {
  popular: () => 0, // keep the curated order
  'price-asc': (a, b) => a.priceValue - b.priceValue,
  'price-desc': (a, b) => b.priceValue - a.priceValue,
  rating: (a, b) => b.rating - a.rating,
};

const StayCard = ({ stay, index, saved, onToggleSave, onMapView }) => {
  const navigate = useNavigate();
  const [bounce, setBounce] = useState(false);

  const openDetails = () => navigate(`/property/${stay.id}`, { state: { property: stay } });

  const toggleSave = (e) => {
    e.stopPropagation();
    setBounce(true);
    setTimeout(() => setBounce(false), 400);
    onToggleSave(stay.id);
  };

  return (
    <article className="hp-stay-card hp-reveal" style={{ '--d': `${(index % 4) * 0.08}s` }}>
      <div className="hp-stay-media" onClick={openDetails}>
        <img src={stay.image} alt={stay.name} loading="lazy" style={stay.imagePosition ? { objectPosition: stay.imagePosition } : undefined} />
        <span className="hp-stay-type">Entire villa</span>
        <button
          type="button"
          className={`hp-heart ${saved ? 'is-saved' : ''} ${bounce ? 'is-bouncing' : ''}`}
          onClick={toggleSave}
          aria-label={saved ? `Remove ${stay.name} from wishlist` : `Save ${stay.name} to wishlist`}
          aria-pressed={saved}
        >
          <i className={`fa-${saved ? 'solid' : 'regular'} fa-heart`}></i>
        </button>
      </div>

      <div className="hp-stay-body">
        <div className="hp-stay-head">
          <h3 className="hp-stay-name" onClick={openDetails}>{stay.name}</h3>
  
          
          <span className="hp-stay-rating">
            <i className="fa-solid fa-star"></i> {stay.rating.toFixed(1)} <small>({stay.reviewsCount})</small>
          </span>
        </div>

        <p className="hp-stay-loc"><i className="fa-solid fa-location-dot"></i> {stay.location}</p>
        <div className="hp-stay-actions">
          <button type="button" className="hp-btn-dark" onClick={openDetails}>
            <i className="fa-regular fa-calendar-check"></i> Book Now
          </button>
          <button type="button" className="hp-btn-ghost" onClick={() => onMapView(stay.id)}>
            <i className="fa-regular fa-map"></i> Map View
          </button>
        </div>
      </div>
    </article>
  );
};

const CuratedStays = ({ filter, onFilterChange, onMapView, destinationFilter, onClearDestination }) => {
  const [sort, setSort] = useState('popular');
  const [wishlist, setWishlist] = useState(loadWishlist);
  const [liveStays, setLiveStays]= useState([]);

  //Fetch real villas from database
  useEffect(()=>{
    fetch(`${API_BASE_URL}/api/properties/all`)
    .then((res)=>res.json())
    .then((data)=>{
      if(Array.isArray(data)&& data.length >0){
        const formatted = data.map((v)=>({
          id: v._id || v.id,
          name: v.name,
          location: v.location,
          type: v.type || 'Villa',
          priceValue: v.price || 25000,
          price: 'Tariff on Request',
          rating: Number(v.rating) || 4.9,
          reviewsCount: Number(v.reviewsCount || v.reviewCount ) || 85,
          image: v.photos?.[0]|| '',
          photos: v.photos || [],
          amenities: v.amenities || [],
        }));
        setLiveStays(formatted);
      }
    })
    .catch((err)=>console.log('Live stays fetch error:',err));
  },[]);


  const favCount = useMemo(() => Object.values(wishlist).filter(Boolean).length, [wishlist]);

  const visible = useMemo(() => {
    let list = liveStays;
    if (filter === 'Favourites') {
      list = list.filter((s) => wishlist[s.id]);
    } else if (filter !== 'All') {
      list = list.filter((s) => s.type === filter);
    }

    if (destinationFilter && destinationFilter.trim()) {
      const destLower = destinationFilter.toLowerCase().trim();
      list = list.filter((s) => {
        const loc = (s.location || '').toLowerCase();
        const name = (s.name || '').toLowerCase();
        if (loc.includes(destLower) || name.includes(destLower)) return true;
        if (destLower.includes('mahabaleshwar') && (loc.includes('mahabaleshwar') || loc.includes('metgutad') || loc.includes('lingmala') || loc.includes('tapola'))) return true;
        if (destLower.includes('panchgani') && (loc.includes('panchgani') || loc.includes('bhilar'))) return true;
        return false;
      });
    }

    return [...list].sort(sorters[sort]);
  }, [liveStays, filter, sort, wishlist, destinationFilter]);

  // Show a curated limit of 20 villas on the Home Screen; remaining available on Explore Stays
  const displayedStays = useMemo(() => visible.slice(0, 20), [visible]);

  const toggleSave = (id) => {
    setWishlist((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable — keep in memory only */
      }
      return next;
    });
  };

  return (
    <section className="hp-section hp-stays" id="hp-stays">
      <div className="hp-container">
        <div className="hp-section-head hp-reveal">
          <div>
            <h2 className="hp-title">Explore <span className="hp-gold">Entire Villas</span></h2>
          </div>
          <div className="hp-stay-tools">
            <div className="hp-chips" role="tablist" aria-label="Filter stays">
              {stayFilters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.key}
                  className={`hp-chip ${filter === f.key ? 'is-active' : ''}`}
                  onClick={() => onFilterChange(f.key)}
                >
                  <i className={`fa-solid ${f.icon}`}></i>{' '}
                  {f.key === 'Favourites' ? `Favourites (${favCount})` : f.label}
                </button>
              ))}
            </div>
            <label className="hp-sort">
              <span className="hp-sr-only">Sort stays</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="popular">Sort by: Popular</option>
                <option value="rating">Sort by: Top Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
          </div>
        </div>

        {destinationFilter && (
          <div className="hp-filter-badge-row hp-reveal">
            <span className="hp-filter-badge">
              <i className="fa-solid fa-location-dot"></i> Showing stays in <strong>{destinationFilter}</strong>
              <button
                type="button"
                className="hp-clear-dest-btn"
                onClick={onClearDestination}
                title="Clear destination filter"
                aria-label="Clear destination filter"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </span>
          </div>
        )}

        {visible.length === 0 ? (
          <div className="hp-empty-stays hp-reveal">
            <i className={`fa-solid ${filter === 'Favourites' ? 'fa-heart' : 'fa-compass'}`}></i>
            <h3>{filter === 'Favourites' ? 'No Saved Favourites Yet' : 'No Stays Found'}</h3>
            <p>
              {filter === 'Favourites'
                ? 'Click the heart icon on any stay to save and access your favourite villas and resorts in this dedicated section.'
                : `No stays currently available matching "${destinationFilter || filter}". Clear your filters to browse all options.`}
            </p>
            <button
              type="button"
              className="hp-btn-dark"
              onClick={() => {
                onFilterChange('All');
                if (onClearDestination) onClearDestination();
              }}
            >
              Browse All Stays
            </button>
          </div>
        ) : (
          <div className="hp-stay-grid" key={`${filter}-${sort}-${destinationFilter}`}>
            {displayedStays.map((stay, i) => (
              <StayCard
                key={stay.id}
                stay={stay}
                index={i}
                saved={!!wishlist[stay.id]}
                onToggleSave={toggleSave}
                onMapView={onMapView}
              />
            ))}
          </div>
        )}

        <div className="hp-stays-more hp-reveal">
          {visible.length > 20 && (
            <div className="hp-stays-count-note">
              Showing <strong>{displayedStays.length}</strong> of <strong>{visible.length}</strong> luxury stays
            </div>
          )}
          <Link to={destinationFilter ? `/explore?search=${encodeURIComponent(destinationFilter)}` : '/explore'} className="hp-btn-view-all">
            <span>View All {visible.length > 20 ? `${visible.length} Stays` : 'Stays'}</span> <i className="fa-solid fa-arrow-right"></i>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CuratedStays;
