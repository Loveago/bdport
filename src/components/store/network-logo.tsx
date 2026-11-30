/**
 * Brand-accurate network logo tiles using the official carrier badges.
 */
const NETWORK_IMAGE_MAP: Record<string, string> = {
  MTN: "/networks/mtn.png",
  TELECEL: "/networks/telecel.png",
  AIRTELTIGO: "/networks/airteltigo.png",
  AIRTELTIGO_BIGTIME: "/networks/airteltigo.png",
};

export function NetworkLogo({ network, className = "" }: { network: string; className?: string }) {
  const src = NETWORK_IMAGE_MAP[network] ?? "/networks/mtn.png";

  return (
    <img
      src={src}
      alt={`${network} logo`}
      className={className}
      loading="lazy"
      decoding="async"
    />
  );
}
