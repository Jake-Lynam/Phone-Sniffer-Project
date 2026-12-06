import { useState } from "react";
import { phoneImageSrc } from "../api";

// Shows a phone's photo. If the phone has no image, or the file can't be loaded,
// it shows a tile with the brand name instead, so the layout never breaks.
//
// alt: describe the photo when it's the main content (details page). Leave it
// empty ("") when the phone's name is already written next to it (cards, compare),
// so screen readers don't read the name twice.
export default function PhoneImage({ phone, className = "", alt = "", eager = false }) {
  const src = phoneImageSrc(phone.image_url);
  // Remember which address failed, so switching to another phone tries again.
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div className={`phone-image phone-image--placeholder ${className}`} aria-hidden="true">
        {phone.brand}
      </div>
    );
  }

  return (
    <div className={`phone-image ${className}`}>
      <img
        src={src}
        alt={alt}
        // Cards further down the page only load when the user scrolls near them.
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailedSrc(src)}
      />
    </div>
  );
}
