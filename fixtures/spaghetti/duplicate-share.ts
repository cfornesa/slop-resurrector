export function duplicateOver(flag: boolean) {
  let total = flag ? 1 : 0;
  total += 1;
  total += 1;
  total += 1;
  total += 1;
  total += 1;
  total += 1;
  const first = total + 1;
  const second = first + 1;
  const third = second + 1;
  const fourth = third + 1;
  total += 1;
  total += 1;
  total += 1;
  total += 1;
  total += 1;
  total += 1;
  return total + fourth;
}

export function duplicateUnder(flag: boolean) {
  let count = flag ? 1 : 0;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  count += 1;
  const a = count + 1;
  const b = a + 1;
  const c = b + 1;
  const d = c + 1;
  const e = d + 1;
  const f = e + 1;
  const g = f + 1;
  const h = g + 1;
  const i = h + 1;
  return count + i;
}
