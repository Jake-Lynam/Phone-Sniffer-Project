import { useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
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

function FormPage({ register = false }) {
  return (
    <section className="form-page">
      <p className="eyebrow">Phone Sniffer</p>
      <h1>{register ? "Create an account" : "Log in"}</h1>
      <form onSubmit={(event) => event.preventDefault()}>
        {register && <label>Name<input type="text" required /></label>}
        <label>Email address<input type="email" required /></label>
        <label>Password<input type="password" required /></label>
        <button type="submit">{register ? "Register" : "Log in"}</button>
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

function Profile() {
  return (
    <section>
      <p className="eyebrow">Account</p>
      <h1>My profile</h1>
      <dl className="details-list">
        <dt>Name</dt><dd>Not available</dd>
        <dt>Email</dt><dd>Not available</dd>
      </dl>
      <button type="button">Log out</button>
    </section>
  );
}

export default function App() {
  const [favouriteIds, setFavouriteIds] = useState([]);
  const onToggleFavourite = (id) => {
    setFavouriteIds((current) =>
      current.includes(id) ? current.filter((favouriteId) => favouriteId !== id) : [...current, id],
    );
  };

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/favourites" element={<Favourites favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
        <Route path="/phone/:id" element={<PhoneDetails favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
        <Route path="/login" element={<FormPage />} />
        <Route path="/register" element={<FormPage register />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Layout>
  );
}
