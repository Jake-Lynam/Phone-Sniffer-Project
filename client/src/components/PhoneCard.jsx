import { Link } from "react-router-dom";

export default function PhoneCard({ phone, isFavourite, onToggleFavourite }) {
  return (
    <article className="phone-card">
      <div className="phone-card__image" aria-hidden="true">
        {phone.brand}
      </div>
      <div className="phone-card__body">
        <p className="eyebrow">{phone.brand}</p>
        <h3>{phone.model}</h3>
        <p>{phone.description}</p>
        <p className="phone-card__details">
          {phone.storage} · {phone.system} · {phone.rating}/5
        </p>
        <strong>€{phone.price}</strong>
        <div className="phone-card__actions">
          <Link to={`/phone/${phone.id}`}>View details</Link>
          <button type="button" onClick={() => onToggleFavourite(phone.id)}>
            {isFavourite ? "Remove favourite" : "Add to favourites"}
          </button>
        </div>
      </div>
    </article>
  );
}
