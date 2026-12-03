"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface PreloaderLogoDrawProps {
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Exact filled vector silhouette from `/assets/logo.svg`, revealed sequentially
 * from letter R through letter H over 3.0s via per-glyph directional SVG masks
 * so beveled edges stay razor-sharp without hollow stroke artifacts.
 */
export default function PreloaderLogoDraw({
  reducedMotion = false,
  className,
}: PreloaderLogoDrawProps) {
  const uid = useId().replace(/:/g, "");
  const maskRId = `preloader-mask-r-${uid}`;
  const maskHId = `preloader-mask-h-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 496 490"
      fill="none"
      aria-hidden="true"
      className={cn("select-none overflow-visible", className)}
    >
      {!reducedMotion && (
        <defs>
          {/* Mask for letter R: vertical stem -> upper bowl -> diagonal leg (0.00s - 1.62s) */}
          <mask id={maskRId} maskUnits="userSpaceOnUse">
            <path
              d="M 62 -70 L 62 465"
              stroke="#FFFFFF"
              strokeWidth="132"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              pathLength={1}
              className="rh-draw-stroke rh-draw-r1"
            />
            <path
              d="M 48 44 L 206 44 C 274 44 304 88 304 146 C 304 204 258 232 186 232 L 62 232"
              stroke="#FFFFFF"
              strokeWidth="118"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              pathLength={1}
              className="rh-draw-stroke rh-draw-r2"
            />
            <path
              d="M 72 254 L 165 258 L 344 488"
              stroke="#FFFFFF"
              strokeWidth="114"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              pathLength={1}
              className="rh-draw-stroke rh-draw-r3"
            />
          </mask>

          {/* Mask for letter H: left stem -> crossbar -> right stem (1.52s - 3.00s) */}
          <mask id={maskHId} maskUnits="userSpaceOnUse">
            <path
              d="M 200 -70 L 200 496"
              stroke="#FFFFFF"
              strokeWidth="124"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              pathLength={1}
              className="rh-draw-stroke rh-draw-h1"
            />
            <path
              d="M 216 245 L 424 245"
              stroke="#FFFFFF"
              strokeWidth="84"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              pathLength={1}
              className="rh-draw-stroke rh-draw-h2"
            />
            <path
              d="M 434.5 -70 L 434.5 465"
              stroke="#FFFFFF"
              strokeWidth="124"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              pathLength={1}
              className="rh-draw-stroke rh-draw-h3"
            />
          </mask>
        </defs>
      )}

      <g
        id="preloader-letter-r"
        fill="#F5F5F5"
        fillRule="evenodd"
        mask={reducedMotion ? undefined : `url(#${maskRId})`}
      >
        <path d="M 13.2 13.2 L 18.0 14.0 L 128.0 14.0 L 129.8 13.2 L 133.8 14.2 L 144.8 25.2 L 149.8 34.2 L 152.0 41.0 L 151.0 42.0 L 61.0 42.0 L 22.8 19.2 L 17.2 16.8 Z" />
        <path d="M 15.2 23.2 L 18.8 24.2 L 37.2 35.8 L 51.8 43.2 L 56.8 46.2 L 58.0 48.0 L 58.0 413.0 L 60.0 415.0 L 63.0 415.0 L 64.0 414.0 L 64.0 256.0 L 64.8 255.2 L 93.0 284.0 L 93.0 404.0 L 94.0 406.0 L 94.0 411.0 L 98.2 422.8 L 104.2 431.8 L 111.2 438.8 L 116.8 442.2 L 114.8 443.8 L 113.0 443.0 L 6.2 442.8 L 18.8 430.8 L 21.8 426.8 L 25.8 418.8 L 29.0 408.0 L 29.0 51.0 L 25.8 39.2 L 22.8 33.2 Z" />
        <path d="M 248.2 24.2 L 250.0 24.0 L 253.8 25.2 L 265.8 31.2 L 281.8 42.2 L 298.8 58.2 L 312.8 77.2 L 318.8 88.2 L 327.0 110.0 L 330.0 123.0 L 330.0 127.0 L 331.0 129.0 L 331.0 137.0 L 332.0 139.0 L 332.0 152.0 L 331.0 154.0 L 331.0 163.0 L 330.0 165.0 L 330.0 170.0 L 322.8 194.8 L 314.8 211.8 L 301.8 230.8 L 284.8 247.8 L 269.8 258.8 L 250.8 268.8 L 236.0 274.0 L 233.2 274.2 L 231.0 276.0 L 344.2 447.8 L 347.2 451.8 L 363.2 467.8 L 374.8 475.2 L 374.0 476.0 L 353.0 470.0 L 333.0 463.0 L 331.0 463.0 L 318.2 458.8 L 315.2 456.8 L 303.2 438.8 L 301.8 435.2 L 293.2 423.8 L 291.8 420.2 L 262.2 376.8 L 260.8 373.2 L 225.2 320.8 L 223.8 317.2 L 194.2 273.8 L 192.8 270.2 L 180.0 251.0 L 181.0 250.0 L 209.0 250.0 L 211.0 249.0 L 221.0 248.0 L 237.8 242.8 L 251.8 235.8 L 264.8 226.8 L 279.8 211.8 L 288.8 198.8 L 294.8 186.8 L 299.0 175.0 L 301.0 167.0 L 301.0 163.0 L 302.0 161.0 L 302.0 155.0 L 303.0 153.0 L 303.0 139.0 L 302.0 137.0 L 302.0 131.0 L 301.0 129.0 L 300.0 121.0 L 295.8 108.2 L 287.8 92.2 L 276.8 77.2 L 267.8 68.2 L 258.8 61.2 L 252.8 57.2 L 239.2 50.8 L 239.0 45.0 L 242.2 33.2 L 245.2 27.2 Z" />
        <path d="M 70.2 49.2 L 152.0 49.0 L 153.0 50.0 L 153.0 76.0 L 151.0 78.0 L 99.0 78.0 Z" />
        <path d="M 64.2 54.2 L 65.8 54.2 L 93.0 82.0 L 93.0 211.0 L 65.0 239.0 L 64.0 238.0 Z" />
        <path d="M 239.2 58.2 L 240.8 58.2 L 248.8 62.2 L 257.8 68.2 L 272.8 82.2 L 284.8 99.2 L 291.8 115.2 L 294.0 123.0 L 294.0 126.0 L 296.0 133.0 L 296.0 144.0 L 296.8 145.2 L 296.0 147.0 L 296.0 159.0 L 295.0 161.0 L 295.0 165.0 L 289.8 182.8 L 283.8 194.8 L 275.8 206.8 L 259.8 222.8 L 247.8 230.8 L 230.8 238.8 L 214.0 243.0 L 208.0 243.0 L 206.0 244.0 L 69.2 243.8 L 98.0 215.0 L 206.0 215.0 L 208.0 214.0 L 216.0 213.0 L 231.8 206.8 L 239.8 201.8 L 249.8 192.8 L 256.8 183.8 L 263.8 169.8 L 267.0 158.0 L 268.0 142.0 L 267.0 140.0 L 266.0 130.0 L 262.8 120.2 L 257.8 110.2 L 252.8 103.2 L 241.8 92.2 L 239.2 90.8 Z" />
        <path d="M 69.2 250.2 L 171.8 250.2 L 311.2 461.8 L 313.2 463.8 L 345.0 474.0 L 347.0 474.0 L 367.0 481.0 L 369.0 481.0 L 381.8 485.8 L 292.2 485.8 L 156.8 280.2 L 155.0 279.0 L 97.2 278.8 Z" />
      </g>

      <g
        id="preloader-letter-h"
        fill="#F5F5F5"
        fillRule="evenodd"
        mask={reducedMotion ? undefined : `url(#${maskHId})`}
      >
        <path d="M 149.2 5.2 L 250.8 5.2 L 239.2 16.2 L 236.2 20.2 L 230.2 32.2 L 228.0 42.0 L 228.0 195.0 L 219.8 199.8 L 208.0 203.0 L 200.0 203.0 L 199.0 202.0 L 198.8 34.2 L 150.2 6.8 Z" />
        <path d="M 379.2 5.2 L 481.8 5.2 L 480.8 6.8 L 473.2 10.2 L 459.8 18.8 L 447.2 25.2 L 440.8 29.8 L 435.2 32.2 L 432.0 35.0 L 431.8 237.8 L 403.0 209.0 L 403.0 44.0 L 402.0 42.0 L 401.0 34.0 L 395.8 22.2 L 387.8 12.2 L 386.2 11.8 Z" />
        <path d="M 150.2 14.2 L 151.8 14.2 L 153.2 15.8 L 165.8 22.2 L 172.2 26.8 L 189.8 36.2 L 193.0 39.0 L 193.0 202.0 L 192.0 203.0 L 165.0 203.0 L 164.0 202.0 L 164.0 43.0 L 160.8 30.2 L 157.8 24.2 Z" />
        <path d="M 479.2 14.2 L 480.8 14.8 L 474.2 22.2 L 470.2 30.2 L 467.0 41.0 L 467.0 408.0 L 468.0 410.0 L 468.0 413.0 L 472.2 423.8 L 476.2 429.8 L 489.8 442.8 L 384.0 443.0 L 382.8 443.8 L 381.0 443.0 L 379.2 443.8 L 379.2 442.2 L 384.8 438.8 L 390.8 432.8 L 395.8 425.8 L 399.8 417.8 L 403.0 404.0 L 403.0 282.0 L 431.2 253.2 L 432.0 254.0 L 432.0 414.0 L 433.0 415.0 L 436.0 415.0 L 438.0 413.0 L 438.0 39.0 L 439.2 37.2 L 444.8 34.8 Z" />
        <path d="M 327.2 213.2 L 397.0 213.0 L 425.8 241.8 L 308.0 242.0 L 307.2 241.2 L 316.8 229.8 L 322.8 220.8 L 325.2 215.2 Z" />
        <path d="M 301.2 248.2 L 425.0 248.0 L 426.0 249.0 L 398.0 277.0 L 262.0 277.0 L 261.2 276.2 L 264.2 274.2 L 273.8 269.8 L 282.8 263.8 Z" />
        <path d="M 164.2 313.2 L 165.8 314.2 L 193.0 356.0 L 193.0 452.0 L 189.8 454.8 L 152.0 476.0 L 151.2 475.2 L 153.8 472.8 L 159.8 462.8 L 162.0 457.0 L 164.0 448.0 Z" />
        <path d="M 199.2 366.2 L 200.8 367.2 L 227.8 408.2 L 228.0 450.0 L 230.0 458.0 L 236.2 470.8 L 244.2 479.8 L 251.8 485.8 L 148.2 485.8 L 151.2 483.2 L 158.8 479.8 L 165.2 475.2 L 172.8 471.8 L 198.8 456.8 Z" />
      </g>
    </svg>
  );
}
