// A connect-src violation is required. A network error alone is not proof.
export async function testNetworkLimit(address: string): Promise<boolean> {
  let blocked = false;
  const onViolation = (event: Event): void => {
    if ((event as SecurityPolicyViolationEvent).effectiveDirective === "connect-src") blocked = true;
  };
  globalThis.addEventListener("securitypolicyviolation", onViolation);
  try {
    await fetch(address, { cache: "no-store" });
    return false;
  } catch {
    await new Promise<void>(resolve => setTimeout(resolve, 100));
    return blocked;
  } finally {
    globalThis.removeEventListener("securitypolicyviolation", onViolation);
  }
}
