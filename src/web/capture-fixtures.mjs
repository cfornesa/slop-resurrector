import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { resolve, join, basename } from "node:path";
const base=resolve("../slop-resurrector-line3-stage3-inputs/licence"), temp=resolve("runs/parity-input/capture-temp");
fs.mkdirSync(base,{recursive:true});fs.mkdirSync(temp,{recursive:true});
const mk=fs.mkdtempSync, rm=fs.rmSync;
const roots=new Set();let count=0;
fs.mkdtempSync=(prefix,options)=>{
  const result=mk(join(temp,basename(prefix)),options);
  if(basename(prefix)==="slop-lic-") roots.add(result);
  return result;
};
fs.rmSync=(path,options)=>{
  if(roots.delete(String(path))) fs.cpSync(path,join(base,"case-"+String(++count).padStart(3,"0")),{recursive:true,dereference:false});
  return rm(path,options);
};
syncBuiltinESMExports();
