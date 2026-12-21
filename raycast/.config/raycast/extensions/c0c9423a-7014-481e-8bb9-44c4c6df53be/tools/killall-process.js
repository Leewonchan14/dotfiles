"use strict";var p=Object.defineProperty;var N=Object.getOwnPropertyDescriptor;var W=Object.getOwnPropertyNames;var M=Object.prototype.hasOwnProperty;var K=(e,t,r)=>()=>{if(r)throw r[0];try{return e&&(t=e(e=0)),t}catch(n){throw r=[n],n}};var O=(e,t)=>{for(var r in t)p(e,r,{get:t[r],enumerable:!0})},L=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of W(t))!M.call(e,s)&&s!==r&&p(e,s,{get:()=>t[s],enumerable:!(n=N(t,s))||n.enumerable});return e};var G=e=>L(p({},"__esModule",{value:!0}),e);function C(e,t=!1){let r=e.replace(/'/g,"'\\''");return t?`PROC_NAME='${r}' zsh -c 'sudo killall "$PROC_NAME"'`:`killall '${r}'`}function g(e,t){let r=e==="restart"?"Restart":"Kill",n=e==="restart"?"The process could not be restarted. It may have already exited or require elevated privileges.":"The process could not be terminated. It may have already exited or require elevated privileges.";return T&&t?{title:`Failed to Force ${r} Process`,message:"Please ensure that touch ID/password prompt is enabled for sudo",helpUrl:"https://dev.to/siddhantkcode/enable-touch-id-authentication-for-sudo-on-macos-sonoma-14x-4d28"}:f&&t?{title:`Failed to Force ${r} Process`,message:"Administrative privileges may be required. Try running as administrator."}:{title:`Failed to ${r} Process`,message:n}}var S,T,f,u=K(()=>{"use strict";S=process.platform,T=S==="darwin",f=S==="win32"});var te={};O(te,{confirmation:()=>ee,default:()=>k});module.exports=G(te);var v=require("@raycast/api");var h=require("child_process"),w=require("process"),D=3e3,B=2e3;var b="KILL_PROCESS_NAME";function m(e){return typeof e=="number"&&Number.isInteger(e)&&e>0}function F(e){if(e.length===0)throw new Error("A kill needs at least one process.");return e.map(t=>{let r=t.startedAt??"";if(!m(t.id)||!/^\d*$/.test(r))throw new Error("A kill needs valid process ids.");return`@{ id = ${t.id}; start = '${r}' }`}).join(", ")}function U(e){if(e.some(t=>!m(t)))throw new Error("A kill needs valid process ids.");return e.join(", ")}var H=`
$ErrorActionPreference = 'SilentlyContinue'
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Table { @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CreationDate) }
`;function q(e){let t=e.name!==void 0;if(t&&e.name.trim()==="")throw new Error("A process name is required.");return`${H}
$targets = @(${t?"":F(e.targets??[])})
$frozenIds = @(${U(e.notRespondingIds??[])})
$force = $${e.force?"true":"false"}
$tree = $${e.tree?"true":"false"}
$taskkill = Join-Path $env:SystemRoot 'System32\\taskkill.exe'

$table = Read-Table
$wanted = @{}
${t?`$name = $env:${b}
foreach ($process in $table) {
  if (($process.Name -replace '\\.[^.]*$', '') -eq $name -or $process.Name -eq $name) {
    $wanted[[int]$process.ProcessId] = Get-Start $process
  }
}`:`$byId = @{}
foreach ($process in $table) { $byId[[int]$process.ProcessId] = $process }
foreach ($target in $targets) {
  $process = $byId[$target.id]
  if (-not $process) { continue }
  $start = Get-Start $process
  if ($target.start -ne '' -and $start -ne $target.start) { continue }
  $wanted[$target.id] = $start
}`}
if ($tree) {
  $grew = $true
  while ($grew) {
    $grew = $false
    foreach ($process in $table) {
      $id = [int]$process.ProcessId
      $parent = [int]$process.ParentProcessId
      if ($id -eq 0 -or $wanted.ContainsKey($id) -or -not $wanted.ContainsKey($parent)) { continue }
      $start = Get-Start $process
      # A child is never older than its parent; an older process merely kept the id of a parent that is gone.
      if ($start -ne '' -and $wanted[$parent] -ne '' -and [long]$start -lt [long]$wanted[$parent]) { continue }
      $wanted[$id] = $start
      $grew = $true
    }
  }
}
# This script must live long enough to report.
$wanted.Remove($PID)
$found = $wanted.Count
$asked = @()

function Get-Remaining {
  $left = @{}
  foreach ($process in (Read-Table)) {
    $id = [int]$process.ProcessId
    if ($wanted.ContainsKey($id) -and ($wanted[$id] -eq '' -or (Get-Start $process) -eq $wanted[$id])) { $left[$id] = $wanted[$id] }
  }
  $left
}
function Wait-Exit($milliseconds) {
  $deadline = (Get-Date).AddMilliseconds($milliseconds)
  $left = Get-Remaining
  while ($left.Count -gt 0 -and (Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 150
    $left = Get-Remaining
  }
  $left
}
function Write-Result($left, $forced) {
  $survivors = @()
  foreach ($id in $left.Keys) { $survivors += @{ id = $id; start = $left[$id] } }
  @{ found = $found; asked = @($asked); forced = $forced; survivors = $survivors } | ConvertTo-Json -Compress -Depth 3
}

if ($found -eq 0) { Write-Result @{} $false; exit 0 }

if (-not $force) {
  foreach ($process in @(Get-Process -Id @($wanted.Keys) | Where-Object { $_.MainWindowHandle -ne 0 })) {
    $id = [int]$process.Id
    if ($frozenIds -contains $id -and -not $process.Responding) { continue }
    & $taskkill /PID $id 2>&1 | Out-Null
    # A refused request (an elevated app) is not "asked and still open": it goes on to the forced kill, whose failure reads as access denied.
    if ($LASTEXITCODE -eq 0) { $asked += $id }
  }
  if ($asked.Count -gt 0) {
    $left = Wait-Exit ${D}
    if (@($asked | Where-Object { $left.ContainsKey($_) }).Count -gt 0) { Write-Result $left $false; exit 0 }
  }
}

$left = Get-Remaining
$forced = $false
if ($left.Count -gt 0) {
  $forced = $true
  $arguments = @('/F')
  foreach ($id in $left.Keys) { $arguments += '/PID'; $arguments += [string]$id }
  & $taskkill $arguments 2>&1 | Out-Null
  $left = Wait-Exit ${B}
}
Write-Result $left $forced
`}function z(e){return Buffer.from(e,"utf16le").toString("base64")}function P(e){return e==null?[]:Array.isArray(e)?e:[e]}function j(e){let t;try{let o=e.trim();t=JSON.parse(o.charCodeAt(0)===65279?o.slice(1):o)}catch{throw new Error("The kill command did not report what it did.")}if(typeof t?.found!="number")throw new Error("The kill command did not report what it did.");let r=P(t.survivors).flatMap(o=>m(o?.id)?[{id:o.id,startedAt:String(o.start??"")}]:[]),n=t.forced===!0;if(t.found===0)return{outcome:"not-found",survivors:[],forced:!1};if(r.length===0)return{outcome:"killed",survivors:r,forced:n};let s=new Set(P(t.asked));return{outcome:!n&&r.some(o=>s.has(o.id))?"still-running":"access-denied",survivors:r,forced:n}}var V=(e,t)=>new Promise(r=>{(0,h.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",z(e)],{windowsHide:!0,encoding:"utf8",env:t?{...process.env,...t}:process.env},(n,s)=>{r({exitCode:n?typeof n.code=="number"?n.code:1:0,stdout:s??""})})});async function y(e,t=V){let r=e.name===void 0?void 0:{[b]:e.name},{stdout:n}=await t(q(e),r);return j(n)}var X={win32:["system","registry","smss","csrss","wininit","winlogon","services","lsass","lsaiso","svchost"],darwin:["kernel_task","launchd","windowserver","loginwindow"]};function I(e,t=w.platform){let r=e.trim().toLowerCase().replace(/\.exe$/,"");return(X[t]??[]).includes(r)}u();var $=require("child_process");u();var x=require("os");u();var ae={maxBuffer:20*1024*1024,windowsHide:!0};function E(){let e;return{update(t){let r=new Map,n=e?t.takenAt-e.takenAt:0;if(e&&n>0)for(let[s,a]of t.engines){let o=Number(s.match(/^pid_(\d+)_/)?.[1]),i=e.engines.get(s)??0;if(!Number.isInteger(o)||a<i)continue;let c=Math.min(100,Math.round((a-i)/n*1e3)/10);c>(r.get(o)??0)&&r.set(o,c)}return e=t,r}}}function J(e,t){return e.startedAt||t.startedAt?e.startedAt===t.startedAt:e.name===t.name}function R(e=(0,x.cpus)().length){let t,r=Math.max(1,e);return{update(n){let s={takenAt:n.takenAt,timeByProcess:new Map(n.processes.map(i=>[i.id,{name:i.name,cpuTime:i.cpuTime,startedAt:i.startedAt}]))},a=new Map,o=t?s.takenAt-t.takenAt:0;if(t&&o>0){let i=o*1e4*r;for(let[c,d]of s.timeByProcess){let l=t.timeByProcess.get(c);if(!l||!J(l,d)||d.cpuTime<l.cpuTime){a.set(c,0);continue}let _=(d.cpuTime-l.cpuTime)/i*100;a.set(c,Math.min(100,Math.round(_*10)/10))}}return t=s,a},hasBaseline(){return t!==void 0}}}var Z={maxBuffer:10*1024*1024};function Y(e){return new Promise((t,r)=>{(0,$.exec)(e,Z,n=>{if(n){r(n);return}t()})})}var Ee=R(),Re=E();async function Q(e,t=!1){await Y(C(e,t))}async function A(e,t=!1){return f?y({name:e,force:t}):(await Q(e,t),{outcome:"killed",survivors:[],forced:t})}async function k(e){let t=e.processName.trim();if(!t||t==="-")throw new Error("A valid process name is required");let r;try{({outcome:r}=await A(t,e.force))}catch(n){let s=g("kill",e.force??!1);throw new Error(`${s.title}: ${n instanceof Error?n.message:"Unknown error"}`)}if(r==="not-found")throw new Error(`No running process is named "${t}".`);if(r==="still-running")throw new Error(`"${t}" was asked to close and is still running. Use force to end it.`);if(r!=="killed")throw new Error(`"${t}" could not be ended. Windows requires administrator rights for it.`);return{success:!0,message:`Killed all "${t}" processes`}}var ee=async e=>{let t=[{name:"Process Name",value:e.processName}];return e.force&&t.push({name:"Force",value:"Yes (elevated privileges)"}),I(e.processName)?(t.push({name:"Warning",value:"The system depends on this process. Ending it can crash it or end your session."}),{style:v.Action.Style.Destructive,info:t}):{info:t}};0&&(module.exports={confirmation});
