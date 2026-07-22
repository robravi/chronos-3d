import * as THREE from "three";

/**
 * Procedural canvas textures — zero network weight, generated once and cached.
 * All textures are ≤1024px and reused across material swaps.
 */

const cache = new Map<string, THREE.CanvasTexture>();

function makeTexture(
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  options?: { colorSpace?: THREE.ColorSpace; repeat?: [number, number] },
): THREE.CanvasTexture {
  const cached = cache.get(key);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = options?.colorSpace ?? THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (options?.repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...options.repeat);
  }
  return cache.set(key, texture).get(key)!;
}

/* ---------- Dial: sunburst base color (fine radial strokes) ---------- */

export function sunburstTexture(inner: string, outer: string, strokeAlpha = 0.16): THREE.CanvasTexture {
  return makeTexture(`sunburst:${inner}:${outer}`, 1024, (ctx, size) => {
    const c = size / 2;
    const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(1, outer);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    // Fine radial strokes sell the brushed-from-center finish.
    for (let i = 0; i < 1440; i++) {
      const angle = (i / 1440) * Math.PI * 2;
      const lightness = Math.random() * strokeAlpha;
      ctx.strokeStyle =
        Math.random() > 0.5
          ? `rgba(255,255,255,${lightness})`
          : `rgba(0,0,0,${lightness})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(angle) * 40, c + Math.sin(angle) * 40);
      ctx.lineTo(c + Math.cos(angle) * c, c + Math.sin(angle) * c);
      ctx.stroke();
    }
  });
}

/* ---------- Dial: full face (base finish + minute track + brand print) ---------- */

export function dialTexture(
  name: string,
  def: { inner: string; outer: string; sunburst: boolean; print: string },
): THREE.CanvasTexture {
  return makeTexture(`dial:${name}`, 1024, (ctx, size) => {
    const c = size / 2;

    if (def.sunburst) {
      const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
      gradient.addColorStop(0, def.inner);
      gradient.addColorStop(1, def.outer);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 1440; i++) {
        const angle = (i / 1440) * Math.PI * 2;
        const alpha = Math.random() * 0.14;
        ctx.strokeStyle =
          Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(c + Math.cos(angle) * 30, c + Math.sin(angle) * 30);
        ctx.lineTo(c + Math.cos(angle) * c, c + Math.sin(angle) * c);
        ctx.stroke();
      }
    } else {
      const gradient = ctx.createLinearGradient(0, 0, 0, size);
      gradient.addColorStop(0, def.inner);
      gradient.addColorStop(1, def.outer);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }

    // Minute track.
    ctx.strokeStyle = def.print;
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2;
      const isFiveMinute = i % 5 === 0;
      const inner = c * (isFiveMinute ? 0.88 : 0.91);
      const outer = c * 0.945;
      ctx.lineWidth = isFiveMinute ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(angle) * inner, c + Math.sin(angle) * inner);
      ctx.lineTo(c + Math.cos(angle) * outer, c + Math.sin(angle) * outer);
      ctx.stroke();
    }

    // Brand print.
    ctx.fillStyle = def.print;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `500 ${size * 0.052}px Georgia, serif`;
    ctx.fillText("CHRONOS", c, c - size * 0.16);
    ctx.font = `400 ${size * 0.026}px Georgia, serif`;
    ctx.globalAlpha = 0.85;
    ctx.fillText("G E N È V E", c, c - size * 0.115);
    ctx.fillText("AUTOMATIC", c, c + size * 0.17);
    ctx.globalAlpha = 1;
  });
}

/* ---------- Dial: radial anisotropy map (highlight sweeps as camera orbits) ---------- */

export function radialAnisotropyMap(): THREE.CanvasTexture {
  return makeTexture(
    "anisotropy:radial",
    256,
    (ctx, size) => {
      const image = ctx.createImageData(size, size);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const dx = x - size / 2;
          const dy = y - size / 2;
          const phi = Math.atan2(dy, dx);
          // Tangential direction => circular brushing => radial sunburst highlight.
          const index = (y * size + x) * 4;
          image.data[index] = Math.round((-Math.sin(phi) * 0.5 + 0.5) * 255);
          image.data[index + 1] = Math.round((Math.cos(phi) * 0.5 + 0.5) * 255);
          image.data[index + 2] = 255;
          image.data[index + 3] = 255;
        }
      }
      ctx.putImageData(image, 0, 0);
    },
    { colorSpace: THREE.NoColorSpace },
  );
}

/* ---------- Case: forged carbon (marbled, not woven — the luxury variant) ---------- */

export function forgedCarbonTexture(): THREE.CanvasTexture {
  return makeTexture("carbon:forged", 512, (ctx, size) => {
    ctx.fillStyle = "#131316";
    ctx.fillRect(0, 0, size, size);
    // Layered random strands of slightly varying grays.
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const length = 18 + Math.random() * 46;
      const angle = Math.random() * Math.PI;
      const shade = 22 + Math.random() * 48;
      ctx.strokeStyle = `rgba(${shade},${shade},${shade + 6},${0.35 + Math.random() * 0.4})`;
      ctx.lineWidth = 2.5 + Math.random() * 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
      ctx.stroke();
    }
  });
}

/* ---------- Strap: alligator leather (scale grid + bump) ---------- */

function drawAlligator(ctx: CanvasRenderingContext2D, size: number, base: string, highlight: string) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const columns = 4;
  const rows = 5;
  const cellWidth = size / columns;
  const cellHeight = size / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const inset = 3;
      const x = col * cellWidth + inset;
      const y = row * cellHeight + inset;
      const w = cellWidth - inset * 2;
      const h = cellHeight - inset * 2;
      const r = Math.min(w, h) * 0.28;
      const gradient = ctx.createLinearGradient(x, y, x, y + h);
      gradient.addColorStop(0, highlight);
      gradient.addColorStop(1, base);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    }
  }
}

export function alligatorTexture(color: "black" | "brown"): THREE.CanvasTexture {
  const palette =
    color === "black"
      ? { base: "#141210", highlight: "#2e2a26" }
      : { base: "#4a2c17", highlight: "#7a4a26" };
  return makeTexture(`alligator:${color}`, 512, (ctx, size) => {
    drawAlligator(ctx, size, palette.base, palette.highlight);
  }, { repeat: [1, 1.6] });
}

export function alligatorBumpMap(): THREE.CanvasTexture {
  return makeTexture(
    "alligator:bump",
    512,
    (ctx, size) => drawAlligator(ctx, size, "#404040", "#e0e0e0"),
    { colorSpace: THREE.NoColorSpace, repeat: [1, 1.6] },
  );
}

/* ---------- Strap: NATO nylon stripes + weave ---------- */

const NATO_STRIPES: Record<string, string[]> = {
  black: ["#1b1b1d"],
  olive: ["#4a4a33"],
  navy: ["#1c2740"],
  bond: ["#1b1b1d", "#5e6163", "#1b1b1d", "#5e6163", "#1b1b1d"],
};

export function natoTexture(color: keyof typeof NATO_STRIPES): THREE.CanvasTexture {
  return makeTexture(`nato:${color}`, 512, (ctx, size) => {
    const stripes = NATO_STRIPES[color];
    const bandWidth = size / stripes.length;
    stripes.forEach((stripe, index) => {
      ctx.fillStyle = stripe;
      ctx.fillRect(index * bandWidth, 0, bandWidth, size);
    });
    // Cross-hatch weave.
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1;
    for (let y = 0; y < size; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    for (let x = 0; x < size; x += 4) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
  }, { repeat: [1, 6] });
}

/* ---------- Bezel: tachymeter scale ring ---------- */

export function tachymeterTexture(): THREE.CanvasTexture {
  return makeTexture("bezel:tachymeter", 1024, (ctx, size) => {
    const c = size / 2;
    ctx.fillStyle = "#101012";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#e8e4da";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const values = [60, 65, 70, 75, 80, 90, 100, 110, 120, 130, 140, 160, 180, 200, 240, 300, 400, 500];
    for (const value of values) {
      // Tachymeter: angle where the seconds hand sits after covering 1 unit at `value` u/h.
      const seconds = 3600 / value;
      const angle = (seconds / 60) * Math.PI * 2 - Math.PI / 2;
      const radius = c * 0.82;
      ctx.save();
      ctx.translate(c + Math.cos(angle) * radius, c + Math.sin(angle) * radius);
      ctx.rotate(angle + Math.PI / 2);
      ctx.font = `600 ${size * 0.045}px system-ui, sans-serif`;
      ctx.fillText(String(value), 0, 0);
      ctx.restore();

      const tickInner = c * 0.9;
      const tickOuter = c * 0.96;
      ctx.strokeStyle = "#e8e4da";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(angle) * tickInner, c + Math.sin(angle) * tickInner);
      ctx.lineTo(c + Math.cos(angle) * tickOuter, c + Math.sin(angle) * tickOuter);
      ctx.stroke();
    }

    ctx.font = `500 ${size * 0.034}px system-ui, sans-serif`;
    ctx.fillStyle = "#c9a961";
    ctx.save();
    ctx.translate(c, c + c * 0.62);
    ctx.fillText("TACHYMETER", 0, 0);
    ctx.restore();
  });
}
