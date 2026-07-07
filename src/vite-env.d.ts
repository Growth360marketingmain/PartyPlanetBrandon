/// <reference types="vite/client" />

// vite-imagetools query-string imports (e.g. "@/assets/x.jpg?as=picture").
// The package doesn't ship a `client` types entry, so we declare the
// modules ourselves so TS accepts the ?query suffixes we use.
declare module "*&as=picture" {
  const out: {
    sources: Record<string, string>;
    img: { src: string; w: number; h: number };
  };
  export default out;
}
declare module "*?as=picture" {
  const out: {
    sources: Record<string, string>;
    img: { src: string; w: number; h: number };
  };
  export default out;
}
declare module "*&format=webp" {
  const src: string;
  export default src;
}
declare module "*&format=avif" {
  const src: string;
  export default src;
}
declare module "*&format=jpg" {
  const src: string;
  export default src;
}
