/**
 * PumpkinIcon — a little jack-o'-lantern used on Halloween-styled
 * add-to-cart buttons (swapped in for the shopping bag while the
 * Halloween season is active). Body inherits currentColor (ember);
 * the carved face glows warm candlelight.
 */
export function PumpkinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {/* Pumpkin body */}
      <path d="M12,2C11.5,2,11.1,2.3,10.9,2.7L10.3,4.6C7.3,5.1,5,7.7,5,10.8c0,0.5,0.1,1.1,0.2,1.6c-0.6,0.5-1,1.3-1,2.1 c0,1.5,1.1,2.8,2.6,3.1c1.2,1.8,3.1,2.9,5.2,2.9s4-1.1,5.2-2.9c1.5-0.2,2.6-1.5,2.6-3.1c0-0.8-0.4-1.6-1-2.1 c0.1-0.5,0.2-1.1,0.2-1.6c0-3.1-2.3-5.7-5.3-6.2l-0.6-1.9C12.9,2.3,12.5,2,12,2z M10.5,10c0.8,0,1.5,0.7,1.5,1.5S11.3,13,10.5,13 S9,12.3,9,11.5S9.7,10,10.5,10z M13.5,10c0.8,0,1.5,0.7,1.5,1.5S14.3,13,13.5,13S12,12.3,12,11.5S12.7,10,13.5,10z M12,15 c1.5,0,2.5,0.5,3,1c-0.5,1-1.5,2-3,2s-2.5-1-3-2C9.5,15.5,10.5,15,12,15z" />
      {/* Glowing carved face */}
      <g fill="#ffd9b0">
        <circle cx="10.5" cy="11.5" r="1.1" />
        <circle cx="13.5" cy="11.5" r="1.1" />
        <path d="M9.2,15.2c0.6,0.4,1.6,0.7,2.8,0.7s2.2-0.3,2.8-0.7c-0.5,0.9-1.5,1.7-2.8,1.7S9.7,16.1,9.2,15.2z" />
      </g>
    </svg>
  );
}

export default PumpkinIcon;
