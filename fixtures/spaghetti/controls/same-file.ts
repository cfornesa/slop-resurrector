function first(): string { return second(); }
function second(): string { return first(); }
export function run(): string { return first(); }
