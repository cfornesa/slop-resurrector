export function seven(a: string, b: string, c: string, d: string, e: string, f: string, g: string): string {
  return a + b + c + d + e + f + g;
}

export function five(a: string, b: string, c: string, d: string, e: string): string {
  return a + b + c + d + e;
}

export let shared = 0;

export function writeOne(): void { shared = 1; }
export function writeTwo(): void { shared = 2; }
export function writeThree(): void { shared = 3; }

export let control = 0;
export function controlOne(): void { control = 1; }
export function controlTwo(): void { control = 2; }
