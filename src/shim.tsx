import * as React from "react";
export const { useState, useEffect, useRef, useMemo, useCallback, useReducer, Fragment } = React;
export function Image(p: any) {
  const src = typeof p.src === "string" && p.src.startsWith("asset:") ? "./stage-icons-logo.png" : p.src;
  return <img src={src} alt={p.alt} draggable={false} style={{ width: p.width ?? "100%", height: "100%", objectFit: p.fit ?? "contain", display: "block", aspectRatio: p.ratio }} />;
}
export function useGrokTheme() {
  return { font: { family: "'Space Grotesk', 'IBM Plex Sans Arabic', system-ui, -apple-system, 'Segoe UI', sans-serif", mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" } };
}
