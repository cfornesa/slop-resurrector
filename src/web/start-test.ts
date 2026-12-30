// The only fetch in the browser engine. The policy must block it.
export async function testBlockingRule(address: string): Promise<void> {
  let blocked = false;
  const onViolation = (event: Event): void => {
    if ((event as SecurityPolicyViolationEvent).effectiveDirective === "connect-src") blocked = true;
  };
  globalThis.addEventListener("securitypolicyviolation", onViolation);
  try {
    await fetch(address, { cache: "no-store" });
    throw new Error("This browser did not apply the blocking rule. The tool stopped. No file was read.");
  } catch (error) {
    await new Promise<void>(resolve => setTimeout(resolve, 50));
    if (!blocked) throw error;
  } finally {
    globalThis.removeEventListener("securitypolicyviolation", onViolation);
  }
}
