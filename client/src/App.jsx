import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import PhoneCard from "./components/PhoneCard";
import { phones } from "./data/phones";

function PhoneGrid({ favouriteIds, onToggleFavourite, filteredPhones = phones }) {
  return (
    <div className="phone-grid">
      {filteredPhones.map((phone) => (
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

function Home({ favouriteIds, onToggleFavourite }) {
  const [query, setQuery] = useState("");
  const filteredPhones = phones.filter((phone) =>
    `${phone.brand} ${phone.model}`.toLowerCase().includes(query.toLowerCase()),
  );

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
          placeholder="e.g. iPhone 15"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </section>
      <section>
        <div className="section-heading">
          <h2>Featured phones</h2>
          <span>{filteredPhones.length} phones</span>
        </div>
        <PhoneGrid
          favouriteIds={favouriteIds}
          onToggleFavourite={onToggleFavourite}
          filteredPhones={filteredPhones}
        />
      </section>
    </>
  );
}

function Compare() {
  return (
    <section>
      <p className="eyebrow">Compare</p>
      <h1>Compare phones</h1>
      <p>Select phones to compare their specifications.</p>
      <div className="comparison-table">
        <div className="comparison-row comparison-row--heading">
          <strong>Specification</strong>
          {phones.slice(0, 2).map((phone) => <strong key={phone.id}>{phone.model}</strong>)}
        </div>
        {[
          ["Brand", "brand"],
          ["Price", "price"],
          ["Storage", "storage"],
          ["Operating system", "system"],
          ["Rating", "rating"],
        ].map(([label, key]) => (
          <div className="comparison-row" key={key}>
            <strong>{label}</strong>
            {phones.slice(0, 2).map((phone) => (
              <span key={phone.id}>{key === "price" ? `€${phone[key]}` : phone[key]}</span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function Favourites({ favouriteIds, onToggleFavourite }) {
  const favouritePhones = phones.filter((phone) => favouriteIds.includes(phone.id));
  return (
    <section>
      <p className="eyebrow">Saved phones</p>
      <h1>My favourites</h1>
      {favouritePhones.length ? (
        <PhoneGrid favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} filteredPhones={favouritePhones} />
      ) : (
        <div className="empty-state">
          <p>You do not have any favourite phones yet.</p>
          <Link className="button-link" to="/">Browse phones</Link>
        </div>
      )}
    </section>
  );
}

function PhoneDetails({ favouriteIds, onToggleFavourite }) {
  const phone = phones[0];
  return (
    <article>
      <Link className="button-link" to="/">Back to phones</Link>
      <p className="eyebrow">{phone.brand}</p>
      <h1>{phone.model}</h1>
      <p>{phone.description}</p>
      <dl className="details-list">
        <dt>Price</dt><dd>€{phone.price}</dd>
        <dt>Storage</dt><dd>{phone.storage}</dd>
        <dt>Operating system</dt><dd>{phone.system}</dd>
        <dt>Rating</dt><dd>{phone.rating}/5</dd>
      </dl>
      <button type="button" onClick={() => onToggleFavourite(phone.id)}>
        {favouriteIds.includes(phone.id) ? "Remove favourite" : "Add to favourites"}
      </button>
    </article>
  );
}

function FormPage({ register = false, onLogin }) {
  const navigate = useNavigate();
  // What the user has typed into each box.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Feedback shown under the form: { type: "success" | "error", text: "..." }.
  const [message, setMessage] = useState(null);
  // True while waiting for the server, so the button can't be clicked twice.
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    // Stop the browser reloading the page, which is what forms do by default.
    event.preventDefault();

    setIsSubmitting(true);
    setMessage(null);

    try {
      // Register: CREATE a new user.  Log in: check the email and password.
      // "/api/..." goes through the Vite proxy to Express on port 3000.
      const response = await fetch(register ? "/api/users" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(register ? { name, email, password } : { email, password }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        // The server replied with an error, e.g. "Email already registered"
        // or "Incorrect email or password".
        const fallback = register ? "Could not create your account." : "Could not log in.";
        setMessage({ type: "error", text: data.error || fallback });
        return;
      }

      // Success: the server sends back the user (without the password).
      // Log them in and take them to their profile.
      onLogin(data);
      navigate("/profile");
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
            <input type="text" value={name} onChange={(event) => setName(event.target.value)} required />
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
        <Link className="button-link" to={register ? "/login" : "/register"}>
          {register ? "Log in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}

function Profile({ user, onUserLoaded, onLogout }) {
  const navigate = useNavigate();
  // "loading" while asking the server, "ready" once the details arrive, or "error".
  const [status, setStatus] = useState("loading");

  // READ: fetch the latest details for this user from the database
  // every time the Profile page opens.
  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setStatus("loading");
      try {
        const response = await fetch(`/api/users/${user.id}`);
        if (cancelled) return;

        if (response.status === 404) {
          // The account no longer exists in the database, so log out.
          onLogout();
          navigate("/login", { replace: true });
          return;
        }
        if (!response.ok) throw new Error("Request failed");

        const data = await response.json();
        if (cancelled) return;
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

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  // Feedback for edit/delete: { type: "success" | "error", text: "..." }.
  const [message, setMessage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState("");
  // True while an update or delete is waiting for the server.
  const [isBusy, setIsBusy] = useState(false);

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
      const response = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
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
      const response = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
      if (!response.ok && response.status !== 404) {
        const data = await response.json().catch(() => ({}));
        setMessage({ type: "error", text: data.error || "Could not delete your account." });
        setIsBusy(false);
        return;
      }
      // Deleted (or already gone): log out and go back to the home page.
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

// Key used to remember the logged-in user in the browser between page reloads.
const USER_STORAGE_KEY = "phone-sniffer-user";

function loadSavedUser() {
  try {
    return JSON.parse(window.localStorage.getItem(USER_STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

export default function App() {
  // The logged-in user ({ id, email, display_name, ... }), or null if nobody is logged in.
  const [user, setUser] = useState(loadSavedUser);

  // Keep the browser's copy in sync whenever someone logs in or out.
  useEffect(() => {
    try {
      if (user) window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      else window.localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Storage can be blocked (e.g. private browsing); the app still works without it.
    }
  }, [user]);

  const [favouriteIds, setFavouriteIds] = useState([]);
  const onToggleFavourite = (id) => {
    setFavouriteIds((current) =>
      current.includes(id) ? current.filter((favouriteId) => favouriteId !== id) : [...current, id],
    );
  };

  return (
    <Layout user={user}>
      <Routes>
        <Route path="/" element={<Home favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/favourites" element={<Favourites favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
        <Route path="/phone/:id" element={<PhoneDetails favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
        {/* The keys make React start each form fresh when switching between the two pages. */}
        <Route path="/login" element={<FormPage key="login" onLogin={setUser} />} />
        <Route path="/register" element={<FormPage key="register" register onLogin={setUser} />} />
        {/* Only logged-in users can see Profile; everyone else is sent to Log in. */}
        <Route
          path="/profile"
          element={user ? <Profile user={user} onUserLoaded={setUser} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </Layout>
  );
}
