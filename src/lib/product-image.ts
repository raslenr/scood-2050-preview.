/** Resolve catalogue image identifiers and stored image URLs consistently. */
export function productImageSrc(image: string | null | undefined, width = 700): string {
  const value = (image || "").trim();
  if (!value) return "/assets/scood/menu-placeholder.svg";
  if (/^(data:|https?:\/\/|\/)/i.test(value)) return value;
  return `https://images.unsplash.com/${value}?auto=format&fit=crop&w=${width}&q=80`;
}
