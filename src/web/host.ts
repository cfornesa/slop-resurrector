export function pathToFileURL(_path:string):{href:string} { return {href:"node:unavailable"}; }
export function fileURLToPath(url:string):string { return new URL(url).pathname; }
export function createInterface():never { throw new Error("The command line does not run in the browser."); }
export function createGraphStore():never { throw new Error("The browser does not build a graph database."); }
export function collectSubprocesses():never { throw new Error("The browser does not start programs."); }
