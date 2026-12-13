import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import Layout from "./components/Layout";
import PhoneCard from "./components/PhoneCard";
import PhoneImage from "./components/PhoneImage";
import { api, formatPrice } from "./api";

function PhoneGrid({ phones, favouriteIds, onToggleFavourite }) {
  return (
    <div className="phone-grid">
      {phones.map((phone) => (
        <PhoneCard
          key={phone.id}
          phone={phone}
          isFavourite={favouriteIds.includes(phone.id)}
          onToggleFavourite={onToggleFavourite}
        />
      ))}
    </div>
  );
}

// ---------- PUBLIC: search and filter phones ----------
// The filters are kept in the address bar (e.g. /?q=pixel&sort=price_asc), so a
// search can be bookmarked or shared, and works without logging in.
const SORT_LABELS = {
  score: "Best quality score",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  newest: "Newest",
  name: "Name (A-Z)",
};

// Formats an amount in a currency, e.g. formatCurrency(749, "GBP") -> "£749".
function formatCurrency(amount, currency) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

function Home({ favouriteIds, onToggleFavourite }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [phones, setPhones] = useState([]);
  const [brands, setBrands] = useState([]);
  // "loading", "ready" or "error".
  const [status, setStatus] = useState("loading");

  const filters = {
    q: searchParams.get("q") || "",
    brand: searchParams.get("brand") || "",
    os: searchParams.get("os") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minStorage: searchParams.get("minStorage") || "",
    sort: searchParams.get("sort") || "score",
  };

  // Changing a filter updates the address bar; the effect below then reloads the results.
  const setFilter = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    setSearchParams(next, { replace: true });
  };

  // Load the brand list for the brand filter once.
  useEffect(() => {
    api("/phones/brands")
      .then(({ ok, data }) => ok && setBrands(data))
      .catch(() => {});
  }, []);

  // Ask the server for matching phones whenever the filters change.
  // The short delay waits for the user to stop typing before searching.
  const queryString = searchParams.toString();
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    const timer = setTimeout(async () => {
      try {
        const { ok, data } = await api(`/phones?${queryString}`);
        if (cancelled) return;
        if (!ok) throw new Error("Request failed");
        setPhones(data);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [queryString]);

  const hasFilters = queryString !== "";

  // On phones the filters are folded away behind a button, so the results aren't
  // pushed far down the screen. Wider screens always show them (see styles.css).
  const [showFilters, setShowFilters] = useState(false);
  const activeFilterCount = ["brand", "os", "maxPrice", "minStorage"].filter((name) => filters[name]).length;

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Find your next phone</p>
        <h1>Compare phones with confidence.</h1>
        <p>Browse phones, compare their specifications, and find the right device for you.</p>
        <label htmlFor="phone-search">Search for a phone</label>
        <input
          id="phone-search"
          type="search"
          placeholder="e.g. iPhone 16"
          value={filters.q}
          onChange={(event) => setFilter("q", event.target.value)}
        />
      </section>

      <button
        type="button"
        className="filters-toggle"
        aria-expanded={showFilters}
        aria-controls="phone-filters"
        onClick={() => setShowFilters((current) => !current)}
      >
        {showFilters ? "Hide filters" : "Filter and sort"}
        {activeFilterCount > 0 && ` (${activeFilterCount})`}
      </button>
      <section
        id="phone-filters"
        className={`filters${showFilters ? " filters--open" : ""}`}
        aria-label="Filter phones"
      >
        <label>
          Brand
          <select value={filters.brand} onChange={(event) => setFilter("brand", event.target.value)}>
            <option value="">All brands</option>
            {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
          </select>
        </label>
        <label>
          Operating system
          <select value={filters.os} onChange={(event) => setFilter("os", event.target.value)}>
            <option value="">Any</option>
            <option value="Android">Android</option>
            <option value="iOS">iOS</option>
          </select>
        </label>
        <label>
          Max price (€)
          <input
            type="number"
            min="0"
            step="50"
            inputMode="numeric"
            placeholder="Any"
            value={filters.maxPrice}
            onChange={(event) => setFilter("maxPrice", event.target.value)}
          />
        </label>
        <label>
          Min storage
          <select value={filters.minStorage} onChange={(event) => setFilter("minStorage", event.target.value)}>
            <option value="">Any</option>
            <option value="128">128 GB+</option>
            <option value="256">256 GB+</option>
            <option value="512">512 GB+</option>
          </select>
        </label>
        <label>
          Sort by
          <select value={filters.sort} onChange={(event) => setFilter("sort", event.target.value)}>
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button type="button" className="filters__clear" onClick={() => setSearchParams({}, { replace: true })}>
            Clear filters
          </button>
        )}
      </section>

      <section>
        <div className="section-heading">
          <h2>{hasFilters ? "Search results" : "All phones"}</h2>
          <span>{status === "ready" ? `${phones.length} phones` : ""}</span>
        </div>
        {status === "loading" && phones.length === 0 && <p role="status">Loading phones...</p>}
        {status === "error" && (
          <p className="form-message form-message--error" role="alert">
            Could not load phones from the server.
          </p>
        )}
        {status !== "error" && phones.length > 0 && (
          <PhoneGrid phones={phones} favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />
        )}
        {status === "ready" && phones.length === 0 && (
          <div className="empty-state"><p>No phones match your search.</p></div>
        )}
      </section>
    </>
  );
}

// ---------- PUBLIC: compare two phones side by side ----------
function Compare() {
  const [phones, setPhones] = useState([]);
  const [selectedIds, setSelectedIds] = useState([null, null]);

  useEffect(() => {
    api("/phones")
      .then(({ ok, data }) => {
        if (!ok) return;
        setPhones(data);
        setSelectedIds([data[0]?.id ?? null, data[1]?.id ?? null]);
      })
      .catch(() => {});
  }, []);

  const selected = selectedIds.map((id) => phones.find((phone) => phone.id === id));
  const rows = [
    ["Brand", (p) => p.brand],
    ["Lowest price", (p) => formatPrice(p.lowest_price)],
    ["Release year", (p) => p.release_year],
    ["Operating system", (p) => p.os],
    ["Screen", (p) => `${p.screen_in}"`],
    ["Chipset", (p) => p.chipset],
    ["RAM", (p) => `${p.ram_gb} GB`],
    ["Storage", (p) => `${p.storage_gb} GB`],
    ["Battery", (p) => `${p.battery_mah} mAh`],
    ["Camera", (p) => `${p.camera_mp} MP`],
    ["Quality score", (p) => `${p.quality_score}/100`],
  ];

  return (
    <section>
      <p className="eyebrow">Compare</p>
      <h1>Compare phones</h1>
      <p>Select phones to compare their specifications.</p>
      <div className="compare-pickers">
        {[0, 1].map((slot) => (
          <label key={slot}>
            Phone {slot + 1}
            <select
              value={selectedIds[slot] ?? ""}
              onChange={(event) => {
                const next = [...selectedIds];
                next[slot] = Number(event.target.value);
                setSelectedIds(next);
              }}
            >
              {phones.map((phone) => (
                <option key={phone.id} value={phone.id}>{phone.brand} {phone.model}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {selected[0] && selected[1] && (
        <div className="comparison-table">
          <div className="comparison-row comparison-row--heading">
            <strong>Specification</strong>
            {selected.map((phone, slot) => (
              <div key={slot} className="comparison-phone">
                <PhoneImage phone={phone} className="comparison-phone__image" />
                <strong>{phone.model}</strong>
              </div>
            ))}
          </div>
          {rows.map(([label, getValue]) => (
            <div className="comparison-row" key={label}>
              <strong>{label}</strong>
              {selected.map((phone, slot) => <span key={slot}>{getValue(phone)}</span>)}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ---------- PRIVATE: the logged-in user's favourites ----------
// Only reachable when logged in (see RequireLogin below), and the data comes
// from GET /api/favourites, which the server also protects.
function Favourites({ favouriteIds, onToggleFavourite, onSessionExpired }) {
  const [phones, setPhones] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    api("/favourites")
      .then(({ ok, status: code, data }) => {
        if (cancelled) return;
        if (code === 401) return onSessionExpired();
        if (!ok) throw new Error("Request failed");
        setPhones(data);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hide a phone straight away when it is removed from favourites.
  const favouritePhones = phones.filter((phone) => favouriteIds.includes(phone.id));

  return (
    <section>
      <p className="eyebrow">Saved phones</p>
      <h1>My favourites</h1>
      {status === "loading" && <p role="status">Loading your favourites...</p>}
      {status === "error" && (
        <p className="form-message form-message--error" role="alert">Could not load your favourites.</p>
      )}
      {status === "ready" && (favouritePhones.length ? (
        <PhoneGrid phones={favouritePhones} favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />
      ) : (
        <div className="empty-state">
          <p>You do not have any favourite phones yet.</p>
          <Link className="button-link" to="/">Browse phones</Link>
        </div>
      ))}
    </section>
  );
}

// ---------- PUBLIC: one phone with its offers and reviews ----------
function PhoneDetails({ favouriteIds, onToggleFavourite }) {
  const { id } = useParams();
  const [phone, setPhone] = useState(null);
  // "loading", "ready", "notfound" or "error".
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    api(`/phones/${encodeURIComponent(id)}`)
      .then(({ ok, status: code, data }) => {
        if (cancelled) return;
        if (code === 404 || code === 400) return setStatus("notfound");
        if (!ok) throw new Error("Request failed");
        setPhone(data);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // EXTERNAL API: today's exchange rates (GET /api/rates, which our server gets
  // from the Frankfurter API), used to show the price in £ and $ as well as €.
  // If they can't be loaded, the page simply shows the € price on its own.
  const [rates, setRates] = useState(null);
  useEffect(() => {
    api("/rates")
      .then(({ ok, data }) => ok && setRates(data))
      .catch(() => {});
  }, []);

  if (status === "loading") return <p role="status">Loading phone...</p>;
  if (status !== "ready") {
    return (
      <section>
        <p>{status === "notfound" ? "That phone could not be found." : "Could not load this phone."}</p>
        <Link className="button-link" to="/">Back to phones</Link>
      </section>
    );
  }

  return (
    <article className="phone-details">
      <Link className="button-link" to="/">Back to phones</Link>
      {/* Mobile: photo, then name, price and button, then specs, stacked.
          Wider screens: photo on the left, everything else on the right. */}
      <div className="phone-details__top">
        <PhoneImage
          phone={phone}
          className="phone-details__image"
          alt={`${phone.brand} ${phone.model}`}
          eager
        />
        <div>
          <p className="eyebrow">{phone.brand}</p>
          <h1>{phone.model}</h1>
          <p className="phone-details__price">From {formatPrice(phone.lowest_price)}</p>
          {rates && phone.lowest_price != null && (
            <p className="phone-details__converted">
              ≈ {formatCurrency(phone.lowest_price * rates.rates.GBP, "GBP")} ·
              ≈ {formatCurrency(phone.lowest_price * rates.rates.USD, "USD")}
              <span>
                Exchange rates from{" "}
                {new Date(rates.date).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
                {" "}via the Frankfurter API
              </span>
            </p>
          )}
          <button type="button" onClick={() => onToggleFavourite(phone.id)}>
            {favouriteIds.includes(phone.id) ? "Remove favourite" : "Add to favourites"}
          </button>
          <dl className="details-list">
            <dt>Release year</dt><dd>{phone.release_year}</dd>
            <dt>Operating system</dt><dd>{phone.os}</dd>
            <dt>Screen</dt><dd>{phone.screen_in}"</dd>
            <dt>Chipset</dt><dd>{phone.chipset}</dd>
            <dt>RAM</dt><dd>{phone.ram_gb} GB</dd>
            <dt>Storage</dt><dd>{phone.storage_gb} GB</dd>
            <dt>Battery</dt><dd>{phone.battery_mah} mAh</dd>
            <dt>Camera</dt><dd>{phone.camera_mp} MP</dd>
            <dt>Quality score</dt><dd>{phone.quality_score}/100</dd>
            <dt>User rating</dt>
            <dd>
              {phone.avg_rating != null
                ? `${phone.avg_rating}/5 (${phone.review_count} ${phone.review_count === 1 ? "review" : "reviews"})`
                : "No reviews yet"}
            </dd>
          </dl>
        </div>
      </div>

      <h2>Where to buy</h2>
      {phone.offers.length ? (
        <ul className="offer-list">
          {phone.offers.map((offer) => (
            <li key={offer.retailer}>
              <span>{offer.retailer}</span>
              <strong>{formatPrice(offer.price_eur)}</strong>
              <a href={offer.url} target="_blank" rel="noopener noreferrer">View offer</a>
            </li>
          ))}
        </ul>
      ) : (
        <p>No retailers are selling this phone right now.</p>
      )}

      <h2>Reviews</h2>
      {phone.reviews.length ? (
        <ul className="review-list">
          {phone.reviews.map((review) => (
            <li key={review.id}>
              <strong>{review.display_name}</strong> · {review.rating}/5
              {review.body && <p>{review.body}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p>No reviews yet.</p>
      )}
    </article>
  );
}

function FormPage({ register = false, onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  // What the user has typed into each box.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Feedback shown under the form: { type: "success" | "error", text: "..." }.
  // A private page that sent the user here can pass a message to show first.
  const [message, setMessage] = useState(
    location.state?.message ? { type: "error", text: location.state.message } : null,
  );
  // True while waiting for the server, so the button can't be clicked twice.
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    // Stop the browser reloading the page, which is what forms do by default.
    event.preventDefault();

    setIsSubmitting(true);
    setMessage(null);

    try {
      // Register: CREATE a new user.  Log in: check the email and password.
      // Either way the server starts a session (a cookie) if it succeeds.
      const { ok, data } = await api(register ? "/users" : "/auth/login", {
        method: "POST",
        body: register ? { name, email, password } : { email, password },
      });

      if (!ok) {
        // The server replied with an error, e.g. "Email already registered"
        // or "Incorrect email or password".
        const fallback = register ? "Could not create your account." : "Could not log in.";
        setMessage({ type: "error", text: data.error || fallback });
        return;
      }

      // Success: the server sends back the user (without the password).
      // Go back to the private page that sent them here, or to their profile.
      onLogin(data);
      navigate(location.state?.from || "/profile", { replace: true });
    } catch {
      // The request never reached the server (e.g. Express isn't running).
      setMessage({ type: "error", text: "Could not reach the server. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="form-page">
      <p className="eyebrow">Phone Sniffer</p>
      <h1>{register ? "Create an account" : "Log in"}</h1>
      <form onSubmit={handleSubmit}>
        {register && (
          <label>
            Name
            <input type="text" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required />
          </label>
        )}
        <label>
          Email address
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={register ? 8 : undefined}
            required
          />
        </label>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Please wait..." : register ? "Register" : "Log in"}
        </button>
        {message && (
          <p className={`form-message form-message--${message.type}`} role="status">
            {message.text}
          </p>
        )}
      </form>
      <p>
        {register ? "Already have an account? " : "New to Phone Sniffer? "}
        <Link className="button-link" to={register ? "/login" : "/register"} state={location.state}>
          {register ? "Log in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}

// ---------- PRIVATE: the logged-in user's profile ----------
function Profile({ user, onUserLoaded, onLogout }) {
  const navigate = useNavigate();
  // "loading" while asking the server, "ready" once the details arrive, or "error".
  const [status, setStatus] = useState("loading");

  // READ: fetch the latest details for the logged-in user every time the
  // Profile page opens. The server works out who that is from the session.
  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setStatus("loading");
      try {
        const { ok, status: code, data } = await api("/users/me");
        if (cancelled) return;

        if (code === 401) {
          // The session has ended (or the account no longer exists), so log out.
          onLogout();
          navigate("/login", { replace: true });
          return;
        }
        if (!ok) throw new Error("Request failed");

        onUserLoaded(data);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    loadProfile();
    // Stop a slow reply from updating the page after the user has left it.
    return () => {
      cancelled = true;
    };
    // Only re-run if a different user logs in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  // Feedback for edit/delete: { type: "success" | "error", text: "..." }.
  const [message, setMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState("");
  // True while an update, delete or log out is waiting for the server.
  const [isBusy, setIsBusy] = useState(false);

  // LOG OUT: ask the server to destroy the session.
  const handleLogout = async () => {
    setIsBusy(true);
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // Even if the server can't be reached, forget the user in this browser.
    }
    onLogout();
    navigate("/");
  };

  const startEditing = () => {
    setNewName(user.display_name);
    setMessage(null);
    setIsEditing(true);
  };

  // UPDATE: send the new display name to the server.
  const handleSaveName = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setMessage(null);
    try {
      const { ok, data } = await api("/users/me", { method: "PUT", body: { name: newName } });
      if (!ok) {
        setMessage({ type: "error", text: data.error || "Could not update your name." });
        return;
      }
      // The server sends back the updated user; show it straight away.
      onUserLoaded(data);
      setIsEditing(false);
      setMessage({ type: "success", text: "Your name has been updated." });
    } catch {
      setMessage({ type: "error", text: "Could not reach the server. Please try again." });
    } finally {
      setIsBusy(false);
    }
  };

  // DELETE: remove the account from the database, then log out.
  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? This cannot be undone.",
    );
    if (!confirmed) return;

    setIsBusy(true);
    setMessage(null);
    try {
      const { ok, status: code, data } = await api("/users/me", { method: "DELETE" });
      if (!ok && code !== 401) {
        setMessage({ type: "error", text: data.error || "Could not delete your account." });
        setIsBusy(false);
        return;
      }
      // Deleted (or already logged out): go back to the home page.
      onLogout();
      navigate("/", { replace: true });
    } catch {
      setMessage({ type: "error", text: "Could not reach the server. Please try again." });
      setIsBusy(false);
    }
  };

  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" })
    : "Unknown";

  return (
    <section>
      <p className="eyebrow">Account</p>
      <h1>My profile</h1>
      {status === "loading" && <p role="status">Loading your details...</p>}
      {status === "error" && (
        <p className="form-message form-message--error" role="alert">
          Could not load your latest details from the server.
        </p>
      )}
      <dl className="details-list">
        <dt>Name</dt><dd>{user.display_name}</dd>
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Member since</dt><dd>{memberSince}</dd>
      </dl>

      {isEditing ? (
        <form className="profile-edit" onSubmit={handleSaveName}>
          <label>
            New name
            <input
              type="text"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              maxLength={100}
              required
            />
          </label>
          <div className="profile-actions">
            <button type="submit" disabled={isBusy}>{isBusy ? "Saving..." : "Save name"}</button>
            <button type="button" onClick={() => setIsEditing(false)} disabled={isBusy}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="profile-actions">
          <Link className="button-link" to="/favourites">My favourites</Link>
          <button type="button" onClick={startEditing} disabled={isBusy}>Edit name</button>
          <button type="button" onClick={handleLogout} disabled={isBusy}>Log out</button>
          <button type="button" className="button-danger" onClick={handleDeleteAccount} disabled={isBusy}>
            Delete account
          </button>
        </div>
      )}

      {message && (
        <p className={`form-message form-message--${message.type}`} role="status">
          {message.text}
        </p>
      )}
    </section>
  );
}

// Wraps private pages. While the login check is running it shows a short message;
// if nobody is logged in it sends them to Log in (and back here afterwards).
// This only improves the experience: the real protection is requireLogin on the server.
function RequireLogin({ user, authChecked, children }) {
  const location = useLocation();
  if (!authChecked) return <p role="status">Checking your login...</p>;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, message: "Please log in to see that page." }}
      />
    );
  }
  return children;
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // The logged-in user ({ id, email, display_name, ... }), or null if nobody is logged in.
  const [user, setUser] = useState(null);
  // False until the server has told us whether there is a session.
  const [authChecked, setAuthChecked] = useState(false);
  // Ids of the logged-in user's favourite phones (from the database).
  const [favouriteIds, setFavouriteIds] = useState([]);

  // When the website loads, ask the server who is logged in. The session cookie
  // is sent automatically; 401 means nobody is logged in.
  useEffect(() => {
    api("/users/me")
      .then(({ ok, data }) => setUser(ok ? data : null))
      .catch(() => setUser(null))
      .finally(() => setAuthChecked(true));
  }, []);

  // Load the user's favourites whenever someone logs in; clear them on log out.
  useEffect(() => {
    if (!user) {
      setFavouriteIds([]);
      return;
    }
    api("/favourites")
      .then(({ ok, data }) => ok && setFavouriteIds(data.map((phone) => phone.id)))
      .catch(() => {});
  }, [user?.id]);

  // Called when the server says the session has ended.
  const handleSessionExpired = () => {
    setUser(null);
    navigate("/login", { replace: true, state: { from: location.pathname, message: "Please log in again." } });
  };

  // Favourites are saved in the database, so they need an account.
  const onToggleFavourite = async (phoneId) => {
    if (!user) {
      navigate("/login", { state: { from: location.pathname, message: "Log in to save favourites." } });
      return;
    }

    const isFavourite = favouriteIds.includes(phoneId);
    try {
      const { ok, status } = isFavourite
        ? await api(`/favourites/${phoneId}`, { method: "DELETE" })
        : await api("/favourites", { method: "POST", body: { phoneId } });

      if (status === 401) return handleSessionExpired();
      // 404 on delete means it was already gone, which is what we wanted.
      if (!ok && !(isFavourite && status === 404)) return;

      setFavouriteIds((current) =>
        isFavourite ? current.filter((id) => id !== phoneId) : [...current, phoneId],
      );
    } catch {
      // Server unreachable: leave the favourite as it was.
    }
  };

  const favouriteProps = { favouriteIds, onToggleFavourite };

  return (
    <Layout user={user}>
      <Routes>
        {/* Public pages: anyone can search, compare and view phones. */}
        <Route path="/" element={<Home {...favouriteProps} />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/phone/:id" element={<PhoneDetails {...favouriteProps} />} />
        {/* The keys make React start each form fresh when switching between the two pages. */}
        <Route path="/login" element={<FormPage key="login" onLogin={setUser} />} />
        <Route path="/register" element={<FormPage key="register" register onLogin={setUser} />} />
        {/* Private pages: only logged-in users; everyone else is sent to Log in. */}
        <Route
          path="/favourites"
          element={
            <RequireLogin user={user} authChecked={authChecked}>
              <Favourites {...favouriteProps} onSessionExpired={handleSessionExpired} />
            </RequireLogin>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireLogin user={user} authChecked={authChecked}>
              <Profile user={user} onUserLoaded={setUser} onLogout={() => setUser(null)} />
            </RequireLogin>
          }
        />
      </Routes>
    </Layout>
  );
}
