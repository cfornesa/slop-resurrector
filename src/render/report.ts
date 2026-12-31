import { writeFile } from "../node-file-layer.js";
import { join } from "../node-file-layer.js";
import type { IntentRecord, ExcludedLine, MarkerNote } from "../intent/registry.js";
import type { PseudocodeFunction } from "./pseudocode.js";
import { licenceScreen, type Licence } from "../collectors/licence.js";
import type { DependencyState } from "../collectors/dependency-state.js";

type Finding = { ruleId: string; message: { text: string }; locations: Array<{ physicalLocation: { artifactLocation: { uri: string }; region: { startLine: number; endLine?: number } } }>; properties: Record<string, unknown> };
type SourceQuote = { file: string; line: number | null; text: string | null; reason?: string };
type ReportData = { excludedLines?: ExcludedLine[]; markerNotes?: MarkerNote[]; repoName: string; runDate: string; filesRead: string[]; intentFiles: string[]; verdictCounts: { PASS: number; FAIL: number; INDETERMINATE: number }; collectors: Array<{ name: string; status: string; errors?: string[] }>; parsedFiles: number; failedFiles: number; notParsedImports?: number; spaghettiCoverage?: Record<string, number>; dependencyState: DependencyState; licence?: Licence };
type Explanation = { one: string; concept: string; terms: string[]; why: string; next: string };
type DefinitionState = { used: Set<string> };

const esc = (value: unknown): string => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
const verdictClass = (value: string): string => value === "PASS" ? "pass" : value === "FAIL" ? "fail" : "indeterminate";

// Each term has one definition. The report adds it to Layer 2 at its first use only.
const TERM_DEFINITIONS: Record<string, string> = {
  graph: "A graph is a set of recorded items and links between them.",
  "call relation": "A call relation is a recorded link that shows one function calling another.",
  reference: "A reference is a recorded use of a named item.",
  function: "A function is a named block of code that runs when the program calls it.",
  method: "A method is a function that belongs to a class or object.",
  constructor: "A constructor is a method that creates an object when code uses new with its class.",
  closure: "A closure is a function value created inside other code.",
  "member access": "A member access names a property after a dot or inside a member call.",
  "exported function": "An exported function can be used by code in another file.",
  "unparsed file": "An unparsed file is a source file that this run did not read.",
  "entry point mark": "An entry point mark says that code can start from outside the links recorded in the graph.",
  variable: "A variable is a named place that holds a value.",
  "read relation": "A read relation is a recorded link that shows code using a variable's value.",
  "branch marker": "A branch marker is a word or sign that can send code down a different path.",
  threshold: "A threshold is the limit used to flag a measured value.",
  handler: "A handler is code that catches a failure and chooses what to do next.",
  JSON: "JSON is a text format used to store structured data.",
  "JSON.parse": "JSON.parse turns JSON text into values the program can use. It can fail when the text is invalid.",
  null: "Null means that a value is deliberately empty.",
  undefined: "Undefined means that no value is available at that point.",
  signature: "A signature lists the inputs that a function can receive.",
  parameter: "A parameter is a named input listed by a function.",
  "function record": "A function record is the data that the run stores for one function.",
  writer: "A writer is a function that changes the value of a variable.",
  "resolved write": "A resolved write is a recorded link from a function to a variable that it changes.",
  "call site": "A call site is the place in code that starts a function.",
  verdict: "A verdict is the result assigned by a check.",
  check: "A check is a named rule or test that compares evidence with a requirement.",
  PASS: "PASS means the named local check found no violation.",
  FAIL: "FAIL means the named local check found a violation.",
  POTENTIAL: "POTENTIAL means the evidence suggests a problem but does not prove one.",
  INDETERMINATE: "INDETERMINATE means the run did not have enough information to decide.",
  LIKELY: "LIKELY means the evidence supports this finding but does not prove it.",
  hotspot: "A hotspot is an item whose measured size or decision count is above a stated limit.",
  collector: "A collector is a local tool that gathers one kind of evidence for the run.",
  jscpd: "jscpd is a local tool that searches files for repeated code.",
  "duplicate code": "Duplicate code is the same or very similar code repeated in more than one place.",
  duplicate: "A duplicate is a block of code that appears in more than one place.",
  window: "A window is a group of six lines that the detector checks as one unit.",
  "branch count": "A branch count is the number of decision points measured in the function.",
  branch: "A branch is a point in code that can send work down a different path.",
  nesting: "Nesting is the number of control levels around a line of code.",
  "syntax tree": "A syntax tree is a map of code parts and their parent and child parts.",
  symbol: "A symbol is a named item in code, such as a function.",
  resource: "A resource is something the program opens and must later close, such as a file or connection.",
  "close action": "A close action releases an opened resource after the program uses it.",
  "error handling": "Error handling is code that responds when an operation fails.",
  operation: "An operation is a step that the program performs.",
  "dependency state": "A dependency state lists the packages that the subject declares and shows which package files are present.",
  "SPAGHETTI CODE": "SPAGHETTI CODE is the report class for a named code pattern that can make code harder to follow or change.",
  "strongly connected group": "A strongly connected group is a set of files or functions where each item can reach every other item by following the recorded links.",
  "resolved import": "A resolved import is a recorded link from one file to a file that the run parsed.",
  "import edge": "An import edge is a recorded link from one file to another file that it imports.",
  "resolved call": "A resolved call is a recorded link from one function to another function.",
  "module-level variable": "A module-level variable is a named value declared outside every function in one source file.",
  "cycle": "A cycle is a path of links that returns to its starting file or function.",
  "library code": "Library code is code supplied by a package that the subject uses.",
  decorator: "A decorator is a marker that can change or extend a function when it is defined.",
  "base class": "A base class is a class that gives behavior to a class that extends it.",
};

function explain(ruleId: string, message: string, props: Record<string, unknown>, intent?: IntentRecord): Explanation {
  if (intent) {
    const verdict = intent.verdict;
    if (verdict === "INDETERMINATE") return {
      one: `The run did not determine whether requirement ${intent.id} is met.`, concept: "The report has no named local way to decide this statement.", terms: ["check", "verdict", "INDETERMINATE"],
      why: "This run cannot show whether the requirement holds.", next: "Name a local test, graph query, or stored measure for this statement, then run it.",
    };
    if (String(verdict) === "POTENTIAL") return {
      one: `The run found a possible issue for requirement ${intent.id}, but it did not prove a violation.`, concept: "The evidence points to a risk and needs a direct check.", terms: ["check", "verdict", "POTENTIAL"],
      why: "The requirement may not hold, but this run cannot confirm that.", next: "Run the smallest direct check named by the evidence.",
    };
    if (verdict === "FAIL") return {
      one: `The run found that requirement ${intent.id} is not met.`, concept: "The evidence records the condition that failed.", terms: ["check", "verdict", "FAIL"],
      why: `The stated requirement is not satisfied by the evidence in this run.`, next: "Correct the condition named in the evidence, then run the check again.",
    };
    return {
      one: `The run found no issue for requirement ${intent.id}.`, concept: "The named check found no violation in the evidence it examined.", terms: ["check", "verdict", "PASS"],
      why: "This check gives no evidence of harm from this requirement.", next: "Keep the requirement and its named check aligned as the code changes.",
    };
  }

  if (ruleId === "QUAL-DUPLICATES" && props.verdict === "INDETERMINATE") return {
      one: "The run did not check for repeated code because the required local tool was unavailable.", concept: "The run has no result for this check.", terms: ["collector", "jscpd", "duplicate code", "INDETERMINATE"],
    why: "This run cannot show whether repeated code is present.", next: "Install or configure jscpd, then rerun this audit.",
  };
  if (ruleId === "SPG-CYCLE-IMPORT" && props.verdict === "INDETERMINATE") return {
    one: message, concept: "The import check uses resolved imports between parsed files. An unresolved import or an unparsed file can hide a cycle.", terms: ["INDETERMINATE", "resolved import", "unparsed file", "dependency state"],
    why: "The run cannot decide whether the files form a cycle while these links are missing.", next: "Resolve the listed imports or parse the remaining files, then run this check again.",
  };
  if (ruleId === "SPG-CYCLE-CALL" && props.verdict === "INDETERMINATE") return {
    one: message, concept: "The call check uses resolved calls between parsed functions. An unresolved call or an unparsed file can hide a cycle.", terms: ["INDETERMINATE", "resolved call", "function", "unparsed file", "dependency state"],
    why: "The run cannot decide whether the functions form a cycle while these links are missing.", next: "Resolve the listed calls or parse the remaining files, then run this check again.",
  };
  if (ruleId === "SPG-PARAMS" && props.verdict === "INDETERMINATE") return {
    one: message, concept: "A parameter is a named input that a function can receive when code calls it. The run could not count every function input.", terms: ["SPAGHETTI CODE", "parameter", "function", "INDETERMINATE"],
    why: "A function with many inputs can be harder to call and change safely.", next: "Parse the listed files or provide the missing parameter count, then run this check again.",
  };
  if (ruleId === "SPG-SHARED-STATE" && props.verdict === "INDETERMINATE") return {
    one: message, concept: "A module-level variable is a named value declared outside every function in one source file. A resolved write is a recorded change to that value.", terms: ["SPAGHETTI CODE", "module-level variable", "resolved write", "INDETERMINATE"],
    why: "A missing write link can hide another function that changes the value.", next: "Parse the listed files or resolve the listed writes, then run this check again.",
  };
  if (ruleId === "SPG-PARAMS") return {
    one: `${String(props.symbol ?? "This function")} has ${String(props.parameterCount)} parameters. The limit is more than ${String(props.limit ?? 5)}.`, concept: "A parameter is a named input that a function can receive when code calls it. The count comes from the function record.", terms: ["SPAGHETTI CODE", "parameter", "function", "function record", "threshold"],
    why: "Many inputs make a function harder to call and change safely.", next: "Group related inputs into one value, or split the function into smaller tasks.",
  };
  if (ruleId === "SPG-SHARED-STATE") return {
    one: `${String(props.symbol ?? "This module-level variable")} is written by ${String(props.writerCount)} functions. The limit is ${String(props.limit ?? 3)} functions. A write through a member is not counted.`, concept: "A module-level variable is a named value declared outside every function in one source file. A writer is a function with a resolved write relation to that value.", terms: ["SPAGHETTI CODE", "module-level variable", "writer", "resolved write", "threshold"],
    why: "Changes from many functions make it harder to know which value a later step will read.", next: "Keep the value inside one function, or make each writer update it through one named function.",
  };
  if (ruleId === "SPG-CYCLE-IMPORT") return {
    one: message, concept: "The finding shows one shortest cycle in a strongly connected group. A strongly connected group is a set of files where each file can reach every other file by following resolved imports. A cycle returns to its starting file.", terms: ["SPAGHETTI CODE", "strongly connected group", "resolved import", "cycle"],
    why: "A change to one file can affect the other files in the cycle, so the files are harder to change and check separately.", next: "Remove one import from the reported cycle, or move the shared item to a file outside the cycle.",
  };
  if (ruleId === "SPG-CYCLE-CALL") return {
    one: message, concept: "The finding shows a strongly connected group of functions in more than one file. A function is a named block of code that runs when the program calls it. A cycle returns to its starting function.", terms: ["SPAGHETTI CODE", "strongly connected group", "function", "resolved call", "cycle"],
    why: "A change to one function can affect the other functions in the cycle, so the flow is harder to follow and test.", next: "Remove one call from the reported cycle, or move the shared work to a function outside the cycle.",
  };
  if (ruleId === "SPG-VERBOSE-DUPLICATE") {
    if (props.verdict === "INDETERMINATE") return {
      one: message, concept: "A duplicate is a block of code that appears in more than one place. The run could not read every source file, so it could not measure every function.", terms: ["SPAGHETTI CODE", "duplicate", "function", "INDETERMINATE"],
      why: "A source file that the run could not read may hold a function above the limit.", next: "Read the remaining source files, then run this check again.",
    };
    return {
      one: message, concept: "The detector marks lines covered by matching six-line windows. D is the marked line count. B is the non-blank line count. The share is D divided by B.", terms: ["SPAGHETTI CODE", "duplicate", "function", "window", "threshold"],
      why: "A later change may need matching edits in each repeated place to keep the code aligned.", next: "Review the listed places. Share one implementation if they must stay in sync.",
    };
  }
  if (["SPG-VERBOSE-LENGTH", "SPG-VERBOSE-BRANCHES", "SPG-VERBOSE-NESTING"].includes(ruleId)) {
    if (props.verdict === "INDETERMINATE") return {
      one: message, concept: "The run could not measure every function because some source files or metrics were not available.", terms: ["SPAGHETTI CODE", "function", "INDETERMINATE"],
      why: "An unmeasured function may be above the stated limit.", next: "Parse the listed files or provide the missing metric, then run this check again.",
    };
    const symbol = String(props.symbol ?? "This function");
    const measure = String(props.measure ?? "measure");
    const limit = String(props.limit ?? "the stated limit");
    if (ruleId === "SPG-VERBOSE-LENGTH") return {
      one: `${symbol} has ${String(props.lines)} lines. The limit is ${limit} lines.`,
      concept: "Function length is the number of source lines in the symbol line range.", terms: ["SPAGHETTI CODE", "function", "symbol", "threshold"],
      why: "A long function holds many steps. A reader must keep all of them in mind.", next: "Split the function at one complete task, then check the new functions.",
    };
    if (ruleId === "SPG-VERBOSE-BRANCHES") return {
      one: `${symbol} has ${String(props.branches)} branches. The limit is ${limit} branches.`,
      concept: "A branch is a point in code that can send work down a different path. The syntax tree counts the listed decision nodes.", terms: ["SPAGHETTI CODE", "branch", "branch count", "syntax tree", "threshold"],
      why: "Each branch is one more path a reader must follow.", next: "Move one complete decision block to a small function, then check the branch count again.",
    };
    return {
      one: `${symbol} has ${String(props.maxNesting)} levels of nesting. The limit is ${limit} levels.`,
      concept: "Nesting is the number of control levels around a line of code. The syntax tree records the greatest level in the function.", terms: ["SPAGHETTI CODE", "nesting", "syntax tree", "threshold"],
      why: "Each level adds one more condition a reader must hold while reading the inner line.", next: "Move the inner block to a small function or return early, then check the nesting again.",
    };
  }
  if (ruleId === "QUAL-DUPLICATES") return {
    one: "The run found repeated code in two locations.", concept: "The two quoted locations contain the reported repeated code.", terms: ["duplicate code", "jscpd"],
    why: "A later change may need matching edits in both places to keep their behavior aligned.", next: "Review both locations. Share one implementation if both copies must stay in sync.",
  };
  if (ruleId === "QUAL-DEAD-CODE" && props.verdict === "INDETERMINATE" && props.sharedName === true) return {
    one: message, concept: "Two or more definitions share this name. The graph cannot identify which definition a call runs.",
    terms: ["INDETERMINATE", "function", "call relation", "graph"],
    why: "A call may run this definition, so a dead code claim may be wrong.",
    next: "Check the definitions and their calls, then run this check again.",
  };
  if (ruleId === "QUAL-DEAD-CODE" && props.verdict === "INDETERMINATE" && typeof props.shape === "string") {
    const shape = props.shape;
    const k = typeof props.K === "number" ? ` K is ${props.K}.` : "";
    const n = typeof props.N === "number" ? ` N is ${props.N}.` : "";
    if (shape === "exported function") return {
      one: message, concept: `An exported function can be used from another file. The run did not read every file.${n}`,
      terms: ["INDETERMINATE", "exported function", "unparsed file", "function"],
      why: "A caller may exist in a file that the run did not read.", next: "Parse the remaining files, then run this check again.",
    };
    if (shape === "method") return typeof props.K === "number" && props.K > 0 ? {
      one: message, concept: `A method belongs to a class or object. The graph cannot match the named member access to this method.${k}${n}`,
      terms: ["INDETERMINATE", "method", "graph", "member access", "reference", "unparsed file"],
      why: "This method may still run through an object whose type the run does not know.", next: "Read each named member access and record its receiver type, then run this check again.",
    } : {
      one: message, concept: `A method belongs to a class or object. The run did not read every file.${n}`,
      terms: ["INDETERMINATE", "method", "unparsed file", "reference"],
      why: "A caller may exist in a file that the run did not read.", next: "Parse the remaining files, then run this check again.",
    };
    if (shape === "constructor") return {
      one: message, concept: `A constructor creates an object when code uses new with its class. The graph has no recorded construction at this point.${n}`,
      terms: ["INDETERMINATE", "constructor", "graph", "unparsed file"],
      why: "Code may create this class where the run cannot see it.", next: "Read the class uses in the remaining files, then run this check again.",
    };
    if (shape === "closure-returned") return {
      one: message, concept: `A closure is a function value created inside other code. This function leaves its host as a return value. The run does not follow what callers do with that value.${n}`,
      terms: ["INDETERMINATE", "closure", "function", "reference", "unparsed file"],
      why: "A caller may save or run the returned function, so a dead code claim may be wrong.", next: "Read each caller of the named host and check how it uses the returned function.",
    };
    if (shape === "closure-argument") return {
      one: message, concept: `A closure is a function value created inside other code. This function is an input to a call, but the graph has no recorded callback use.${n}`,
      terms: ["INDETERMINATE", "closure", "function", "call relation", "unparsed file"],
      why: "The called code may run this function.", next: "Read the call and record how it uses this function.",
    };
    if (shape === "closure-invoked") return {
      one: message, concept: `A closure is a function value created inside other code. The source calls this function, but the graph has no recorded call.${n}`,
      terms: ["INDETERMINATE", "closure", "function", "call relation", "unparsed file"],
      why: "This function may run even though the graph has no call link.", next: "Read the call form and record its target.",
    };
    if (shape === "closure-stored") return {
      one: message, concept: `A closure is a function value created inside other code. This function is stored for later use.${k}${n}`,
      terms: ["INDETERMINATE", "closure", "function", "reference", "member access", "unparsed file"],
      why: "Code may read the stored function by its property name, but the run cannot match that read to this value.", next: "Read the named property uses and record which function value they read.",
    };
    return {
      one: message, concept: `A closure is a function value created inside other code. This closure uses a form that the run does not read.${n}`,
      terms: ["INDETERMINATE", "closure", "function", "unparsed file"],
      why: "The function may still run through a use that the graph does not record.", next: "Read the named source form and record its use, then run this check again.",
    };
  }
  if (ruleId === "QUAL-DEAD-CODE" && props.verdict === "INDETERMINATE") return {
    ...(typeof props.unresolvedLibraryReason === "string" ? {
      one: `The run cannot decide whether ${symbolName(message)} is used by library code because of ${props.unresolvedLibraryReason}.`, concept: "The check did not read the library code that can call this function.", terms: ["INDETERMINATE", "dependency state", "library code", String(props.unresolvedLibraryReason).startsWith("decorator") ? "decorator" : "base class"],
      why: "The function may run through the named library connection, so a dead code claim may be wrong.", next: "Read the named class or decorator behavior in the library, then check this function again.",
    } : {
    one: `The run found no recorded use for ${symbolName(message)}, but some files were not read.`, concept: "The run cannot see a use that may be in an unparsed file.", terms: ["INDETERMINATE", "reference", "function", "exported function", "unparsed file"],
    why: "The run cannot decide whether the exported function has a caller.", next: "Parse the remaining files, then run this check again.",
    }),
  };
  if (ruleId === "QUAL-DEAD-CODE") return {
    one: `The run found no recorded calls or references for ${symbolName(message)}.`, concept: "A reference is a recorded use of this function. The run searched the parsed files and read no entry point marks.", terms: ["LIKELY", "graph", "function", "call relation", "reference", "entry point mark"],
    why: "If this code is meant to run, the recorded links do not show how it starts.", next: "Check whether code outside the parsed files uses it. If no code uses it, remove it.",
  };
  if (ruleId === "QUAL-UNUSED-VARIABLE") return {
    one: `The run found no use of the value named ${symbolName(message)}.`, concept: "No recorded use points to this named value.", terms: ["graph", "variable", "read relation"],
    why: "The unused value can make this code harder to read and maintain.", next: "Check for uses that the graph could not resolve. If none exist, remove the variable.",
  };
  if (ruleId === "QUAL-HOTSPOT") return {
    one: `The run measured ${String(props.lines)} lines and ${String(props.branches)} places that can send code down a different path.`, concept: "At least one measured value is above its stated limit.", terms: ["hotspot", "branch marker", "threshold", "function"],
    why: "Many lines or decision points make this function harder to review and change safely.", next: "Review the function and extract one cohesive block if that makes its decisions easier to follow.",
  };
  if (ruleId === "BUG-THROW-WITHOUT-HANDLER") return {
    one: "The run found a step that can fail, with no recovery step visible.", concept: "The evidence marks a step that can fail and shows no recovery step in its function.", terms: operationName(message) === "JSON.parse" ? ["POTENTIAL", "JSON", "JSON.parse", "handler", "operation", "error handling", "function"] : ["POTENTIAL", "handler", "operation", "error handling", "function"],
    why: operationHarm(message), next: operationNextStep(message),
  };
  if (ruleId === "BUG-NULL-USE") return {
    one: "The run found a value that may be empty before code uses it.", concept: "The source allows an empty value before the later use.", terms: ["POTENTIAL", "null", "undefined", "variable", "check"],
    why: "If the value is empty at that point, the next step can fail before this function finishes.", next: "Add a test that confirms the value is present before use, or verify that every path assigns it first.",
  };
  if (ruleId === "BUG-CALL-SIGNATURE-MISMATCH" && props.verdict === "INDETERMINATE") return {
    one: `The run did not check ${String(props.libraryCallCount)} calls to library code.`, concept: "The call target is outside the subject code, so its inputs cannot be read in this run.", terms: ["INDETERMINATE", "call site", "library code", "dependency state"],
    why: "The run cannot show whether these calls give the inputs their targets require.", next: "Make the library available to an explicit later analysis, or check these calls against its documented signatures.",
  };
  if (ruleId === "BUG-CALL-SIGNATURE-MISMATCH") return {
    one: `The run found a use that supplies ${argCount(message)} inputs, while the target lists ${paramCount(message)}.`, concept: "The input counts differ between this use and the target.", terms: ["POTENTIAL", "function", "call site", "signature", "parameter"],
    why: "If the target needs a missing input, it can use an unintended default or receive no value for that input.", next: "Check the target's intended inputs. Add the missing input or update the target if the call is correct.",
  };
  if (ruleId === "BUG-RESOURCE-NOT-CLOSED") return {
    one: "The run found an opened item with no matching release visible.", concept: "The item may remain open when this function ends.", terms: ["POTENTIAL", "resource", "function", "close action", "operation", "error handling"],
    why: "If the resource stays open, it can keep a file handle or connection in use longer than needed.", next: "Check each exit path and add the matching close action where it is missing.",
  };
  return {
    one: message.replace(/\s+/g, " "), concept: "The source has this form, but the report has no more specific explanation for it.", terms: [],
    why: "The cost depends on what this pattern does in the surrounding code.", next: "Read the quoted lines and check the pattern against the intended behavior.",
  };
}

function symbolName(message: string): string { return message.match(/candidate: ([^ ]+)/)?.[1] ?? message.match(/INDETERMINATE: ([^ ]+)/)?.[1] ?? message.match(/Variable ([^ ]+)/)?.[1] ?? "this item"; }
function operationName(message: string): string { return message.match(/POTENTIAL: (.+?) can throw/)?.[1] ?? "This operation"; }
function operationHarm(message: string): string {
  const operation = operationName(message);
  if (operation === "JSON.parse") return "If the input text is invalid, this step fails and the function has no local recovery step.";
  return `If ${operation} fails, the evidence shows no local recovery step for this function.`;
}
function operationNextStep(message: string): string {
  return operationName(message) === "JSON.parse"
    ? "Add a small handler for this step, or check the input before parsing it."
    : "Add a small handler for this step, or check its documented failure condition before it runs.";
}
function argCount(message: string): string { return message.match(/gives (\d+) arguments/)?.[1] ?? "the stated number of"; }
function paramCount(message: string): string { return message.match(/signature has (\d+)/)?.[1] ?? "the stated number of"; }

function layerTwoText(explanation: Explanation, state: DefinitionState): string {
  const definitions = explanation.terms.map((term) => {
    if (state.used.has(term)) return `The meaning of “${term}” is given above.`;
    state.used.add(term);
    return TERM_DEFINITIONS[term] ?? `${term} is the named concept in this finding.`;
  });
  return [...definitions, explanation.concept].filter(Boolean).join(" ");
}

export function handcheckExplanation(ruleId: string, message: string, properties: Record<string, unknown>, usedTerms: string[] = []): string[] {
  const state: DefinitionState = { used: new Set(usedTerms) };
  const intent = properties.class === "INTENT GAP" ? {
    id: String(properties.intentId ?? "unknown"), sourceFile: "", sourceLine: 0, text: message,
    class: "UNCHECKABLE", verdict: String(properties.verdict ?? "INDETERMINATE"), evidence: String(properties.evidence ?? ""),
  } as IntentRecord : undefined;
  const explanation = explain(ruleId, message, properties, intent);
  const two = layerTwoText(explanation, state);
  usedTerms.splice(0, usedTerms.length, ...state.used);
  return [explanation.one, two, explanation.why, explanation.next];
}

function renderExplanation(explanation: Explanation, state: DefinitionState): string {
  const layerTwo = layerTwoText(explanation, state);
  return `<div class="explanation"><p><strong>Layer 1 — What was found:</strong> ${esc(explanation.one)}</p><p><strong>Layer 2 — What it means:</strong> ${esc(layerTwo)}</p><p><strong>Layer 3 — Why it matters:</strong> ${esc(explanation.why)}</p><p><strong>Layer 4 — Smallest next step:</strong> ${esc(explanation.next)}</p></div>`;
}

export async function writeReport(output: string, data: ReportData, intents: IntentRecord[], findings: Finding[], pseudocode: PseudocodeFunction[]): Promise<void> {
  const definitions: DefinitionState = { used: new Set() };
  const quality = findings.filter((finding) => finding.properties.class === "QUALITY");
  const bugs = findings.filter((finding) => finding.properties.class === "POTENTIAL BUG");
  const spaghetti = findings.filter((finding) => finding.properties.class === "SPAGHETTI CODE");
  const gapRows = intents.length ? intents.map((item) => {
    const result = findings.find((finding) => finding.properties.intentId === item.id);
    const quotes = Array.isArray(result?.properties.sourceLine) ? result.properties.sourceLine as SourceQuote[] : [];
    const source = quotes.map((quote) => quote.text !== null
      ? `<p><span class="anchor">${esc(quote.file)}:${quote.line}</span> <q>${esc(quote.text)}</q></p>`
      : `<p><span class="anchor">${esc(quote.file)}${quote.line === null ? "" : `:${quote.line}`}</span> Source line unavailable: ${esc(quote.reason ?? "No reason was recorded.")}</p>`).join("");
    const layers = renderExplanation(explain("", "", {}, item), definitions);
    return `<tr><td>${esc(item.id)}</td><td>${esc(item.text)}</td><td>${esc(item.class)}</td><td class="${verdictClass(item.verdict)}">${esc(item.verdict)}</td><td><strong>Evidence:</strong> ${esc(item.evidence)}<br><strong>Source line:</strong>${source}${layers}</td></tr>`;
  }).join("") : "<tr><td colspan=\"5\">No intent file was given.</td></tr>";
  const findingRows = (items: Finding[]): string => items.map((item) => {
    const findingId = String(item.properties.findingId ?? "UNRESOLVED-FINDING-ID");
    const findingClass = String(item.properties.class ?? "UNRESOLVED");
    const anchors = item.locations.map((loc) => `${loc.physicalLocation.artifactLocation.uri}:${loc.physicalLocation.region.startLine}`).join(", ");
    const evidence = item.properties.evidence ?? item.message.text;
    const quotes = Array.isArray(item.properties.sourceLine) ? item.properties.sourceLine as SourceQuote[] : [];
    const source = quotes.map((quote) => quote.text !== null
      ? `<li><span class="anchor">${esc(quote.file)}:${quote.line}</span> <q>${esc(quote.text)}</q></li>`
      : `<li><span class="anchor">${esc(quote.file)}${quote.line === null ? "" : `:${quote.line}`}</span> Source line unavailable: ${esc(quote.reason ?? "No reason was recorded.")}</li>`).join("");
    const explanation = explain(item.ruleId, item.message.text, item.properties);
    const layers = renderExplanation(explanation, definitions);
    const nestedLayers = layers.match(/<p><strong>Layer [1-4][\s\S]*?<\/p>/g) ?? [];
    const layered = nestedLayers.map((layer) => `<li>${layer}</li>`).join("");
    const effect = item.properties.effect && typeof item.properties.effect === "object" ? `<span><strong>Effect:</strong> ${esc(JSON.stringify(item.properties.effect))}</span>` : "";
    const suggestion = typeof item.properties.suggestion === "string" && item.properties.suggestion.trim()
      ? `<li class="suggestion-line"><strong>Suggestion:</strong> ${esc(item.properties.suggestion)} ${effect}</li>`
      : `<li class="suggestion-line"><strong>Suggestion:</strong> See Layer 4, the smallest next step.</li>`;
    const anchorItems = item.locations.map((loc) => `<li>${esc(loc.physicalLocation.artifactLocation.uri)}:${loc.physicalLocation.region.startLine}</li>`).join("");
    return `<li><strong>${esc(findingId)} — ${esc(item.message.text)}</strong><ul><li><strong>Class:</strong> ${esc(findingClass)}</li><li><strong>Anchors:</strong><ul>${anchorItems || "<li>No source anchor was recorded.</li>"}</ul></li><li><strong>Evidence:</strong> ${esc(evidence)}</li><li><strong>Quoted source text:</strong><ul>${source || "<li>No quotable source line was recorded.</li>"}</ul></li><li><strong>Layered explanation:</strong><ul>${layered}</ul></li>${suggestion}</ul></li>`;
  }).join("");
  const pseudocodeSections = pseudocode.map((fn) => `<article><h3>${esc(fn.name)}</h3><p>${esc(fn.file)}:${fn.startLine}-${fn.endLine}</p><ol>${fn.lines.map((line) => `<!-- anchor: ${esc(line.anchor)} --><li>${esc(line.text)} <span class="anchor">${esc(line.file)}:${line.line}</span></li>`).join("")}</ol></article>`).join("");
  const suggestions = spaghetti.filter((item) => typeof item.properties.suggestionId === "string").map((item) => {
    const effect = item.properties.effect as { kind?: string; before?: number; after?: number } | undefined;
    const reduction = effect?.kind === "count" ? Math.max(0, Number(effect.before) - Number(effect.after)) : 0;
    const file = item.locations[0]?.physicalLocation.artifactLocation.uri ?? "UNRESOLVED";
    return { file, id: String(item.properties.findingId ?? "UNRESOLVED-FINDING-ID"), suggestionId: String(item.properties.suggestionId), text: String(item.properties.suggestion), reduction };
  }).sort((a, b) => a.file.localeCompare(b.file) || b.reduction - a.reduction || a.id.localeCompare(b.id));
  const suggestionsByFile = [...new Set(suggestions.map((item) => item.file))].map((file) => `<li><strong>${esc(file)}</strong><ul>${suggestions.filter((item) => item.file === file).map((item) => `<li>${esc(item.id)} (${esc(item.suggestionId)}): ${esc(item.text)}</li>`).join("")}</ul></li>`).join("");
  const excluded = data.excludedLines ?? [];
  const decided = intents.filter(item => item.verdict !== "INDETERMINATE").length;
  const passed = intents.filter(item => item.verdict === "PASS").length;
  const alignment = decided ? `${Math.round(100 * passed / decided)}%` : "No number";
  const exclusionRows = excluded.map(item => `<li>${esc(item.file)}:${item.line} — ${esc(item.reason)}</li>`).join("");
  const markerRows = (data.markerNotes ?? []).map(item => `<li>${esc(item.file)}:${item.line} — ${item.kind === "ignored" ? "The marker was ignored for this requirement bullet." : "The block has no closing marker. No lines were excluded from it."} Reason: ${esc(item.reason)}</li>`).join("");
  const collectorRows = data.collectors.map((item) => `<li>${esc(item.name)}: ${esc(item.status)}${item.errors?.length ? ` — ${esc(item.errors.join(" "))}` : ""}</li>`).join("");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Slop Resurrector report</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:1100px;margin:2rem auto;padding:0 1rem;color:#20242a}h1,h2{line-height:1.2}table{border-collapse:collapse;width:100%;margin:1rem 0}th,td{border:1px solid #c8cdd3;padding:.5rem;text-align:left;vertical-align:top}.summary{background:#f2f5f8;padding:1rem;border-radius:.5rem}.counts{display:flex;gap:1rem;flex-wrap:wrap}.pass{color:#176b36}.fail{color:#a20d1a}.indeterminate{color:#795900}.anchor{color:#43546a;font-family:ui-monospace,monospace;font-size:.9em}li{margin:.6rem 0}.explanation{border-left:3px solid #c8cdd3;padding-left:.75rem;margin-top:.75rem}pre{white-space:pre-wrap}</style></head><body>
<header class="summary"><h1>${esc(data.repoName)} audit</h1><p>Run date: ${esc(data.runDate)}</p><p>Files read: ${data.filesRead.length}. Intent files: ${esc(data.intentFiles.join(", ") || "None.")}</p>
<p>${alignment}, on ${decided} of ${intents.length} statements decided${excluded.length ? ` (${excluded.length} lines excluded)` : ""}.</p>
<div class="counts"><span>PASS: ${data.verdictCounts.PASS}</span><span>FAIL: ${data.verdictCounts.FAIL}</span><span>INDETERMINATE: ${data.verdictCounts.INDETERMINATE}</span></div>
<h2>Coverage</h2><p>Files in scope: ${data.filesRead.length}. Files parsed: ${data.parsedFiles}. Files failed: ${data.failedFiles}. Relative imports to unparsed files: ${data.notParsedImports ?? 0}.</p><p>Spaghetti coverage: ${data.spaghettiCoverage ? `files in scope ${esc(data.spaghettiCoverage.filesInScope)}, parsed ${esc(data.spaghettiCoverage.filesParsed)}, failed ${esc(data.spaghettiCoverage.filesFailed)}; import edges resolved ${esc(data.spaghettiCoverage.importEdgesResolved)}, unresolved ${esc(data.spaghettiCoverage.importEdgesUnresolved)}; call relations resolved ${esc(data.spaghettiCoverage.callRelationsResolved)}, unresolved ${esc(data.spaghettiCoverage.callRelationsUnresolved)}; functions measured for parameter counts ${esc(data.spaghettiCoverage.parameterFunctionsMeasured)}, functions measured for duplicates ${esc(data.spaghettiCoverage.duplicateFunctionsMeasured)}, files scanned for duplicates ${esc(data.spaghettiCoverage.duplicateFilesMeasured)}.` : "not available."}</p><p>Dependency state: JavaScript ${data.dependencyState.javascript.installedCount ?? "unknown"} of ${data.dependencyState.javascript.declaredCount ?? "unknown"} installed; package ${esc(data.dependencyState.javascript.packageFile ?? "none")}; lock ${esc(data.dependencyState.javascript.lockFile ?? "none")}; ${esc(data.dependencyState.javascript.state)}. Python ${data.dependencyState.python.installedCount ?? "unknown"} of ${data.dependencyState.python.declaredCount ?? "unknown"} installed; package ${esc(data.dependencyState.python.packageFile ?? "none")}; lock ${esc(data.dependencyState.python.lockFile ?? "none")}; ${esc(data.dependencyState.python.state)}.</p>${data.licence ? '<section id="licence-answer">' + licenceScreen(data.licence).map(line => "<p>" + esc(line) + "</p>").join("") + "</section>" : ""}<p>INDETERMINATE counts as uncovered. It does not count as passed.</p><ul>${collectorRows}</ul></header>
<main>${exclusionRows || markerRows ? `<section><h2>Intent markers</h2><ul>${exclusionRows}${markerRows}</ul></section>` : ""}<section id="gap-table"><h2>Gap table</h2><table><thead><tr><th>ID</th><th>Intent statement</th><th>Class</th><th>Verdict</th><th>Evidence and explanation</th></tr></thead><tbody>${gapRows}</tbody></table></section>
<section id="quality-findings"><h2>Quality findings</h2><ul>${findingRows(quality) || "<li>No quality findings.</li>"}</ul></section>
<section id="potential-bug-findings"><h2>Potential bug findings</h2><ul>${findingRows(bugs) || "<li>No potential bug findings.</li>"}</ul></section>
<section id="spaghetti-code-findings"><h2>Spaghetti code findings</h2><p>Rules: SPG-CYCLE-IMPORT, SPG-CYCLE-CALL, SPG-VERBOSE-LENGTH, SPG-VERBOSE-BRANCHES, SPG-VERBOSE-NESTING, SPG-VERBOSE-DUPLICATE, SPG-PARAMS, and SPG-SHARED-STATE.</p><p>Findings by rule: ${["SPG-VERBOSE-LENGTH", "SPG-VERBOSE-BRANCHES", "SPG-VERBOSE-NESTING", "SPG-VERBOSE-DUPLICATE", "SPG-PARAMS", "SPG-SHARED-STATE"].map((rule) => `${rule}: ${spaghetti.filter((item) => item.ruleId === rule).length}`).join("; ")}.</p>${data.spaghettiCoverage ? `<p>Files in scope: ${esc(data.spaghettiCoverage.filesInScope)}. Files parsed: ${esc(data.spaghettiCoverage.filesParsed)}. Files failed: ${esc(data.spaghettiCoverage.filesFailed)}. Import edges resolved: ${esc(data.spaghettiCoverage.importEdgesResolved)}. Import edges unresolved: ${esc(data.spaghettiCoverage.importEdgesUnresolved)}. Call relations resolved: ${esc(data.spaghettiCoverage.callRelationsResolved)}. Call relations unresolved: ${esc(data.spaghettiCoverage.callRelationsUnresolved)}. Files measured for duplicates: ${esc(data.spaghettiCoverage.duplicateFilesMeasured)}. Functions measured for duplicates: ${esc(data.spaghettiCoverage.duplicateFunctionsMeasured)}. Functions measured for parameter counts: ${esc(data.spaghettiCoverage.parameterFunctionsMeasured)}. Functions without parameter counts: ${esc(data.spaghettiCoverage.parameterFunctionsWithoutCount)}. Module-level variables measured: ${esc(data.spaghettiCoverage.sharedStateVariablesMeasured)}. Unresolved write relations: ${esc(data.spaghettiCoverage.writeRelationsUnresolved)}.</p>` : ""}<ul>${findingRows(spaghetti) || "<li>No spaghetti code findings.</li>"}</ul></section>
<section id="pseudocode"><h2>Pseudocode</h2>${pseudocodeSections || "<p>No functions were extracted.</p>"}</section></main></body></html>`;
  const rollup = `<h3>Suggestions by file</h3><p>Count reductions are listed per suggestion. They are not added together.</p><ul>${suggestionsByFile || "<li>No suggestions.</li>"}</ul>`;
  await writeFile(join(output, "report.html"), html.replace("<section id=\"spaghetti-code-findings\"><h2>Spaghetti code findings</h2>", `<section id="spaghetti-code-findings"><h2>Spaghetti code findings</h2>${rollup}`));
}
