import { profile } from "./data";

export interface HeroSocialLink {
  platform: "github" | "instagram" | "discord" | "linkedin";
  label: string;
  href: string;
}

export interface HeroSignatureConfig {
  viewBox: string;
  strokes: readonly string[];
  dots: readonly { cx: number; cy: number; r: number }[];
}

export interface HeroConfig {
  displayName: string;
  logoSrc: string;
  logoSvgSrc: string;
  logoAlt: string;
  roleLabel: string;
  roleValue: string;
  roleAffiliation: string;
  locationLabel: string;
  locationText: string;
  timezone: string;
  clockFormat24h: boolean;
  socialLinks: readonly HeroSocialLink[];
  bioText: string;
  ctaLabel: string;
  ctaHref: string;
  portraitImageSrc: string;
  secondaryPhotos: readonly string[];
  signatureSvg: HeroSignatureConfig;
}

const SIGNATURE_MAIN_STROKE =
  "M 50.0 264.0 C 52.4 266.2, 58.6 274.4, 66.0 279.0 C 73.3 283.6, 85.3 292.1, 99.0 295.0 C 112.7 297.9, 146.7 298.1, 157.0 298.0 C 167.3 297.9, 164.4 296.6, 168.0 294.0 C 171.6 291.4, 176.5 287.3, 181.0 281.0 C 185.5 274.7, 194.2 260.2, 198.0 252.0 C 201.8 243.8, 204.9 232.9, 206.0 226.0 C 207.1 219.1, 208.8 214.1, 205.0 206.0 C 201.2 197.9, 186.8 179.9, 181.0 172.0 C 175.2 164.1, 170.8 157.8, 166.0 153.0 C 161.2 148.2, 156.1 143.0, 149.0 140.0 C 141.9 137.0, 125.9 133.2, 119.0 133.0 C 112.1 132.8, 105.2 135.8, 103.0 139.0 C 100.8 142.2, 102.7 149.5, 104.0 154.0 C 105.3 158.5, 108.1 163.9, 112.0 169.0 C 115.9 174.1, 125.3 184.6, 130.0 188.0 C 134.7 191.4, 133.7 195.6, 143.0 192.0 C 152.3 188.4, 182.7 169.7, 192.0 164.0 C 201.3 158.3, 198.4 157.9, 205.0 154.0 C 211.6 150.1, 230.0 142.1, 236.0 138.0 C 242.0 133.9, 243.7 133.0, 245.0 127.0 C 246.3 121.0, 245.6 104.9, 245.0 98.0 C 244.4 91.1, 243.4 86.1, 241.0 81.0 C 238.6 75.9, 233.8 68.8, 229.0 64.0 C 224.2 59.2, 218.9 53.4, 209.0 49.0 C 199.1 44.6, 178.6 36.8, 163.0 35.0 C 147.4 33.2, 119.7 35.4, 105.0 37.0 C 90.3 38.6, 73.7 42.9, 65.0 46.0 C 56.3 49.1, 50.6 54.1, 47.0 58.0 C 43.4 61.9, 42.0 66.5, 41.0 72.0 C 40.0 77.5, 35.6 86.5, 40.0 95.0 C 44.4 103.5, 61.6 121.5, 70.0 129.0 C 78.4 136.5, 78.3 136.8, 96.0 145.0 C 113.7 153.2, 172.7 176.5, 188.0 184.0 C 203.3 191.5, 193.5 188.2, 198.0 195.0 C 202.5 201.8, 210.1 219.6, 218.0 229.0 C 225.9 238.4, 240.5 250.7, 251.0 258.0 C 261.5 265.4, 278.7 275.0, 288.0 278.0 C 297.3 281.0, 308.1 279.1, 313.0 278.0 C 317.9 276.9, 316.1 278.1, 321.0 271.0 C 325.9 263.9, 337.1 229.7, 346.0 231.0 C 354.9 232.3, 373.1 272.5, 380.0 280.0 C 386.9 287.5, 387.6 281.8, 392.0 281.0 C 396.4 280.2, 403.3 279.5, 409.0 275.0 C 414.7 270.5, 425.4 251.6, 430.0 251.0 C 434.6 250.4, 435.2 264.7, 440.0 271.0 C 444.8 277.3, 456.6 288.9, 462.0 293.0 C 467.4 297.1, 471.2 298.3, 476.0 298.0 C 480.8 297.7, 490.2 293.1, 494.0 291.0 C 497.8 288.9, 498.8 288.9, 501.0 284.0 C 503.2 279.1, 507.8 265.6, 509.0 258.0 C 510.2 250.3, 510.2 242.4, 509.0 233.0 C 507.8 223.6, 505.9 210.8, 501.0 195.0 C 496.1 179.2, 480.6 142.6, 476.0 128.0 C 471.4 113.5, 472.7 107.6, 470.0 98.0 C 467.3 88.4, 456.9 71.0, 458.0 64.0 C 459.1 57.0, 470.4 53.7, 477.0 51.0 C 483.6 48.3, 494.1 46.8, 502.0 46.0 C 509.9 45.2, 521.5 44.4, 530.0 46.0 C 538.5 47.6, 554.6 55.4, 559.0 57.0";

const SIGNATURE_STRIKE_STROKE =
  "M 47.0 129.0 C 56.8 129.3, 68.2 122.6, 112.0 131.0 C 155.8 139.4, 280.5 174.1, 339.0 185.0 C 397.5 195.9, 474.4 200.4, 502.0 204.0 C 529.6 207.6, 517.9 206.6, 523.0 209.0 C 528.1 211.4, 534.0 218.3, 536.0 220.0";

const SIGNATURE_BAR_STROKE =
  "M 437.0 152.0 C 443.1 152.8, 461.1 156.2, 478.0 157.0 C 494.9 157.8, 539.2 157.0, 550.0 157.0";

const SIGNATURE_DOTS = [
  { cx: 306.4, cy: 149.0, r: 2.9 },
  { cx: 355.3, cy: 100.9, r: 2.9 },
  { cx: 396.1, cy: 154.3, r: 2.9 },
] as const;

export const SECONDARY_MOSAIC_PHOTOS = [
  "/passage/passage-1.jpg",
  "/passage/passage-2.jpg",
  "/passage/passage-3.jpg",
  "/passage/passage-4.jpg",
  "/passage/passage-5.jpg",
  "/passage/passage-6.jpg",
  "/passage/passage-7.jpg",
  "/passage/passage-8.jpg",
  "/passage/passage-9.jpg",
  "/passage/passage-10.jpg",
  "/passage/passage-11.jpg",
  "/passage/passage-12.jpg",
  "/passage/passage-13.jpg",
  "/passage/passage-14.jpg",
  "/passage/passage-15.jpg",
  "/passage/passage-16.jpg",
  "/passage/passage-17.jpg",
  "/passage/passage-18.jpg",
  "/passage/passage-19.jpg",
  "/passage/passage-20.jpg",
] as const;

export const HERO_CONFIG: HeroConfig = {
  displayName: profile.name,
  logoSrc: "/assets/logo.png",
  logoSvgSrc: "/assets/logo.svg",
  logoAlt: `${profile.name} monogram mark`,
  roleLabel: "Currently:",
  roleValue: "IT Student,",
  roleAffiliation: "SMKS PGRI 3 Malang",
  locationLabel: "Based in:",
  locationText: "Malang, Indonesia",
  timezone: "Asia/Jakarta",
  clockFormat24h: true,
  socialLinks: [
    { platform: "github", label: "GitHub", href: profile.github },
    { platform: "instagram", label: "Instagram", href: profile.instagram },
    { platform: "discord", label: "Discord", href: profile.discord },
    { platform: "linkedin", label: "LinkedIn", href: profile.linkedin },
  ],
  bioText:
    "I am an IT student majoring in Software Engineering, currently learning the fundamentals of programming and exploring web development through hands-on projects. Dedicated to growing my technical knowledge and problem-solving abilities, I focus on building a strong foundation as an aspiring developer.",
  ctaLabel: "Explore my work",
  ctaHref: "#projects",
  portraitImageSrc: "/assets/hero-portrait.png",
  secondaryPhotos: SECONDARY_MOSAIC_PHOTOS,
  signatureSvg: {
    viewBox: "25 20 550 295",
    strokes: [SIGNATURE_MAIN_STROKE, SIGNATURE_STRIKE_STROKE, SIGNATURE_BAR_STROKE],
    dots: SIGNATURE_DOTS,
  },
};
