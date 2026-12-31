import type { Answer, Part, Licence } from "./licence.js";

export const purposes = {
  open: ["Use it in my own open source app.", "The tool assumes that you change the code, give it, sell it or host it. You share your source code."],
  closed: ["Use it in my own app. I keep my code private.", "The tool assumes that you change the code, give it, sell it or host it. You keep your source code private."],
  product: ["Give away or sell a product that contains it.", "The tool assumes that you change the code, then give it or sell it."],
  host: ["Run it as an online service for other people.", "The tool assumes that you change the code and run it for other people. You give no copy to them."],
  company: ["Use it only inside my company.", "The tool assumes that only your company runs the code. No copy leaves the company."],
  study: ["Study it. I will not share or ship it.", "The tool assumes that you read and try the code. You do not share it, sell it or host it."],
  adopt: ["Check a repo that I may use or help with.", "The tool does not know your plan. It assumes that you change the code, give it, sell it or host it."]
} as const;
export type Purpose = keyof typeof purposes;
export const defaultPurpose: Purpose = "open";
export type PurposeRule = {
  id: string; aliases: string[]; forbids: "" | "commercial" | "hosting-service";
  conditions: Array<{text:string; on:"any" | Array<"give" | "sell" | "host">; source:"none" | "part" | "program"}>;
};
const acts: Record<Purpose, string[]> = {
  open:["change","give","sell","host"], closed:["change","give","sell","host"],
  product:["change","give","sell"], host:["change","host"], company:["change","run inside"],
  study:["read","change"], adopt:["change","give","sell","host"]
};
const rank: Record<Answer,number> = {Allowed:0,"Allowed with conditions":1,Unclear:2,"Not allowed":3};
type Result = {answer:Answer; conditions:string[]; conflict:boolean; chosen?:string};
export function purposeAnswer(expression:string, purpose:Purpose, rules:PurposeRule[], notice:boolean):Result {
  const ids = new Map<string,PurposeRule>();
  for (const r of rules) for (const id of [r.id,...r.aliases]) ids.set(id.toLowerCase(),r);
  const tokens = expression.match(/\(|\)|[^\s()]+/g) ?? [];
  let pos = 0;
  const unclear = ():Result => ({answer:"Unclear",conditions:[],conflict:false});
  function atom():Result {
    const token = tokens[pos++];
    if (token === "(") { const a = or(); if (tokens[pos++] !== ")") throw Error(); return a; }
    if (token === "UNLICENSED") return {answer:"Not allowed",conditions:[],conflict:false};
    const r = token && ids.get(token.toLowerCase());
    if (!r) return unclear();
    if (r.forbids) {
      const banned = r.forbids === "commercial" ? purpose !== "study" : acts[purpose].includes("host");
      return {answer:banned ? "Not allowed" : "Unclear",conditions:[],conflict:false,chosen:token};
    }
    const cs = r.conditions.filter(c => c.on === "any" || c.on.some(a => acts[purpose].includes(a)));
    const conditions = cs.map(c => c.text);
    if (purpose === "closed" && cs.some(c => c.source === "program"))
      return {answer:"Not allowed",conditions,conflict:true,chosen:token};
    return {answer:conditions.length ? "Allowed with conditions" : "Allowed",conditions,conflict:false,chosen:token};
  }
  function and():Result {
    let a = atom();
    while (tokens[pos] === "AND") {
      pos++; const b = atom();
      a = {answer:rank[a.answer] >= rank[b.answer] ? a.answer : b.answer,
        conditions:[...a.conditions,...b.conditions],conflict:a.conflict || b.conflict};
    }
    return a;
  }
  function or():Result {
    let a = and();
    while (tokens[pos] === "OR") { pos++; const b = and(); if (rank[b.answer] < rank[a.answer]) a = b; }
    return a;
  }
  try {
    const r = or();
    if (pos !== tokens.length) return unclear();
    if (notice) {
      if (!r.conditions.includes("Keep the NOTICE file.")) r.conditions.push("Keep the NOTICE file.");
      if (r.answer === "Allowed") r.answer = "Allowed with conditions";
    }
    return r;
  } catch { return unclear(); }
}
export function applyPurposePart(part:Part, purpose:Purpose, rules:PurposeRule[]):Part {
  if (!part.licenceId || (part.reason && part.reason !== "not installed")) return {...part};
  const r = purposeAnswer(part.licenceId,purpose,rules,part.conditions.includes("Keep the NOTICE file."));
  if (part.reason === "not installed" && rank[r.answer] < rank.Unclear) r.answer = "Unclear";
  const concern = part.reason === "not installed" ? "not-read" : r.answer === "Not allowed" ? "forbidden" : r.answer === "Unclear" ? "unknown-name" : null;
  const {conflict:oldConflict,...rest}=part;
  void oldConflict;
  return {...rest,answer:r.answer,conditions:r.conditions,chosen:part.chosen ? r.chosen ?? null : null,...(r.conflict ? {conflict:true} : {}),concern};
}
export function applyPurpose(data:Licence, purpose:Purpose, rules:PurposeRule[]):Licence {
  const parts = data.parts.map(p => applyPurposePart(p,purpose,rules));
  const judged = parts.filter(p => !p.dev && !(p.kind === "root" && data.ownCode === "yes"));
  let worst:Part | undefined;
  for (const p of judged) if (!worst || rank[p.answer] > rank[worst.answer]) worst = p;
  let answer:Answer = worst?.answer ?? "Unclear";
  let decidedBy = worst ? {name:worst.name,file:worst.file,line:worst.line} : null;
  const unread = data.notRead.find(n => !parts.some(p => p.path === n.path && p.dev));
  if (unread && rank[answer] < rank.Unclear) {
    answer = "Unclear"; decidedBy = {name:unread.name,file:null,line:null};
  }
  return {...data,purpose,parts,answer,decidedBy,score:undefined};
}
