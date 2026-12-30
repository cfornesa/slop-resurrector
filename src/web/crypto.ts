import { sha256 } from "./sha256.js";
export function createHash(algorithm: string) {
  if (algorithm !== "sha256") throw new Error("The hash is not supported.");
  const parts: Uint8Array[] = [];
  return {
    update(value: string | Uint8Array) {
      parts.push(typeof value === "string" ? new TextEncoder().encode(value) : value);
      return this;
    },
    digest(encoding: string) {
      if (encoding !== "hex") throw new Error("The encoding is not supported.");
      const bytes = new Uint8Array(parts.reduce((n,p)=>n+p.length,0));
      let offset=0;
      for (const part of parts) { bytes.set(part,offset); offset+=part.length; }
      return sha256(bytes);
    }
  };
}
