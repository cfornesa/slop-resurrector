export const sep = "/";
export const isAbsolute = (p: string): boolean => p.startsWith("/");
function normalize(p: string): string {
  const absolute = isAbsolute(p), parts: string[] = [];
  for (const part of p.split("/")) {
    if (!part || part === ".") continue;
    if (part === ".." && parts.length && parts[parts.length-1] !== "..") parts.pop();
    else if (part !== ".." || !absolute) parts.push(part);
  }
  return ((absolute ? "/" : "") + parts.join("/")) || ".";
}
export function join(...paths: string[]): string {
  const joined=paths.filter(Boolean).join("/");
  const result=normalize(joined);
  return joined.endsWith("/") && result!=="/" ? result+"/" : result;
}
export function resolve(...paths: string[]): string {
  let result = "";
  for (let i=paths.length-1;i>=0;i--) {
    result=paths[i]+(result?"/"+result:"");
    if (isAbsolute(result)) return normalize(result);
  }
  return normalize("/"+result);
}
export function relative(from: string,to: string): string {
  const a=resolve(from).split("/").filter(Boolean), b=resolve(to).split("/").filter(Boolean);
  let i=0;
  while(i<a.length && a[i]===b[i]) i++;
  return [...a.slice(i).map(()=>".."),...b.slice(i)].join("/");
}
export const basename = (p: string): string => p.replace(/\/+$/,"").split("/").pop() ?? "";
export function dirname(p: string): string {
  const s=p.replace(/\/+$/,""), i=s.lastIndexOf("/");
  return i<0 ? (isAbsolute(p)?"/":".") : i===0 ? "/" : i===1 && p.startsWith("//") ? "//" : s.slice(0,i);
}
export function extname(p: string): string {
  const n=basename(p), i=n.lastIndexOf(".");
  return i<=0 || n===".." ? "" : n.slice(i);
}
