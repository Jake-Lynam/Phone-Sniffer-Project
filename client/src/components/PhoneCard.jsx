import { useNavigate } from "react-router-dom";

export default function PhoneCard({ phone, isFavourite, onToggleFavourite }) {
  const navigate = useNavigate();
  const openDetails = () => navigate(`/phone/${phone.id}`);

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDetails();
    }
  };

  return (
    <article
      className="phone-card"
      onClick={openDetails}
      onKeyDown={handleKeyDown}
      role="link"
      tabIndex="0"
    >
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
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleFavourite(phone.id);
            }}
          >
            {isFavourite ? "Remove favourite" : "Add to favourites"}
          </button>
        </div>
      </div>
    </article>
  );
}
