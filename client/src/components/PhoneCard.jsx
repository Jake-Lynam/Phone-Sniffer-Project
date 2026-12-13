import { useNavigate } from "react-router-dom";
import { formatPrice } from "../api";
import PhoneImage from "./PhoneImage";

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
      <PhoneImage phone={phone} className="phone-card__image" />
      <div className="phone-card__body">
        <p className="eyebrow">{phone.brand}</p>
        <h3>{phone.model}</h3>
        <p>
          {phone.chipset} · {phone.screen_in}" screen · {phone.camera_mp} MP camera
        </p>
        <p className="phone-card__details">
          {phone.storage_gb} GB · {phone.ram_gb} GB RAM · {phone.os} · Score {phone.quality_score}/100
          {phone.avg_rating != null && ` · ${phone.avg_rating}/5 (${phone.review_count})`}
        </p>
        <strong>From {formatPrice(phone.lowest_price)}</strong>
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
