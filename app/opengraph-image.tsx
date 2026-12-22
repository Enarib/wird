import { ImageResponse } from "next/og";
import { couleur } from "@/composants/natte";

export const alt = "Une natte tressée aux couleurs de Wird";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAS = 1200 / 27;

export default function Image() {
  return new ImageResponse(
    (
      <svg width="1200" height="630" viewBox="0 0 1200 630">
        <rect width="1200" height="630" fill="#151d42" />
        {Array.from({ length: 27 * 15 }, (_, i) => {
          const [x, y] = [i % 27, Math.floor(i / 27)];
          const h = (x + y) % 2 === 0;
          return (
            <rect
              key={i}
              x={(x + (h ? 0 : 0.09)) * PAS}
              y={(y + (h ? 0.09 : 0)) * PAS}
              width={(h ? 1 : 0.82) * PAS}
              height={(h ? 0.82 : 1) * PAS}
              fill={couleur(x, y)}
            />
          );
        })}
      </svg>
    ),
    size,
  );
}
