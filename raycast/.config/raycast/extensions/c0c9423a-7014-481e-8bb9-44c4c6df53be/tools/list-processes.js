"use strict";var P=Object.defineProperty;var J=Object.getOwnPropertyDescriptor;var V=Object.getOwnPropertyNames;var X=Object.prototype.hasOwnProperty;var h=(e,r,s)=>()=>{if(s)throw s[0];try{return e&&(r=e(e=0)),r}catch(t){throw s=[t],t}};var I=(e,r)=>{for(var s in r)P(e,s,{get:r[s],enumerable:!0})},Z=(e,r,s,t)=>{if(r&&typeof r=="object"||typeof r=="function")for(let n of V(r))!X.call(e,n)&&n!==s&&P(e,n,{get:()=>r[n],enumerable:!(t=J(r,n))||t.enumerable});return e};var Y=e=>Z(P({},"__esModule",{value:!0}),e);function x(){return{executable:"ps",args:["-eo","pid,ppid,pcpu,rss,comm"],env:Q}}function C(e){let r=e.trim();if(!r)return null;let s=r.match(/(\d+)\s+(\d+)\s+(\d+[.|,]\d+)\s+(\d+)\s+(.*)/);if(!s)return null;let[,t,n,o,a,c]=s;return{id:parseInt(t),pid:parseInt(n),cpu:parseFloat(o),mem:parseInt(a),path:c,processName:c.match(/[^/]*$/)?.[0]??""}}function R(e){return e.replace(/^\\\\\?\\UNC\\/i,"\\\\").replace(/^\\\\\?\\(?=[A-Za-z]:\\)/,"")}function w(e){if(p)return e.includes(".prefPane")?"prefPane":e.includes(".app/")?"app":"binary";if(f){let r=e.toLowerCase();return r.endsWith(".exe")&&(r.includes("program files")||r.includes("applications"))?"app":"binary"}return"binary"}function b(e,r){return p?e.match(/(?<=\/)[^/]+(?=\.app\/)/)?.[0]:f?r.replace(/\.exe$/i,""):r}var T,p,f,Q,g=h(()=>{"use strict";T=process.platform,p=T==="darwin",f=T==="win32",Q={LC_ALL:"en_US.UTF-8"}});async function ce(e,...r){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let s=(0,K.join)(O.environment.assetsPath,"compiled_raycast_swift","swift");return await(0,L.chmod)(s,"755"),new Promise((t,n)=>{let o=[e];for(let d of r)try{o.push(JSON.stringify(d,(u,l)=>l===void 0?null:l))}catch(u){n(new m("Failed to serialize input to JSON: "+u.message));return}let a=(0,G.spawn)(s,o),c=[],i=[];a.stdout?.setEncoding("utf8"),a.stderr?.setEncoding("utf8"),a.stdout?.on("data",d=>{c.push(d)}),a.stderr?.on("data",d=>{i.push(d)}),a.on("exit",d=>{if(d===0)try{let u=c.join("").trim();u.length!=0?t(JSON.parse(u)):t(null)}catch(u){let l=new m("Failed to deserialize result from JSON: "+u.message);l.stdout=c.join("").trim(),l.stderr=i.join("").trim(),n(l)}else{let u=new m(i.join("").trim()||c.join("").trim()||"Could not get any data");u.stdout=c.join("").trim(),u.stderr=i.join("").trim(),n(u)}}),a.on("error",d=>{n(d)})})}async function D(e){return await ce("getMacProcessMetrics",e)}var O,K,L,G,m,B=h(()=>{O=require("@raycast/api"),K=require("path"),L=require("fs/promises"),G=require("child_process");m=class extends Error{constructor(r){super(r),this.name="SwiftError"}}});var F={};I(F,{fetchMacProcessMetrics:()=>de});async function de(e){let r=new Map;if(!p||e.length===0)return r;try{let s=await D(e);for(let t of s){if(!t||typeof t!="object")continue;let n=t;typeof n.pid!="number"||!Number.isInteger(n.pid)||r.set(n.pid,{pid:n.pid,memKiB:typeof n.memKiB=="number"?n.memKiB:void 0,responsiblePid:typeof n.responsiblePid=="number"?n.responsiblePid:void 0})}}catch{}return r}var U=h(()=>{"use strict";B();g()});var Pe={};I(Pe,{default:()=>q});module.exports=Y(Pe);var S=require("child_process");g();var k=require("child_process"),_=require("os");g();var ee={maxBuffer:20*1024*1024,windowsHide:!0},te=new Set(["dwm"]),re=`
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
`;function ne(e={}){let r=Math.round(e.baselineMs??0),s=r>0?`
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
$gpuBaseline = Read-Gpu`:"",t=r>0?`
$remaining = ${r} - (([long](Get-Now) - [long]$baselineAt) / 10000)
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
$gpuBaseline = $null${s}
$windows = @()
try {
  Add-Type -TypeDefinition @'
${re}
'@
  $windows = @([KillProcessWindows]::Scan())
} catch { $windows = @() }${t}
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
`}function $(e){return e==null?[]:Array.isArray(e)?e:[e]}function se(e){return e.charCodeAt(0)===65279?e.slice(1):e}function E(e){return e.replace(/\.[^.]*$/,"")||e}function A(e){let r=Number(e);return e===void 0||e===""||!Number.isFinite(r)?void 0:r/1e4}function oe(e){let r=JSON.parse(se(e).trim()),s=[],t=new Map;for(let i of $(r.p)){if(typeof i?.pid!="number"||!i.name)continue;let d=E(i.name);t.set(i.pid,d),s.push({id:i.pid,parentId:i.ppid??0,name:d,mem:Math.round((i.mem??0)/1024),path:R(i.path??""),cpuTime:i.time??0,startedAt:String(i.start??"")})}let n=new Set,o=new Set;for(let i of $(r.w)){let[d,u]=String(i).split(":"),l=Number(d);!Number.isInteger(l)||!t.has(l)||(n.add(l),u==="1"&&!te.has((t.get(l)??"").toLowerCase())&&o.add(l))}let a={takenAt:A(r.t)??Date.now(),processes:s,windowProcessIds:n,notRespondingProcessIds:o,gpu:v(r.g),gpuBaseline:v(r.gb)},c=A(r.b?.t);return r.b&&c!==void 0&&(a.baseline={takenAt:c,processes:$(r.b.p).flatMap(i=>typeof i?.pid=="number"&&i.name?[{id:i.pid,name:E(i.name),cpuTime:i.time??0,startedAt:String(i.start??"")}]:[])}),a}function v(e){let r=Number(e?.t);if(!e||!Number.isFinite(r)||r<=0)return;let s=new Map;for(let t of $(e.e)){let n=String(t).lastIndexOf("|"),o=Number(String(t).slice(n+1));n>0&&Number.isFinite(o)&&s.set(String(t).slice(0,n),o)}return{takenAt:r,engines:s}}function N(){let e;return{update(r){let s=new Map,t=e?r.takenAt-e.takenAt:0;if(e&&t>0)for(let[n,o]of r.engines){let a=Number(n.match(/^pid_(\d+)_/)?.[1]),c=e.engines.get(n)??0;if(!Number.isInteger(a)||o<c)continue;let i=Math.min(100,Math.round((o-c)/t*1e3)/10);i>(s.get(a)??0)&&s.set(a,i)}return e=r,s}}}function ie(e,r){return e.startedAt||r.startedAt?e.startedAt===r.startedAt:e.name===r.name}function M(e=(0,_.cpus)().length){let r,s=Math.max(1,e);return{update(t){let n={takenAt:t.takenAt,timeByProcess:new Map(t.processes.map(c=>[c.id,{name:c.name,cpuTime:c.cpuTime,startedAt:c.startedAt}]))},o=new Map,a=r?n.takenAt-r.takenAt:0;if(r&&a>0){let c=a*1e4*s;for(let[i,d]of n.timeByProcess){let u=r.timeByProcess.get(i);if(!u||!ie(u,d)||d.cpuTime<u.cpuTime){o.set(i,0);continue}let l=(d.cpuTime-u.cpuTime)/c*100;o.set(i,Math.min(100,Math.round(l*10)/10))}}return r=n,o},hasBaseline(){return r!==void 0}}}function ae(e){return Buffer.from(e,"utf16le").toString("base64")}function W(e={}){let r=["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand"];return new Promise((s,t)=>{(0,k.execFile)("powershell",[...r,ae(ne(e))],{...ee,encoding:"utf8"},(n,o)=>{if(n){t(n);return}try{s(oe(o))}catch{t(new Error("Could not read the process list returned by PowerShell."))}})})}var j={maxBuffer:10*1024*1024};function ue(e){return new Promise((r,s)=>{let t=e.env?{...j,env:{...process.env,...e.env}}:j;(0,S.execFile)(e.executable,e.args,t,(n,o)=>{if(n){s(n);return}r(o)})})}var y=M(),z=N(),le=250;function pe(e,r,s){return e.processes.map(t=>{let n=w(t.path),o={id:t.id,pid:t.parentId,cpu:r.get(t.id)??0,mem:t.mem,type:n,path:t.path,processName:t.name,appName:n==="app"?b(t.path,t.name):void 0};return t.startedAt&&(o.startedAt=t.startedAt),e.notRespondingProcessIds.has(t.id)&&(o.isNotResponding=!0),s&&(o.gpu=s.get(t.id)??0),o})}function me(e,r){return r.size===0?e:e.map(s=>{let t=r.get(s.id);if(!t)return s;let n={...s,mem:typeof t.memKiB=="number"&&Number.isFinite(t.memKiB)&&t.memKiB>0?t.memKiB:s.mem};return typeof t.responsiblePid=="number"&&Number.isInteger(t.responsiblePid)&&t.responsiblePid>1&&(n.responsiblePid=t.responsiblePid),n})}async function H(){if(f){let t=await W({baselineMs:y.hasBaseline()?void 0:le});t.baseline&&y.update(t.baseline),t.gpuBaseline&&z.update(t.gpuBaseline);let n=t.gpu?z.update(t.gpu):void 0;return pe(t,y.update(t),n)}let s=(await ue(x())).split(`
`).map(C).filter(Boolean).filter(t=>t?.processName).map(t=>{let n=t.path||"",o=t.processName||"",a=w(n);return{id:t.id||0,pid:t.pid||0,cpu:t.cpu||0,mem:t.mem||0,type:a,path:n,processName:o,appName:a==="app"?b(n,o):void 0}}).filter(t=>t.processName!=="");if(p&&s.length>0){let{fetchMacProcessMetrics:t}=await Promise.resolve().then(()=>(U(),F)),n=await t(s.map(o=>o.id));return me(s,n)}return s}var fe=(e,r="mem",s="desc")=>[...e].sort((t,n)=>{let o=t[r],a=n[r];if(o===a)return 0;if(o===void 0)return 1;if(a===void 0)return-1;let c=o<a?-1:1;return s==="desc"?-c:c}),ge=(e,r)=>r?.length?e.filter(s=>{let t=`${s.path} ${s.processName} ${s.appName||""}`.toLowerCase();return r.some(n=>t.includes(n.toLowerCase()))}):e,$e=(e,r)=>{if(e.length===0&&r?.length)throw new Error(`No processes found matching "${r.join(", ")}"`)};async function q(e){let r=(await H()).map(t=>({...t,startedAt:void 0,responsiblePid:void 0,childProcesses:void 0})),s=ge(r,e?.searchTerm);return $e(s,e?.searchTerm),fe(s,e?.sortBy,e?.sortOrder)}
