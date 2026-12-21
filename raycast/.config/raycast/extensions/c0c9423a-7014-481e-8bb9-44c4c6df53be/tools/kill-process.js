"use strict";var b=Object.defineProperty;var ce=Object.getOwnPropertyDescriptor;var de=Object.getOwnPropertyNames;var le=Object.prototype.hasOwnProperty;var y=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(r){throw n=[r],r}};var A=(e,t)=>{for(var n in t)b(e,n,{get:t[n],enumerable:!0})},ue=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of de(t))!le.call(e,s)&&s!==n&&b(e,s,{get:()=>t[s],enumerable:!(r=ce(t,s))||r.enumerable});return e};var pe=e=>ue(b({},"__esModule",{value:!0}),e);function O(){return{executable:"ps",args:["-eo","pid,ppid,pcpu,rss,comm"],env:Se}}function S(e,t=!1){return p?t?`taskkill /F /PID ${e}`:`taskkill /PID ${e}`:t?`zsh -c 'sudo kill -9 ${e}'`:`kill -9 ${e}`}function D(e){let t=e.trim();if(!t)return null;let n=t.match(/(\d+)\s+(\d+)\s+(\d+[.|,]\d+)\s+(\d+)\s+(.*)/);if(!n)return null;let[,r,s,o,i,c]=n;return{id:parseInt(r),pid:parseInt(s),cpu:parseFloat(o),mem:parseInt(i),path:c,processName:c.match(/[^/]*$/)?.[0]??""}}function L(e){return e.replace(/^\\\\\?\\UNC\\/i,"\\\\").replace(/^\\\\\?\\(?=[A-Za-z]:\\)/,"")}function T(e){if(f)return e.includes(".prefPane")?"prefPane":e.includes(".app/")?"app":"binary";if(p){let t=e.toLowerCase();return t.endsWith(".exe")&&(t.includes("program files")||t.includes("applications"))?"app":"binary"}return"binary"}function x(e,t){return f?e.match(/(?<=\/)[^/]+(?=\.app\/)/)?.[0]:p?t.replace(/\.exe$/i,""):t}function C(e,t){let n=e==="restart"?"Restart":"Kill",r=e==="restart"?"The process could not be restarted. It may have already exited or require elevated privileges.":"The process could not be terminated. It may have already exited or require elevated privileges.";return f&&t?{title:`Failed to Force ${n} Process`,message:"Please ensure that touch ID/password prompt is enabled for sudo",helpUrl:"https://dev.to/siddhantkcode/enable-touch-id-authentication-for-sudo-on-macos-sonoma-14x-4d28"}:p&&t?{title:`Failed to Force ${n} Process`,message:"Administrative privileges may be required. Try running as administrator."}:{title:`Failed to ${n} Process`,message:r}}var K,f,p,Se,$=y(()=>{"use strict";K=process.platform,f=K==="darwin",p=K==="win32",Se={LC_ALL:"en_US.UTF-8"}});async function Ne(e,...t){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let n=(0,J.join)(V.environment.assetsPath,"compiled_raycast_swift","swift");return await(0,X.chmod)(n,"755"),new Promise((r,s)=>{let o=[e];for(let d of t)try{o.push(JSON.stringify(d,(l,u)=>u===void 0?null:u))}catch(l){s(new P("Failed to serialize input to JSON: "+l.message));return}let i=(0,Z.spawn)(n,o),c=[],a=[];i.stdout?.setEncoding("utf8"),i.stderr?.setEncoding("utf8"),i.stdout?.on("data",d=>{c.push(d)}),i.stderr?.on("data",d=>{a.push(d)}),i.on("exit",d=>{if(d===0)try{let l=c.join("").trim();l.length!=0?r(JSON.parse(l)):r(null)}catch(l){let u=new P("Failed to deserialize result from JSON: "+l.message);u.stdout=c.join("").trim(),u.stderr=a.join("").trim(),s(u)}else{let l=new P(a.join("").trim()||c.join("").trim()||"Could not get any data");l.stdout=c.join("").trim(),l.stderr=a.join("").trim(),s(l)}}),i.on("error",d=>{s(d)})})}async function Y(e){return await Ne("getMacProcessMetrics",e)}var V,J,X,Z,P,Q=y(()=>{V=require("@raycast/api"),J=require("path"),X=require("fs/promises"),Z=require("child_process");P=class extends Error{constructor(t){super(t),this.name="SwiftError"}}});var ee={};A(ee,{fetchMacProcessMetrics:()=>_e});async function _e(e){let t=new Map;if(!f||e.length===0)return t;try{let n=await Y(e);for(let r of n){if(!r||typeof r!="object")continue;let s=r;typeof s.pid!="number"||!Number.isInteger(s.pid)||t.set(s.pid,{pid:s.pid,memKiB:typeof s.memKiB=="number"?s.memKiB:void 0,responsiblePid:typeof s.responsiblePid=="number"?s.responsiblePid:void 0})}}catch{}return t}var te=y(()=>{"use strict";Q();$()});var Fe={};A(Fe,{confirmation:()=>Be,default:()=>ae});module.exports=pe(Fe);var oe=require("child_process"),g=require("@raycast/api");var k=require("child_process"),N=require("process"),me=3e3,fe=2e3;var _="KILL_PROCESS_NAME";function m(e){return typeof e=="number"&&Number.isInteger(e)&&e>0}function M(e,t){return!!e&&!!t&&e!==t}function ge(e){if(e.length===0)throw new Error("A kill needs at least one process.");return e.map(t=>{let n=t.startedAt??"";if(!m(t.id)||!/^\d*$/.test(n))throw new Error("A kill needs valid process ids.");return`@{ id = ${t.id}; start = '${n}' }`}).join(", ")}function $e(e){if(e.some(t=>!m(t)))throw new Error("A kill needs valid process ids.");return e.join(", ")}var Pe=`
$ErrorActionPreference = 'SilentlyContinue'
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Table { @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CreationDate) }
`;function he(e){let t=e.name!==void 0;if(t&&e.name.trim()==="")throw new Error("A process name is required.");return`${Pe}
$targets = @(${t?"":ge(e.targets??[])})
$frozenIds = @(${$e(e.notRespondingIds??[])})
$force = $${e.force?"true":"false"}
$tree = $${e.tree?"true":"false"}
$taskkill = Join-Path $env:SystemRoot 'System32\\taskkill.exe'

$table = Read-Table
$wanted = @{}
${t?`$name = $env:${_}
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
    $left = Wait-Exit ${me}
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
  $left = Wait-Exit ${fe}
}
Write-Result $left $forced
`}function we(e){return Buffer.from(e,"utf16le").toString("base64")}function v(e){return e==null?[]:Array.isArray(e)?e:[e]}function be(e){let t;try{let i=e.trim();t=JSON.parse(i.charCodeAt(0)===65279?i.slice(1):i)}catch{throw new Error("The kill command did not report what it did.")}if(typeof t?.found!="number")throw new Error("The kill command did not report what it did.");let n=v(t.survivors).flatMap(i=>m(i?.id)?[{id:i.id,startedAt:String(i.start??"")}]:[]),r=t.forced===!0;if(t.found===0)return{outcome:"not-found",survivors:[],forced:!1};if(n.length===0)return{outcome:"killed",survivors:n,forced:r};let s=new Set(v(t.asked));return{outcome:!r&&n.some(i=>s.has(i.id))?"still-running":"access-denied",survivors:n,forced:r}}var ye=(e,t)=>new Promise(n=>{(0,k.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",we(e)],{windowsHide:!0,encoding:"utf8",env:t?{...process.env,...t}:process.env},(r,s)=>{n({exitCode:r?typeof r.code=="number"?r.code:1:0,stdout:s??""})})});async function I(e,t=ye){let n=e.name===void 0?void 0:{[_]:e.name},{stdout:r}=await t(he(e),n);return be(r)}var Ie={win32:["system","registry","smss","csrss","wininit","winlogon","services","lsass","lsaiso","svchost"],darwin:["kernel_task","launchd","windowserver","loginwindow"]};function W(e,t=N.platform){let n=e.trim().toLowerCase().replace(/\.exe$/,"");return(Ie[t]??[]).includes(n)}$();var R=require("child_process");$();var U=require("child_process"),z=require("os");$();var Te={maxBuffer:20*1024*1024,windowsHide:!0},xe=new Set(["dwm"]),Ce=`
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class KillProcessWindows {
  delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc callback, IntPtr lParam);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")] static extern bool IsHungAppWindow(IntPtr hWnd);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr hWnd, uint command);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
  [DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint message, IntPtr wParam, IntPtr lParam, uint flags, uint timeout, out IntPtr result);
  public static string[] Scan() {
    var hungByProcess = new Dictionary<uint, bool>();
    EnumWindows((hWnd, lParam) => {
      if (!IsWindowVisible(hWnd) || GetWindow(hWnd, 4) != IntPtr.Zero) return true;
      uint processId;
      GetWindowThreadProcessId(hWnd, out processId);
      bool hung = false;
      if (IsHungAppWindow(hWnd)) {
        IntPtr result;
        hung = SendMessageTimeout(hWnd, 0, IntPtr.Zero, IntPtr.Zero, 2, 200, out result) == IntPtr.Zero;
      }
      bool known;
      hungByProcess.TryGetValue(processId, out known);
      hungByProcess[processId] = known || hung;
      return true;
    }, IntPtr.Zero);
    var rows = new List<string>();
    foreach (var entry in hungByProcess) rows.Add(entry.Key + ":" + (entry.Value ? 1 : 0));
    return rows.ToArray();
  }
}
`;function Ee(e={}){let t=Math.round(e.baselineMs??0),n=t>0?`
$baselineProcesses = @(Get-CimInstance Win32_Process -Property ProcessId,Name,KernelModeTime,UserModeTime,CreationDate |
  Where-Object { $_.ProcessId -ne 0 } |
  ForEach-Object {
    @{
      pid = $_.ProcessId
      name = $_.Name
      time = $_.KernelModeTime + $_.UserModeTime
      start = Get-Start $_
    }
  })
$baselineAt = Get-Now
$baseline = @{ t = $baselineAt; p = $baselineProcesses }
$gpuBaseline = Read-Gpu`:"",r=t>0?`
$remaining = ${t} - (([long](Get-Now) - [long]$baselineAt) / 10000)
if ($remaining -gt 0) { Start-Sleep -Milliseconds $remaining }`:"";return`
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false } catch { }
function Get-Now { [string](Get-Date).ToUniversalTime().Ticks }
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Gpu {
  try {
    $rows = @(Get-CimInstance Win32_PerfRawData_GPUPerformanceCounters_GPUEngine -Property Name,UtilizationPercentage,Timestamp_Sys100NS -ErrorAction Stop)
    if ($rows.Count -eq 0) { return $null }
    @{
      t = [string]$rows[0].Timestamp_Sys100NS
      e = @($rows | Where-Object { $_.UtilizationPercentage -gt 0 } | ForEach-Object { $_.Name + '|' + $_.UtilizationPercentage })
    }
  } catch { $null }
}
$baseline = $null
$gpuBaseline = $null${n}
$windows = @()
try {
  Add-Type -TypeDefinition @'
${Ce}
'@
  $windows = @([KillProcessWindows]::Scan())
} catch { $windows = @() }${r}
$processes = @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,WorkingSetSize,ExecutablePath,KernelModeTime,UserModeTime,CreationDate |
  Where-Object { $_.ProcessId -ne 0 } |
  ForEach-Object {
    @{
      pid = $_.ProcessId
      ppid = $_.ParentProcessId
      name = $_.Name
      mem = $_.WorkingSetSize
      path = $_.ExecutablePath
      time = $_.KernelModeTime + $_.UserModeTime
      start = Get-Start $_
    }
  })
$takenAt = Get-Now
$gpu = Read-Gpu
@{ t = $takenAt; p = $processes; w = $windows; g = $gpu; b = $baseline; gb = $gpuBaseline } | ConvertTo-Json -Compress -Depth 4
`}function h(e){return e==null?[]:Array.isArray(e)?e:[e]}function Re(e){return e.charCodeAt(0)===65279?e.slice(1):e}function G(e){return e.replace(/\.[^.]*$/,"")||e}function B(e){let t=Number(e);return e===void 0||e===""||!Number.isFinite(t)?void 0:t/1e4}function Ae(e){let t=JSON.parse(Re(e).trim()),n=[],r=new Map;for(let a of h(t.p)){if(typeof a?.pid!="number"||!a.name)continue;let d=G(a.name);r.set(a.pid,d),n.push({id:a.pid,parentId:a.ppid??0,name:d,mem:Math.round((a.mem??0)/1024),path:L(a.path??""),cpuTime:a.time??0,startedAt:String(a.start??"")})}let s=new Set,o=new Set;for(let a of h(t.w)){let[d,l]=String(a).split(":"),u=Number(d);!Number.isInteger(u)||!r.has(u)||(s.add(u),l==="1"&&!xe.has((r.get(u)??"").toLowerCase())&&o.add(u))}let i={takenAt:B(t.t)??Date.now(),processes:n,windowProcessIds:s,notRespondingProcessIds:o,gpu:F(t.g),gpuBaseline:F(t.gb)},c=B(t.b?.t);return t.b&&c!==void 0&&(i.baseline={takenAt:c,processes:h(t.b.p).flatMap(a=>typeof a?.pid=="number"&&a.name?[{id:a.pid,name:G(a.name),cpuTime:a.time??0,startedAt:String(a.start??"")}]:[])}),i}function F(e){let t=Number(e?.t);if(!e||!Number.isFinite(t)||t<=0)return;let n=new Map;for(let r of h(e.e)){let s=String(r).lastIndexOf("|"),o=Number(String(r).slice(s+1));s>0&&Number.isFinite(o)&&n.set(String(r).slice(0,s),o)}return{takenAt:t,engines:n}}function H(){let e;return{update(t){let n=new Map,r=e?t.takenAt-e.takenAt:0;if(e&&r>0)for(let[s,o]of t.engines){let i=Number(s.match(/^pid_(\d+)_/)?.[1]),c=e.engines.get(s)??0;if(!Number.isInteger(i)||o<c)continue;let a=Math.min(100,Math.round((o-c)/r*1e3)/10);a>(n.get(i)??0)&&n.set(i,a)}return e=t,n}}}function ve(e,t){return e.startedAt||t.startedAt?e.startedAt===t.startedAt:e.name===t.name}function j(e=(0,z.cpus)().length){let t,n=Math.max(1,e);return{update(r){let s={takenAt:r.takenAt,timeByProcess:new Map(r.processes.map(c=>[c.id,{name:c.name,cpuTime:c.cpuTime,startedAt:c.startedAt}]))},o=new Map,i=t?s.takenAt-t.takenAt:0;if(t&&i>0){let c=i*1e4*n;for(let[a,d]of s.timeByProcess){let l=t.timeByProcess.get(a);if(!l||!ve(l,d)||d.cpuTime<l.cpuTime){o.set(a,0);continue}let u=(d.cpuTime-l.cpuTime)/c*100;o.set(a,Math.min(100,Math.round(u*10)/10))}}return t=s,o},hasBaseline(){return t!==void 0}}}function ke(e){return Buffer.from(e,"utf16le").toString("base64")}function q(e={}){let t=["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand"];return new Promise((n,r)=>{(0,U.execFile)("powershell",[...t,ke(Ee(e))],{...Te,encoding:"utf8"},(s,o)=>{if(s){r(s);return}try{n(Ae(o))}catch{r(new Error("Could not read the process list returned by PowerShell."))}})})}var re={maxBuffer:10*1024*1024};function Me(e){return new Promise((t,n)=>{let r=e.env?{...re,env:{...process.env,...e.env}}:re;(0,R.execFile)(e.executable,e.args,r,(s,o)=>{if(s){n(s);return}t(o)})})}var E=j(),ne=H(),We=250;function Ke(e,t,n){return e.processes.map(r=>{let s=T(r.path),o={id:r.id,pid:r.parentId,cpu:t.get(r.id)??0,mem:r.mem,type:s,path:r.path,processName:r.name,appName:s==="app"?x(r.path,r.name):void 0};return r.startedAt&&(o.startedAt=r.startedAt),e.notRespondingProcessIds.has(r.id)&&(o.isNotResponding=!0),n&&(o.gpu=n.get(r.id)??0),o})}function Oe(e,t){return t.size===0?e:e.map(n=>{let r=t.get(n.id);if(!r)return n;let s={...n,mem:typeof r.memKiB=="number"&&Number.isFinite(r.memKiB)&&r.memKiB>0?r.memKiB:n.mem};return typeof r.responsiblePid=="number"&&Number.isInteger(r.responsiblePid)&&r.responsiblePid>1&&(s.responsiblePid=r.responsiblePid),s})}async function se(){if(p){let r=await q({baselineMs:E.hasBaseline()?void 0:We});r.baseline&&E.update(r.baseline),r.gpuBaseline&&ne.update(r.gpuBaseline);let s=r.gpu?ne.update(r.gpu):void 0;return Ke(r,E.update(r),s)}let n=(await Me(O())).split(`
`).map(D).filter(Boolean).filter(r=>r?.processName).map(r=>{let s=r.path||"",o=r.processName||"",i=T(s);return{id:r.id||0,pid:r.pid||0,cpu:r.cpu||0,mem:r.mem||0,type:i,path:s,processName:o,appName:i==="app"?x(s,o):void 0}}).filter(r=>r.processName!=="");if(f&&n.length>0){let{fetchMacProcessMetrics:r}=await Promise.resolve().then(()=>(te(),ee)),s=await r(n.map(o=>o.id));return Oe(n,s)}return n}async function ie(e){return(await se()).find(t=>t.id===e)}var w=e=>`kill-process.confirmed-kill.${e}`;async function De(e,t){try{t?await g.LocalStorage.setItem(w(e),t):await g.LocalStorage.removeItem(w(e))}catch{}}async function Le(e){try{let t=await g.LocalStorage.getItem(w(e));return await g.LocalStorage.removeItem(w(e)),typeof t=="string"?t:void 0}catch{return}}function Ge(e,t){let n=r=>r.trim().toLowerCase().replace(/\.exe$/,"");return n(e)===n(t)}async function ae(e){if(!m(e.id))throw new Error("A process ID must be a positive whole number.");let t=e.processName?`${e.processName} `:"",n={success:!0,message:`Killed process: ${t}(PID: ${e.id})`};if(p){let r=await ie(e.id);if(!r)throw new Error(`No running process has PID ${e.id}.`);if(e.processName&&!Ge(e.processName,r.processName))throw new Error(`PID ${e.id} now belongs to "${r.processName}", not "${e.processName}". List the processes again.`);if(M(await Le(e.id),r.startedAt))throw new Error(`PID ${e.id} belongs to a different process than the one that was confirmed. List the processes again.`);let{outcome:s}=await I({targets:[{id:r.id,startedAt:r.startedAt}],force:e.force??!1});if(s==="killed"||s==="not-found")return n;throw new Error(s==="still-running"?`${t}(PID: ${e.id}) was asked to close and is still running. Use force to end it.`:`${t}(PID: ${e.id}) could not be ended. Windows requires administrator rights for it.`)}return new Promise((r,s)=>{let o=S(e.id,e.force);(0,oe.exec)(o,i=>{if(i){let c=C("kill",e.force||!1),a=new Error(`${c.title}: ${i.message}`);s(a);return}r(n)})})}var Be=async e=>{let t=m(e.id)?await ie(e.id).catch(()=>{}):void 0,n=t?.processName??e.processName,r=t?.path||e.path;p&&m(e.id)&&await De(e.id,t?.startedAt);let s=[];return n&&s.push({name:"Process Name",value:n}),s.push({name:"PID",value:String(e.id)}),r&&s.push({name:"Path",value:r}),n&&W(n)?(s.push({name:"Warning",value:"The system depends on this process. Ending it can crash it or end your session."}),{style:g.Action.Style.Destructive,info:s}):{info:s}};0&&(module.exports={confirmation});
