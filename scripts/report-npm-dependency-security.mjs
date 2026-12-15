/**
 * Read-only npm registry audit. Never prints environment variables or tokens.
 * Report mode inventories findings. --runtime-gate also fails closed on
 * unavailable evidence or high/critical findings in the production tree.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const manifest=JSON.parse(readFileSync("package.json","utf8"));
function audit(args,label) {
  let stdout="";
  try {
    stdout=execFileSync("npm",["audit","--package-lock-only","--json",...args],{
      encoding:"utf8",maxBuffer:16_000_000,timeout:120000,
      env:{...process.env, npm_config_update_notifier:"false"},
    });
  } catch (error) {
    stdout=String(error.stdout||"");
    if (!stdout.trim()) throw Error(label+": npm audit produced no JSON: "+String(error.message).slice(0,200));
  }
  let report;
  try{report=JSON.parse(stdout);}catch{throw Error(label+": npm audit returned invalid JSON");}
  if(report.error || !report.metadata?.vulnerabilities || !report.vulnerabilities)
    throw Error(label+": registry/advisory metadata unavailable");
  for (const severity of ["high", "critical"]) {
    const count = report.metadata.vulnerabilities[severity];
    if (!Number.isSafeInteger(count) || count < 0) throw Error(label+": missing or invalid "+severity+" count");
  }
  const vulnerable=Object.entries(report.vulnerabilities).map(([name,v])=>({
    name,severity:v.severity,isDirect:v.isDirect,range:v.range,
    installedPaths:v.nodes?.length??0,fixAvailable:v.fixAvailable,
    via:(v.via??[]).filter(x=>typeof x==="object").map(x=>({
      title:String(x.title??"").slice(0,120),
      url:String(x.url??"").slice(0,180),
      range:x.range,
    })).slice(0,7),
  }));
  const priority={critical:0,high:1,moderate:2,low:3,info:4};
  vulnerable.sort((a,b)=>(priority[a.severity]??10)-(priority[b.severity]??10)||a.name.localeCompare(b.name));
  console.log("SECURITY_AUDIT "+label+" "+JSON.stringify({
    counts:report.metadata.vulnerabilities,
    directRuntime: Object.keys(manifest.dependencies??{}),
    findings:vulnerable,
  }));
  return {counts:report.metadata.vulnerabilities,vulnerable};
}
if (process.argv.includes("--runtime-gate")) {
  const {counts, vulnerable}=audit(["--omit=dev"],"PRODUCTION");
  if (counts.high || counts.critical || vulnerable.some(({severity}) => severity === "high" || severity === "critical")) {
    console.error("Blocking validation: resolve high or critical production dependency findings.");
    process.exitCode=1;
  }
} else {
  const all=audit([],"FULL");
  const prod=audit(["--omit=dev"],"PRODUCTION");
  console.log("SECURITY_AUDIT_SUMMARY "+JSON.stringify({
    all:all.counts,production:prod.counts,
    productionVulnerablePackages:prod.vulnerable.map(x=>x.name),
    fullVulnerablePackages:all.vulnerable.map(x=>x.name),
  }));
}
