import { SvgMeta } from '../types';

export async function extractSvgMeta(file: File): Promise<{ meta: SvgMeta; previewUrl: string }> {
  const text = await file.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "image/svg+xml");
  const svg = doc.querySelector("svg");
  
  if (!svg) {
    throw new Error("SVG root not found");
  }

  const widthAttr = svg.getAttribute("width") || "";
  const heightAttr = svg.getAttribute("height") || "";
  const viewBox = svg.getAttribute("viewBox") || undefined;

  const parseSize = (v: string) => {
    const trimmed = v.trim();
    if (!trimmed) return { n: undefined, unit: undefined as SvgMeta["unit"] };
    
    const m = trimmed.match(/^([\d.]+)\s*(px|mm|cm|in)?$/i);
    if (!m) {
      // Try to parse as number only
      const num = parseFloat(trimmed);
      if (!isNaN(num)) {
        return { n: num, unit: "px" as const };
      }
      return { n: undefined, unit: undefined as SvgMeta["unit"] };
    }
    return { 
      n: Number(m[1]), 
      unit: (m[2]?.toLowerCase() as SvgMeta["unit"]) || "px" 
    };
  };

  let w = parseSize(widthAttr);
  let h = parseSize(heightAttr);

  // If no width/height, try viewBox
  if (!w.n && !h.n && viewBox) {
    const vbParts = viewBox.split(/\s+/);
    if (vbParts.length >= 4) {
      w = { n: parseFloat(vbParts[2]), unit: "px" as const };
      h = { n: parseFloat(vbParts[3]), unit: "px" as const };
    }
  }

  const meta: SvgMeta = {
    width: w.n,
    height: h.n,
    unit: w.unit && h.unit && w.unit === h.unit ? w.unit : w.unit || h.unit || "px",
    viewBox,
    derivedFrom: w.n && h.n ? "widthHeight" : viewBox ? "viewBox" : "unknown",
  };

  // Preview: object URL
  const previewUrl = URL.createObjectURL(file);
  return { meta, previewUrl };
}

