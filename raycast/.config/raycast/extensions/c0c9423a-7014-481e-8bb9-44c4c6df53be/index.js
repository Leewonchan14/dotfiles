"use strict";var nr=Object.create;var se=Object.defineProperty;var rr=Object.getOwnPropertyDescriptor;var sr=Object.getOwnPropertyNames;var or=Object.getPrototypeOf,ir=Object.prototype.hasOwnProperty;var Se=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(r){throw n=[r],r}};var st=(e,t)=>{for(var n in t)se(e,n,{get:t[n],enumerable:!0})},ot=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of sr(t))!ir.call(e,o)&&o!==n&&se(e,o,{get:()=>t[o],enumerable:!(r=rr(t,o))||r.enumerable});return e};var ar=(e,t,n)=>(n=e!=null?nr(or(e)):{},ot(t||!e||!e.__esModule?se(n,"default",{value:e,enumerable:!0}):n,e)),cr=e=>ot(se({},"__esModule",{value:!0}),e);function pr(e){return Buffer.from(e,"utf16le").toString("base64")}function Pe(e){return`'${e.replace(/'/g,"'\\''")}'`}function ut(){return{executable:"ps",args:["-eo","pid,ppid,pcpu,rss,comm"],env:ur}}function pt(e,t=!1){return P?t?`taskkill /F /PID ${e}`:`taskkill /PID ${e}`:t?`zsh -c 'sudo kill -9 ${e}'`:`kill -9 ${e}`}function mt(e,t=!1,n=!0){let r=[...new Set((Array.isArray(e)?e:[e]).filter(u=>Number.isInteger(u)&&u>0))];if(P){let u=r[0]??(Array.isArray(e)?0:e);return t?`taskkill /F /T /PID ${u}`:`taskkill /T /PID ${u}`}if(r.length===0)return"true";let h=`
typeset -A visited
kill_tree() {
  local target_pid="$1"
  if [[ -n "\${visited[$target_pid]:-}" ]]; then
    return
  fi
  visited[$target_pid]=1
  local child_pid
  ${n?['for child_pid in $(pgrep -P "$target_pid"); do','    kill_tree "$child_pid"',"  done"].join(`
`):""}
  ${t?"sudo kill":"kill"} ${t?"-9":"-TERM"} "$target_pid" 2>/dev/null || true
}
for root_pid in ${r.join(" ")}; do
  kill_tree "$root_pid"
done
`;return`zsh -c ${Pe(h)}`}function ft(e,t=!1){let n=e.replace(/'/g,"'\\''");return t?`PROC_NAME='${n}' zsh -c 'sudo killall "$PROC_NAME"'`:`killall '${n}'`}function ye(e,t){return e.match(new RegExp(`(.+\\${t})(?:\\/.*)?$`))?.[1]??null}function B(e){let t=e.path.trim();return!t||t==="-"?null:T?e.type==="app"||e.type==="aggregatedApp"?ye(t,".app")??(t.startsWith("/")?t:null):e.type==="prefPane"?ye(t,".prefPane")??t:t.startsWith("/")?t:null:P?t:null}function _(e){return B(e)!==null}function gt(e){let t=B(e);return t&&T?e.type==="app"||e.type==="prefPane"||e.type==="aggregatedApp"&&(t.endsWith(".app")||t.endsWith(".prefPane"))?`open ${Pe(t)}`:`nohup ${Pe(t)} >/dev/null 2>&1 &`:null}function ht(e){if(P){let t=`
$process = Get-Process -Id ${e} -ErrorAction SilentlyContinue
if ($null -eq $process) { exit 1 }
exit 0
`;return`powershell -NoLogo -NoProfile -EncodedCommand ${pr(t)}`}return T?`ps -p ${e} >/dev/null 2>&1`:`kill -0 ${e}`}function St(e){let t=e.trim();if(!t)return null;let n=t.match(/(\d+)\s+(\d+)\s+(\d+[.|,]\d+)\s+(\d+)\s+(.*)/);if(!n)return null;let[,r,o,a,c,h]=n;return{id:parseInt(r),pid:parseInt(o),cpu:parseFloat(a),mem:parseInt(c),path:h,processName:h.match(/[^/]*$/)?.[0]??""}}function $t(e){return e.replace(/^\\\\\?\\UNC\\/i,"\\\\").replace(/^\\\\\?\\(?=[A-Za-z]:\\)/,"")}function be(e){if(T)return e.includes(".prefPane")?"prefPane":e.includes(".app/")?"app":"binary";if(P){let t=e.toLowerCase();return t.endsWith(".exe")&&(t.includes("program files")||t.includes("applications"))?"app":"binary"}return"binary"}function ve(e,t){return T?e.match(/(?<=\/)[^/]+(?=\.app\/)/)?.[0]:P?t.replace(/\.exe$/i,""):t}function wt(e){if(T){if(e.type==="prefPane")return{fileIcon:e.path?.replace(/(.+\.prefPane)(.+)/,"$1")??""};if(e.type==="app"||e.type==="aggregatedApp"){let t=ye(e.path,".app");if(t)return{fileIcon:t}}return"/System/Library/CoreServices/CoreTypes.bundle/Contents/Resources/ExecutableBinaryIcon.icns"}return P?e.type==="app"||e.type==="aggregatedApp"?{fileIcon:e.path}:"\u{1F5A5}\uFE0F":"\u2699\uFE0F"}function oe(e,t){let n=e==="restart"?"Restart":"Kill",r=e==="restart"?"The process could not be restarted. It may have already exited or require elevated privileges.":"The process could not be terminated. It may have already exited or require elevated privileges.";return T&&t?{title:`Failed to Force ${n} Process`,message:"Please ensure that touch ID/password prompt is enabled for sudo",helpUrl:"https://dev.to/siddhantkcode/enable-touch-id-authentication-for-sudo-on-macos-sonoma-14x-4d28"}:P&&t?{title:`Failed to Force ${n} Process`,message:"Administrative privileges may be required. Try running as administrator."}:{title:`Failed to ${n} Process`,message:r}}var lt,T,P,ur,k=Se(()=>{"use strict";lt=process.platform,T=lt==="darwin",P=lt==="win32",ur={LC_ALL:"en_US.UTF-8"}});async function os(e,...t){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let n=(0,ln.join)(dn.environment.assetsPath,"compiled_raycast_swift","swift");return await(0,un.chmod)(n,"755"),new Promise((r,o)=>{let a=[e];for(let y of t)try{a.push(JSON.stringify(y,(b,v)=>v===void 0?null:v))}catch(b){o(new j("Failed to serialize input to JSON: "+b.message));return}let c=(0,pn.spawn)(n,a),h=[],u=[];c.stdout?.setEncoding("utf8"),c.stderr?.setEncoding("utf8"),c.stdout?.on("data",y=>{h.push(y)}),c.stderr?.on("data",y=>{u.push(y)}),c.on("exit",y=>{if(y===0)try{let b=h.join("").trim();b.length!=0?r(JSON.parse(b)):r(null)}catch(b){let v=new j("Failed to deserialize result from JSON: "+b.message);v.stdout=h.join("").trim(),v.stderr=u.join("").trim(),o(v)}else{let b=new j(u.join("").trim()||h.join("").trim()||"Could not get any data");b.stdout=h.join("").trim(),b.stderr=u.join("").trim(),o(b)}}),c.on("error",y=>{o(y)})})}async function mn(e){return await os("getMacProcessMetrics",e)}var dn,ln,un,pn,j,fn=Se(()=>{dn=require("@raycast/api"),ln=require("path"),un=require("fs/promises"),pn=require("child_process");j=class extends Error{constructor(t){super(t),this.name="SwiftError"}}});var gn={};st(gn,{fetchMacProcessMetrics:()=>is});async function is(e){let t=new Map;if(!T||e.length===0)return t;try{let n=await mn(e);for(let r of n){if(!r||typeof r!="object")continue;let o=r;typeof o.pid!="number"||!Number.isInteger(o.pid)||t.set(o.pid,{pid:o.pid,memKiB:typeof o.memKiB=="number"?o.memKiB:void 0,responsiblePid:typeof o.responsiblePid=="number"?o.responsiblePid:void 0})}}catch{}return t}var hn=Se(()=>{"use strict";fn();k()});var Rs={};st(Rs,{default:()=>On});module.exports=cr(Rs);var i=require("@raycast/api"),kn=require("os"),w=require("react");var F=require("react"),dr=()=>{};function lr(e,t){let n=(0,F.useRef)(dr);(0,F.useEffect)(()=>{n.current=e},[e]),(0,F.useEffect)(()=>{if(t===null||(n.current(),!(t>0)))return;let o=Math.max(t,1e3),a=setInterval(()=>n.current(),o);return()=>clearInterval(a)},[t])}var it=lr;var $e=ar(require("pretty-bytes"));function we(e){return Number.isFinite(e)?`${e.toFixed(1)}%`:"0%"}function at(e){return!Number.isFinite(e)||e<=0?"0B":(0,$e.default)(e*1024,{binary:!0,space:!1})}function ct(e){return!Number.isFinite(e)||e<=0?"0B":(0,$e.default)(e*1024,{binary:!0,maximumFractionDigits:2})}function dt(e){if(!Number.isFinite(e)||e<0)return"0m";let t=Math.floor(e/60),n=Math.floor(t/1440),r=Math.floor(t%1440/60),o=t%60;return n>0?`${n}d ${r}h`:r>0?`${r}h ${o}m`:`${o}m`}k();k();var K="responsible:";function ie(e){return e.match(/^(.+?\.app)(?:\/|$)/)?.[1]}function mr(e,t){let n=new Set([e.id]),r=e;for(;;){let o=r.responsiblePid;if(o===void 0||o<=1||n.has(o))return r;let a=t.get(o);if(!a)return r;n.add(o),r=a}}function fr(e){let t=new Map(e.map(n=>[n.id,n]));return n=>{if(!n.path)return;let r=n.path.toLowerCase(),o=new Set([n.id]),a=n;for(;;){let c=t.get(a.pid);if(!c||o.has(c.id)||c.path.toLowerCase()!==r)return`${r}#${a.id}`;o.add(c.id),a=c}}}function gr(e){let t=new Map(e.map(n=>[n.id,n]));return n=>{let r=ie(n.path);if(r)return r;if(n.type==="prefPane")return;let o=mr(n,t),a=ie(o.path);if(a)return a;if(o.responsiblePid!==void 0&&o.responsiblePid>1)return`${K}${o.id}`}}function hr(e){return P?fr(e):gr(e)}function Sr(e,t){if(P)return t[0].processName;if(e.startsWith(K)){let n=Number(e.slice(K.length));return t.find(r=>r.id===n)?.processName??t[0].processName}return e.match(/([^/]+)\.app$/)?.[1]??e}function $r(e,t,n){let r=new Set(e.map(a=>a.id)),o=e.find(a=>!r.has(a.pid));if(P)return o??e[0];if(n.startsWith(K)){let a=Number(n.slice(K.length));return e.find(c=>c.id===a)??o??e[0]}return e.find(a=>a.processName===t)??e.find(a=>a.type==="app"&&!r.has(a.pid))??e.find(a=>a.type==="app")??o??e[0]}function wr(e,t){return ie(e.path)===t||/\.xpc(?:\/|$)/.test(e.path)}function Pr(e,t){let n=Sr(e,t),r=$r(t,n,e),o=t.filter(a=>a.id!==r.id);return{...r,cpu:t.reduce((a,c)=>a+c.cpu,0),mem:t.reduce((a,c)=>a+c.mem,0),type:"aggregatedApp",path:r.path||e,processName:r.processName||n,appName:n,childProcessCount:o.length,childProcessIds:o.map(a=>a.id),killChildProcessIds:!P&&ie(e)?o.filter(a=>wr(a,e)).map(a=>a.id):void 0,childProcesses:P?void 0:o,isNotResponding:t.some(a=>a.isNotResponding)||void 0,gpu:t.some(a=>a.gpu!==void 0)?Math.min(100,t.reduce((a,c)=>a+(c.gpu??0),0)):void 0}}function Pt(e){let t=new Map,n=[],r=hr(e);for(let o of e){let a=r(o);if(!a){n.push(o);continue}let c=t.get(a);c?c.push(o):t.set(a,[o])}return t.forEach((o,a)=>{n.push(o.length>1?Pr(a,o):o[0])}),n}var yt=10,yr=["Automatic","Delayed","Manual","Disabled","Other"],br=/^[0-9a-f]{64}$/;function G(e,t){return e.toLowerCase()===t.toLowerCase()}function bt(e){if(!e)return[];let t;try{t=JSON.parse(e)}catch{return[]}if(!Array.isArray(t))return[];let n=[];for(let r of t){if(!r||typeof r.name!="string"||r.name==="")continue;let o=r.name;n.some(a=>G(a.name,o))||n.push({name:o,displayName:typeof r.displayName=="string"&&r.displayName?r.displayName:o,restoreTo:yr.includes(r.restoreTo)?r.restoreTo:"Manual",...typeof r.pathHash=="string"&&br.test(r.pathHash)?{pathHash:r.pathHash}:{}})}return n}function vt(e,t,n){return e.find(o=>G(o.name,t.name))&&n==="Disabled"?e:[...e.filter(o=>!G(o.name,t.name)),t]}function Ae(e,t){return e.filter(n=>!G(n.name,t))}function At(e,t,n=new Set){return e.filter(r=>{if(n.has(r.name.toLowerCase()))return!0;let o=t.find(a=>G(a.name,r.name));return!o||o.exists&&o.startMode==="Disabled"})}function It(e,t){let n=t.trim().toLowerCase();return n===""||e.name.toLowerCase().includes(n)||e.displayName.toLowerCase().includes(n)}var Et=require("child_process"),Rt=require("process"),vr=3e3,Ar=2e3,U=1223,Ie=258,Tt="KILL_PROCESS_NAME";function D(e){return typeof e=="number"&&Number.isInteger(e)&&e>0}function Ce(e){if(e.length===0)throw new Error("A kill needs at least one process.");return e.map(t=>{let n=t.startedAt??"";if(!D(t.id)||!/^\d*$/.test(n))throw new Error("A kill needs valid process ids.");return`@{ id = ${t.id}; start = '${n}' }`}).join(", ")}function Ir(e){if(e.some(t=>!D(t)))throw new Error("A kill needs valid process ids.");return e.join(", ")}var xt=`
$ErrorActionPreference = 'SilentlyContinue'
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Table { @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CreationDate) }
`;function Cr(e){let t=e.name!==void 0;if(t&&e.name.trim()==="")throw new Error("A process name is required.");return`${xt}
$targets = @(${t?"":Ce(e.targets??[])})
$frozenIds = @(${Ir(e.notRespondingIds??[])})
$force = $${e.force?"true":"false"}
$tree = $${e.tree?"true":"false"}
$taskkill = Join-Path $env:SystemRoot 'System32\\taskkill.exe'

$table = Read-Table
$wanted = @{}
${t?`$name = $env:${Tt}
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
    $left = Wait-Exit ${vr}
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
  $left = Wait-Exit ${Ar}
}
Write-Result $left $forced
`}function Er(e){return`${xt}
$targets = @(${Ce(e)})
$byId = @{}
foreach ($process in (Read-Table)) { $byId[[int]$process.ProcessId] = $process }
$survivors = @()
foreach ($target in $targets) {
  $process = $byId[$target.id]
  if ($process -and ($target.start -eq '' -or (Get-Start $process) -eq $target.start)) { $survivors += @{ id = $target.id; start = $target.start } }
}
@{ found = $targets.Count; asked = @(); forced = $true; survivors = $survivors } | ConvertTo-Json -Compress -Depth 3
`}function Rr(e){return`$ErrorActionPreference = 'SilentlyContinue'
$arguments = @('/F')
foreach ($target in @(${Ce(e)})) {
  $process = Get-CimInstance Win32_Process -Filter "ProcessId = $($target.id)" -Property ProcessId,CreationDate
  if (-not $process) { continue }
  $start = if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
  if ($target.start -eq '' -or $start -eq $target.start) { $arguments += '/PID'; $arguments += [string]$target.id }
}
if ($arguments.Count -gt 1) { & (Join-Path $env:SystemRoot 'System32\\taskkill.exe') $arguments 2>&1 | Out-Null }
`}function Nt(e){return Buffer.from(e,"utf16le").toString("base64")}function Tr(e){return Ee(Rr(e))}function Ee(e,t){let r=`Start-Process -FilePath $powershell -ArgumentList '-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand','${Nt(e)}' -Verb RunAs -WindowStyle Hidden`;return`
try {
  $powershell = Join-Path $PSHOME 'powershell.exe'
  ${t===void 0?`${r} -Wait -ErrorAction Stop
  exit 0`:`$helper = ${r} -PassThru -ErrorAction Stop
  if (-not $helper.WaitForExit(${Math.max(1e3,Math.round(t))})) { exit ${Ie} }
  exit $helper.ExitCode`}
} catch {
  $code = 1
  $exception = $_.Exception
  while ($exception) {
    if ($exception.NativeErrorCode -eq ${U}) { $code = ${U} }
    $exception = $exception.InnerException
  }
  exit $code
}
`}function Ct(e){return e==null?[]:Array.isArray(e)?e:[e]}function Mt(e){let t;try{let c=e.trim();t=JSON.parse(c.charCodeAt(0)===65279?c.slice(1):c)}catch{throw new Error("The kill command did not report what it did.")}if(typeof t?.found!="number")throw new Error("The kill command did not report what it did.");let n=Ct(t.survivors).flatMap(c=>D(c?.id)?[{id:c.id,startedAt:String(c.start??"")}]:[]),r=t.forced===!0;if(t.found===0)return{outcome:"not-found",survivors:[],forced:!1};if(n.length===0)return{outcome:"killed",survivors:n,forced:r};let o=new Set(Ct(t.asked));return{outcome:!r&&n.some(c=>o.has(c.id))?"still-running":"access-denied",survivors:n,forced:r}}var O=(e,t)=>new Promise(n=>{(0,Et.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",Nt(e)],{windowsHide:!0,encoding:"utf8",env:t?{...process.env,...t}:process.env},(r,o)=>{n({exitCode:r?typeof r.code=="number"?r.code:1:0,stdout:o??""})})});async function ae(e,t=O){let n=e.name===void 0?void 0:{[Tt]:e.name},{stdout:r}=await t(Cr(e),n);return Mt(r)}async function _t(e,t=O){let{exitCode:n}=await t(Tr(e));if(n===U)return{outcome:"cancelled",survivors:e,forced:!0};if(n!==0)throw new Error("The administrator prompt could not be opened.");let{stdout:r}=await t(Er(e)),{survivors:o}=Mt(r);return{outcome:o.length===0?"killed":"access-denied",survivors:o,forced:!0}}var xr={win32:["system","registry","smss","csrss","wininit","winlogon","services","lsass","lsaiso","svchost"],darwin:["kernel_task","launchd","windowserver","loginwindow"]};function kt(e,t=Rt.platform){let n=e.trim().toLowerCase().replace(/\.exe$/,"");return(xr[t]??[]).includes(n)}var Dt=1,Nr=["prefPane","app","binary","aggregatedApp"];function Ot(e){return JSON.stringify({version:Dt,processes:e.map(t=>({id:t.id,pid:t.pid,cpu:t.cpu,mem:t.mem,type:t.type,path:t.path,processName:t.processName,appName:t.appName,responsiblePid:t.responsiblePid,gpu:t.gpu}))})}function W(e){return typeof e=="number"&&Number.isFinite(e)}function Wt(e){if(!e)return[];try{let t=JSON.parse(e);return t?.version!==Dt||!Array.isArray(t.processes)?[]:t.processes.flatMap(n=>{if(!n||!W(n.id)||!W(n.pid)||!W(n.cpu)||!W(n.mem)||typeof n.processName!="string"||n.processName===""||typeof n.path!="string"||!Nr.includes(n.type))return[];let r={id:n.id,pid:n.pid,cpu:n.cpu,mem:n.mem,type:n.type,path:n.path,processName:n.processName,appName:typeof n.appName=="string"?n.appName:void 0};return W(n.responsiblePid)&&n.responsiblePid>1&&(r.responsiblePid=n.responsiblePid),W(n.gpu)&&(r.gpu=n.gpu),[r]})}catch{return[]}}function Ft(e){return e==="cpu"||e==="memory"||e==="gpu"}var H={viewportHeight:367,rowHeight:38,sectionHeaderHeight:32,loadMoreThreshold:80},Mr=Math.ceil((H.viewportHeight-H.sectionHeaderHeight)/H.rowHeight),M=Mr+Math.ceil(H.loadMoreThreshold/H.rowHeight),_r=["app","aggregatedApp"];function Re(e){return _r.includes(e.type)}function kr(e){return(t,n)=>{let r=n.cpu-t.cpu||n.mem-t.mem;return(e==="memory"?n.mem-t.mem||n.cpu-t.cpu:e==="gpu"&&(n.gpu??0)-(t.gpu??0)||r)||t.processName.localeCompare(n.processName)||t.id-n.id}}function Lt(e,t,n){return e.processName.toLowerCase().includes(t)||n.searchInPaths&&e.path.toLowerCase().includes(t)||n.searchInPid&&e.id.toString().includes(t)?!0:e.type==="aggregatedApp"&&(e.appName?.toLowerCase().includes(t)??!1)}function Dr(e,t,n){return Lt(e,t,n)?[e]:(e.childProcesses??[]).filter(r=>Lt(r,t,n))}function Bt(e,t){let n=t.query.toLowerCase(),r=n===""?[...e]:e.flatMap(a=>Dr(a,n,t)),o=kr(t.sortBy);return r.sort((a,c)=>t.prioritizeApps&&Re(a)!==Re(c)?Re(a)?-1:1:o(a,c))}function Kt(e,t,n){let r=e.slice(0,t),o=n?e.slice(t).find(n):void 0;return{items:o===void 0?r:[...r,o],hasMore:e.length>t}}function Gt(e){let t=e.filter(n=>n.isNotResponding);return t.length===0?{notResponding:t,others:e}:{notResponding:t,others:e.filter(n=>!n.isNotResponding)}}function Ut(e){return e!=="background"}var Or=/^Request timeout after \d+ms$/,Ht=Symbol.for("kill-process.ignore-request-timeouts");function Wr(e){if(typeof e!="object"||e===null)return!1;let{message:t}=e;return typeof t=="string"&&Or.test(t)}function Vt(e=process){if(e[Ht])return;e[Ht]=!0;let t=e.emit;e.emit=function(n,...r){return n==="unhandledRejection"&&Wr(r[0])?(console.warn("Raycast answered a request late; waiting for the next refresh."),!0):t.call(this,n,...r)}}var jt=require("crypto");var zt="KILL_PROCESS_SERVICE",Lr=15e3,Fr={stop:45e3,disable:45e3,enable:75e3},Br=16,A={gone:31,changed:32,neededByOthers:33,configFailed:34,stopRefused:35,alreadyEnabled:36,startFailed:37,failed:39},V=/^[A-Za-z0-9 _.$+()-]{1,256}$/,Kr=/^[0-9a-f]{64}$/,qt=String.raw`
function Test-PartOfWindows([string]$commandLine) {
  try {
    $text = [Environment]::ExpandEnvironmentVariables($commandLine).Trim()
    if ($text.StartsWith('\??\')) { $text = $text.Substring(4) }
    if ($text.StartsWith('"')) {
      $end = $text.IndexOf('"', 1)
      if ($end -lt 2) { return $true }
      $file = $text.Substring(1, $end - 1)
    } else {
      $at = $text.IndexOf('.exe', [StringComparison]::OrdinalIgnoreCase)
      if ($at -lt 1) { return $true }
      $file = $text.Substring(0, $at + 4)
    }
    if ($file -notmatch '^[A-Za-z]:\\') { return $true }
    $full = [System.IO.Path]::GetFullPath($file)
    $root = [System.IO.Path]::GetFullPath($env:SystemRoot).TrimEnd('\') + '\'
    return $full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)
  } catch { return $true }
}
`;function Jt(e){return(0,jt.createHash)("sha256").update(e,"utf8").digest("hex")}function xe(e,t,n=new Map){let r=[],o=e;for(;D(o)&&!r.includes(o)&&r.length<Br;){r.push(o);let a=t.get(o);if(a===void 0)break;let c=n.get(o),h=n.get(a);if(c&&h&&BigInt(h)>BigInt(c))break;o=a}return r}function Xt(e,t){switch(String(e??"").toLowerCase()){case"auto":case"automatic":return t===!0?"Delayed":"Automatic";case"manual":return"Manual";case"disabled":return"Disabled";default:return"Other"}}function Te(e){return e==null?[]:Array.isArray(e)?e:[e]}function Gr(e){if(e.length===0||e.some(n=>!D(n)))throw new Error("A service lookup needs valid process ids.");let t=e.map(n=>`ProcessId = ${n}`).join(" OR ");return`
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false } catch { }
${qt}
$services = @(Get-CimInstance Win32_Service -Filter '${t}' -Property Name,DisplayName,ProcessId,StartMode,State,ServiceType,PathName,DelayedAutoStart |
  ForEach-Object {
    $start = ''
    try {
      $process = Get-CimInstance Win32_Process -Filter "ProcessId = $([int]$_.ProcessId)" -Property ProcessId,CreationDate
      if ($process.CreationDate) { $start = [string]$process.CreationDate.ToUniversalTime().Ticks }
    } catch { }
    $dependents = @()
    if ($_.Name -match '${V.source}') {
      try { $dependents = @((Get-Service -Name $_.Name).DependentServices | Where-Object { [string]$_.Status -ne 'Stopped' } | ForEach-Object { [string]$_.DisplayName }) } catch { }
    }
    @{
      name = $_.Name
      displayName = $_.DisplayName
      pid = $_.ProcessId
      start = $start
      startMode = $_.StartMode
      delayed = $_.DelayedAutoStart
      state = $_.State
      type = $_.ServiceType
      path = $_.PathName
      windows = (Test-PartOfWindows ([string]$_.PathName))
      dependents = $dependents
    }
  })
@{ services = $services } | ConvertTo-Json -Compress -Depth 4
`}function Yt(e){let t=e.trim();return JSON.parse(t.charCodeAt(0)===65279?t.slice(1):t)}function Ur(e){let t;try{t=Yt(e)}catch{throw new Error("Windows did not answer the question about services.")}return Te(t.services).flatMap(n=>typeof n?.name=="string"&&n.name!==""?[{name:n.name,displayName:n.displayName||n.name,processId:typeof n.pid=="number"?n.pid:0,processStartedAt:n.start==null?"":String(n.start),startMode:Xt(n.startMode,n.delayed),isRunning:String(n.state).toLowerCase()!=="stopped",hasOwnProcess:String(n.type).toLowerCase()==="own process",path:n.path??"",isPartOfWindows:n.windows!==!1,runningDependents:Te(n.dependents).filter(r=>typeof r=="string"&&r!=="")}]:[])}function Hr(e,t,n=new Map){for(let r of t){let o=n.get(r),a=e.filter(c=>c.processId===r&&c.isRunning&&!(o&&c.processStartedAt&&o!==c.processStartedAt));if(a.length>0)return a.length===1?a[0]:{...a[0],hasOwnProcess:!1}}}async function Ne(e,t=new Map,n=O){if(e.length===0)return;let{stdout:r}=await n(Gr(e));return Hr(Ur(r),e,t)}function Me(e){return e.hasOwnProcess?e.path===""||e.isPartOfWindows?"part-of-windows":V.test(e.name)?e.runningDependents.length>0?"needed-by-others":"allowed":"unsupported-name":"shared-process"}var Vr={Automatic:"auto",Delayed:"delayed-auto",Manual:"demand",Disabled:"disabled",Other:void 0};function Zt(e){return e==="Disabled"||e==="Other"?"Manual":e}function jr(e,t,n="Automatic"){if(!V.test(e.name))throw new Error("This service name cannot be used in a command.");if(e.pathHash!==void 0&&!Kr.test(e.pathHash))throw new Error("This service cannot be identified.");let r=u=>`& (Join-Path $env:SystemRoot 'System32\\sc.exe') config $name start= ${Vr[u]??"demand"} | Out-Null
  if ($LASTEXITCODE -ne 0) { exit ${A.configFailed} }`,o=`try { Stop-Service -Name $name -NoWait } catch { exit ${A.stopRefused} }`,a=`if (@((Get-Service -Name $name).DependentServices | Where-Object { [string]$_.Status -ne 'Stopped' }).Count -gt 0) { exit ${A.neededByOthers} }`,c=t==="stop"?[a,o]:t==="disable"?[a,r("Disabled"),o]:[`if ([string]$service.StartMode -ne 'Disabled') { exit ${A.alreadyEnabled} }`,r(Zt(n)),`try { Start-Service -Name $name } catch { exit ${A.startFailed} }`],h=e.pathHash?`
  $sha = New-Object System.Security.Cryptography.SHA256Managed
  $hash = -join ($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes([string]$service.PathName)) | ForEach-Object { $_.ToString('x2') })
  if ($hash -ne '${e.pathHash}') { exit ${A.changed} }`:"";return`$ErrorActionPreference = 'Stop'
${qt}
try {
  $name = '${e.name}'
  $service = Get-CimInstance Win32_Service -Filter ('Name = ''' + $name + '''') -Property Name,ServiceType,PathName,StartMode
  if (-not $service) { exit ${A.gone} }${h}
  if ([string]$service.ServiceType -ne 'Own Process' -or (Test-PartOfWindows ([string]$service.PathName))) { exit ${A.changed} }
  ${c.join(`
  `)}
  exit 0
} catch { exit ${A.failed} }
`}function zr(e=0){return`
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false } catch { }
$names = @(([string]$env:${zt}).Split('|') | Where-Object { $_ -match '${V.source}' })
function Read-Service([string]$name) {
  $service = Get-CimInstance Win32_Service -Filter ("Name = '" + $name + "'") -Property Name,State,StartMode,DelayedAutoStart
  if (-not $service) { return @{ name = $name; exists = $false } }
  @{ name = $name; exists = $true; state = [string]$service.State; startMode = [string]$service.StartMode; delayed = ($service.DelayedAutoStart -eq $true) }
}
$deadline = (Get-Date).AddMilliseconds(${Math.max(0,Math.round(e))})
while ($names.Count -gt 0 -and (Get-Date) -lt $deadline) {
  $first = Read-Service $names[0]
  if (-not $first.exists -or $first.state -eq 'Stopped') { break }
  Start-Sleep -Milliseconds 300
}
@{ services = @($names | ForEach-Object { Read-Service $_ }) } | ConvertTo-Json -Compress -Depth 3
`}function qr(e){let t;try{t=Yt(e)}catch{throw new Error("Windows did not report the state of the service.")}if(typeof t!="object"||t===null||!("services"in t))throw new Error("Windows did not report the state of the service.");return Te(t.services).flatMap(n=>typeof n?.name=="string"&&n.name!==""?[{name:n.name,exists:n.exists===!0,startMode:Xt(n.startMode,n.delayed),isRunning:n.exists===!0&&String(n.state).toLowerCase()!=="stopped"}]:[])}async function _e(e,t=0,n=O){let r=e.filter(a=>V.test(a));if(r.length===0)return[];let{stdout:o}=await n(zr(t),{[zt]:r.join("|")});return qr(o)}var Jr={[A.gone]:"gone",[A.changed]:"changed",[A.neededByOthers]:"needed-by-others",[A.alreadyEnabled]:"already-enabled"},Xr=new Set([0,A.configFailed,A.stopRefused,A.startFailed,A.failed,Ie]);async function Qt(e,t,n="Automatic",r=O){let o=jr(e,t,n),{exitCode:a}=await r(Ee(o,Fr[t]));if(a===U)return{outcome:"cancelled"};let c=Jr[a];if(c)return{outcome:"refused",reason:c};if(!Xr.has(a))throw new Error("The administrator prompt could not be opened.");let h=a===0&&t!=="enable"?Lr:0,[u]=await _e([e.name],h,r);if(!u)throw new Error("Windows did not report the state of the service.");return u.exists?{outcome:(t==="stop"?!u.isRunning:t==="disable"?u.startMode==="Disabled":u.startMode===Zt(n))?"done":"unchanged",startMode:u.startMode,isRunning:u.isRunning}:{outcome:"refused",reason:"gone"}}var z=require("child_process"),wn=require("fs"),Pn=require("fs/promises"),yn=require("path");k();var rn=require("child_process"),sn=require("os");k();var Yr={maxBuffer:20*1024*1024,windowsHide:!0},Zr=new Set(["dwm"]),Qr=`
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
`;function es(e={}){let t=Math.round(e.baselineMs??0),n=t>0?`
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
${Qr}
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
`}function ce(e){return e==null?[]:Array.isArray(e)?e:[e]}function ts(e){return e.charCodeAt(0)===65279?e.slice(1):e}function en(e){return e.replace(/\.[^.]*$/,"")||e}function tn(e){let t=Number(e);return e===void 0||e===""||!Number.isFinite(t)?void 0:t/1e4}function ns(e){let t=JSON.parse(ts(e).trim()),n=[],r=new Map;for(let u of ce(t.p)){if(typeof u?.pid!="number"||!u.name)continue;let y=en(u.name);r.set(u.pid,y),n.push({id:u.pid,parentId:u.ppid??0,name:y,mem:Math.round((u.mem??0)/1024),path:$t(u.path??""),cpuTime:u.time??0,startedAt:String(u.start??"")})}let o=new Set,a=new Set;for(let u of ce(t.w)){let[y,b]=String(u).split(":"),v=Number(y);!Number.isInteger(v)||!r.has(v)||(o.add(v),b==="1"&&!Zr.has((r.get(v)??"").toLowerCase())&&a.add(v))}let c={takenAt:tn(t.t)??Date.now(),processes:n,windowProcessIds:o,notRespondingProcessIds:a,gpu:nn(t.g),gpuBaseline:nn(t.gb)},h=tn(t.b?.t);return t.b&&h!==void 0&&(c.baseline={takenAt:h,processes:ce(t.b.p).flatMap(u=>typeof u?.pid=="number"&&u.name?[{id:u.pid,name:en(u.name),cpuTime:u.time??0,startedAt:String(u.start??"")}]:[])}),c}function nn(e){let t=Number(e?.t);if(!e||!Number.isFinite(t)||t<=0)return;let n=new Map;for(let r of ce(e.e)){let o=String(r).lastIndexOf("|"),a=Number(String(r).slice(o+1));o>0&&Number.isFinite(a)&&n.set(String(r).slice(0,o),a)}return{takenAt:t,engines:n}}function on(){let e;return{update(t){let n=new Map,r=e?t.takenAt-e.takenAt:0;if(e&&r>0)for(let[o,a]of t.engines){let c=Number(o.match(/^pid_(\d+)_/)?.[1]),h=e.engines.get(o)??0;if(!Number.isInteger(c)||a<h)continue;let u=Math.min(100,Math.round((a-h)/r*1e3)/10);u>(n.get(c)??0)&&n.set(c,u)}return e=t,n}}}function rs(e,t){return e.startedAt||t.startedAt?e.startedAt===t.startedAt:e.name===t.name}function an(e=(0,sn.cpus)().length){let t,n=Math.max(1,e);return{update(r){let o={takenAt:r.takenAt,timeByProcess:new Map(r.processes.map(h=>[h.id,{name:h.name,cpuTime:h.cpuTime,startedAt:h.startedAt}]))},a=new Map,c=t?o.takenAt-t.takenAt:0;if(t&&c>0){let h=c*1e4*n;for(let[u,y]of o.timeByProcess){let b=t.timeByProcess.get(u);if(!b||!rs(b,y)||y.cpuTime<b.cpuTime){a.set(u,0);continue}let v=(y.cpuTime-b.cpuTime)/h*100;a.set(u,Math.min(100,Math.round(v*10)/10))}}return t=o,a},hasBaseline(){return t!==void 0}}}function ss(e){return Buffer.from(e,"utf16le").toString("base64")}function cn(e={}){let t=["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand"];return new Promise((n,r)=>{(0,rn.execFile)("powershell",[...t,ss(es(e))],{...Yr,encoding:"utf8"},(o,a)=>{if(o){r(o);return}try{n(ns(a))}catch{r(new Error("Could not read the process list returned by PowerShell."))}})})}var De={maxBuffer:10*1024*1024},as=250,cs=5e3;function q(e){return new Promise((t,n)=>{(0,z.exec)(e,De,r=>{if(r){n(r);return}t()})})}function ds(e){return new Promise((t,n)=>{let r=e.env?{...De,env:{...process.env,...e.env}}:De;(0,z.execFile)(e.executable,e.args,r,(o,a)=>{if(o){n(o);return}t(a)})})}function ls(){return new Promise(e=>{setTimeout(e,as)})}async function us(e){try{return await q(ht(e)),!0}catch{return!1}}async function ps(e){let t=Date.now()+cs,n=new Set((Array.isArray(e)?e:[e]).filter(r=>Number.isInteger(r)&&r>0));for(;n.size>0&&Date.now()<t;){let r=await Promise.all([...n].map(async o=>await us(o)?o:null));if(n=new Set(r.filter(o=>o!==null)),n.size===0)return;await ls()}if(n.size!==0)throw new Error("The process did not fully exit before restart.")}async function bn(e){let t=B(e);if(!t)throw new Error("The selected process cannot be restarted because its launch path is unavailable.");try{await(0,Pn.access)(t,wn.constants.F_OK)}catch{throw new Error("The selected process cannot be restarted because its launch path no longer exists.")}}var ke=an(),Sn=on(),ms=250;function fs(e,t,n){return e.processes.map(r=>{let o=be(r.path),a={id:r.id,pid:r.parentId,cpu:t.get(r.id)??0,mem:r.mem,type:o,path:r.path,processName:r.name,appName:o==="app"?ve(r.path,r.name):void 0};return r.startedAt&&(a.startedAt=r.startedAt),e.notRespondingProcessIds.has(r.id)&&(a.isNotResponding=!0),n&&(a.gpu=n.get(r.id)??0),a})}function gs(e,t){return t.size===0?e:e.map(n=>{let r=t.get(n.id);if(!r)return n;let o={...n,mem:typeof r.memKiB=="number"&&Number.isFinite(r.memKiB)&&r.memKiB>0?r.memKiB:n.mem};return typeof r.responsiblePid=="number"&&Number.isInteger(r.responsiblePid)&&r.responsiblePid>1&&(o.responsiblePid=r.responsiblePid),o})}async function vn(){if(P){let r=await cn({baselineMs:ke.hasBaseline()?void 0:ms});r.baseline&&ke.update(r.baseline),r.gpuBaseline&&Sn.update(r.gpuBaseline);let o=r.gpu?Sn.update(r.gpu):void 0;return fs(r,ke.update(r),o)}let n=(await ds(ut())).split(`
`).map(St).filter(Boolean).filter(r=>r?.processName).map(r=>{let o=r.path||"",a=r.processName||"",c=be(o);return{id:r.id||0,pid:r.pid||0,cpu:r.cpu||0,mem:r.mem||0,type:c,path:o,processName:a,appName:c==="app"?ve(o,a):void 0}}).filter(r=>r.processName!=="");if(T&&n.length>0){let{fetchMacProcessMetrics:r}=await Promise.resolve().then(()=>(hn(),gn)),o=await r(n.map(a=>a.id));return gs(n,o)}return n}async function hs(e,t=!1){await q(pt(e,t))}async function Ss(e,t=!1){await q(ft(e,t))}async function An(e,t=!1,n=!0){await q(mt(e,t,n))}function In(e){return e.type!=="aggregatedApp"||e.killChildProcessIds===void 0}function J(e){return e.type!=="aggregatedApp"?[]:e.killChildProcessIds??e.childProcessIds??[]}function Cn(e,t){let n=new Set,r=o=>{Number.isInteger(o)&&o>0&&n.add(o)};r(e.id);for(let o of J(e))r(o);for(let o of t)r(o.id);return[...n]}function Oe(e,t){return[e.id,...J(e)].map(r=>({id:r,startedAt:t.get(r)??""}))}async function En(e,t,n=!1){return P?ae({targets:t,force:n,tree:e.type==="aggregatedApp",notRespondingIds:e.isNotResponding?t.map(r=>r.id):[]}):(e.type==="aggregatedApp"?await An(Cn(e,t),n,In(e)):await hs(e.id,n),{outcome:"killed",survivors:[],forced:n})}async function Rn(e,t=!1){return P?ae({name:e,force:t}):(await Ss(e,t),{outcome:"killed",survivors:[],forced:t})}async function Tn(e){return _t(e)}function $s(e){let t=yn.win32.dirname(e),n=`
$ErrorActionPreference = 'Stop'
$directory = $env:KILL_PROCESS_LAUNCH_DIRECTORY -replace '([\\[\\]*?\`])', '\`$1'
if ($directory) {
  Start-Process -FilePath $env:KILL_PROCESS_LAUNCH_PATH -WorkingDirectory $directory
} else {
  Start-Process -FilePath $env:KILL_PROCESS_LAUNCH_PATH
}
`,r={...globalThis.process.env,KILL_PROCESS_LAUNCH_PATH:e,KILL_PROCESS_LAUNCH_DIRECTORY:t==="."||t===e?"":t};return new Promise((o,a)=>{(0,z.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",Buffer.from(n,"utf16le").toString("base64")],{windowsHide:!0,env:r},c=>c?a(new Error("The process was ended, but it could not be started again.")):o())})}async function $n(e){if(!_(e))throw new Error("The selected process cannot be restarted because its launch path is unavailable.");if(await bn(e),P){await $s(B(e));return}let t=gt(e);if(!t)throw new Error("The selected process does not have a supported restart command on this platform.");await q(t)}async function xn(e,t,n=!1){if(!_(e))throw new Error("The selected process cannot be restarted because its launch path is unavailable.");if(await bn(e),P){let{outcome:o}=await ae({targets:t,force:n,tree:!0,notRespondingIds:e.isNotResponding?t.map(a=>a.id):[]});if(o==="still-running")throw new Error("It was asked to close and is still running. Use Force Restart to end it.");if(o==="access-denied")throw new Error("Windows did not allow it to be ended. Administrator rights are needed.");await $n(e);return}let r=Cn(e,t);try{await An(r,n,In(e))}catch(o){let a=oe("restart",n),c=o instanceof Error?o.message:"Unknown error",h=a.message?`${a.message}: ${c}`:c;throw new Error(h)}await ps(r),await $n(e)}var $=require("react/jsx-runtime");Vt();var We="kill-process.app-grouping-enabled",Nn="kill-process.disabled-services",ws="kill-process.sort-by",Mn="cpu",Ps=!0,ys=e=>e==null?null:e===!0||e==="true"||e===1||e==="1"?!0:e===!1||e==="false"||e===0||e==="0"?!1:null,Le=vs(),Dn="processes",bs=1e4;function vs(){if(P)try{return new i.Cache}catch{return}}function As(){try{return Wt(Le?.get(Dn))}catch{return[]}}var Is=P?"Windows depends on this process. Ending it can crash the system or sign you out, and unsaved work will be lost.":"macOS depends on this process. Ending it can crash the system or log you out, and unsaved work will be lost.",Cs=4e3,Es={gone:"The service no longer exists.",changed:"It is no longer the service that was confirmed, or no longer one that can be changed from here.","needed-by-others":"Other running services depend on it.","already-enabled":"It was enabled again by other means."},_n={stop:{now:"Stop",ing:"Stopping",done:"Stopped"},disable:{now:"Disable",ing:"Disabling",done:"Disabled"},enable:{now:"Enable",ing:"Enabling",done:"Enabled"}};async function C(e){try{return await(0,i.showToast)(e)}catch{return}}function On(){let e=Ut(i.environment.launchType),[t,n]=(0,w.useState)(()=>e?As():[]),[r,o]=(0,w.useState)(()=>t.length>0),a=(0,w.useRef)(r),c=(0,w.useRef)(0),[h,u]=(0,w.useState)(),[y,b]=(0,w.useState)(e),[v,Wn]=(0,w.useState)(""),[Ln,X]=(0,w.useState)(M),x=(0,i.getPreferenceValues)(),Fe=x.shouldSearchInPaths,Be=x.shouldSearchInPid,Ke=x.shouldPrioritizeAppsWhenFiltering,Fn=x.shouldShowPID,Bn=x.shouldShowPath,Kn=+x.refreshDuration,Gn=x.closeWindowAfterKill,de=x.clearSearchBarAfterKill,Un=x.goToRootAfterKill,Hn=x.skipConfirmation,[Ge,Vn]=(0,w.useState)(Mn),[Y,le]=(0,w.useState)(Ps),Z=(0,w.useRef)(!1),Ue=(0,w.useRef)(Promise.resolve()),He=(0,w.useRef)(new Set),Ve=(0,w.useRef)(null),[jn,zn]=(0,w.useState)([]),ue=(0,w.useRef)(0),Q=(0,w.useRef)(!1);(0,w.useEffect)(()=>{(async()=>{let d=await i.LocalStorage.getItem(We);if(typeof d=="boolean"){le(d);return}let l=ys(d);l!=null&&(le(l),await i.LocalStorage.setItem(We,l))})()},[]);let je=async()=>{let s=await i.LocalStorage.getItem(Nn);return bt(typeof s=="string"?s:void 0)},ee=s=>{let d=Ue.current.then(async()=>{let l;try{let f=await je();l=s(f),JSON.stringify(l)!==JSON.stringify(f)&&await i.LocalStorage.setItem(Nn,JSON.stringify(l))}catch{throw new Error("The list of disabled services could not be stored, so nothing was changed.")}return zn(f=>JSON.stringify(f)===JSON.stringify(l)?f:l),l});return Ue.current=d.catch(()=>{}),d};(0,w.useEffect)(()=>{if(!P)return;(async()=>{let d=await je();if(d.length===0)return;let l=await _e(d.map(f=>f.name)).catch(()=>[]);await ee(f=>At(f,l,He.current))})().catch(()=>{})},[]);let qn=async()=>{let s=ue.current,d=await vn();if(s!==ue.current){Q.current=!0;return}if(a.current=!1,n(d),o(!1),Le&&Date.now()-c.current>=bs){c.current=Date.now();try{Le.set(Dn,Ot(d))}catch{}}},te=(s=!1)=>{if(Z.current){s&&(0,i.showToast)({title:"Refresh already in progress",style:i.Toast.Style.Animated});return}Z.current=!0,qn().then(()=>u(void 0)).catch(d=>{console.error("Failed to fetch processes:",d);let l=d instanceof Error?d.message:"Unknown error";u(l),a.current&&(a.current=!1,n([]),o(!1)),s&&(0,i.showToast)({title:"Failed to fetch processes",style:i.Toast.Style.Failure,message:l})}).finally(()=>{Z.current=!1,b(!1),Q.current&&(Q.current=!1,te())})},ne=(s=!1)=>{ue.current+=1,s&&(Z.current?Q.current=!0:te())};it(te,e?Kn:null);let pe=(0,w.useMemo)(()=>Y?Pt(t):t,[t,Y]),ze=(0,w.useMemo)(()=>Bt(pe,{query:v,sortBy:Ge,searchInPaths:Fe,searchInPid:Be,prioritizeApps:Ke}),[pe,v,Ge,Fe,Be,Ke]),{notResponding:qe,others:Jn}=(0,w.useMemo)(()=>Gt(ze),[ze]),E=(0,w.useMemo)(()=>({startedAtById:new Map(t.map(s=>[s.id,s.startedAt])),nameById:new Map(t.map(s=>[s.id,s.processName])),parentById:new Map(t.map(s=>[s.id,s.pid])),pathById:new Map(t.map(s=>[s.id,s.path]))}),[t]),Je=Kt(Jn,Ln,s=>String(s.id)===Ve.current),Xe=jn.filter(s=>It(s,v)).slice(0,yt),Xn=s=>wt(s),Yn=s=>{let d=oe("kill",s);s&&d.helpUrl?(0,i.confirmAlert)({title:d.title,message:d.message,primaryAction:{title:"Open Help",onAction:()=>(0,i.open)(d.helpUrl)}}):(0,i.showToast)({title:d.title,message:d.message,style:i.Toast.Style.Failure})},Ye=(s,d)=>{(0,i.showToast)({title:`Failed to Restart ${s}`,message:d instanceof Error?d.message:"Unknown error",style:i.Toast.Style.Failure})},Zn=()=>{Gn&&(0,i.closeMainWindow)(),Un&&(0,i.popToRoot)({clearSearchBar:de}),de&&(0,i.clearSearchBar)({forceScrollToTop:!0})},Ze=s=>[s.processName,...J(s).flatMap(d=>E.nameById.get(d)??[])],me=async(s,d,l,f)=>d.some(p=>kt(p))?(0,i.confirmAlert)({title:s,message:Is,icon:{source:i.Icon.Warning,tintColor:i.Color.Red},primaryAction:{title:f,style:i.Alert.ActionStyle.Destructive}}):Hn||(0,i.confirmAlert)({title:s,message:l,rememberUserChoice:!0}),re=async(s,d,l)=>{let f=await C({title:`Killing ${s.subject}`,style:i.Toast.Style.Animated}),p=(m,S,I,R)=>{if(!f){C({style:m,title:S,message:I,primaryAction:R});return}f.style=m,f.title=S,f.message=I,f.primaryAction=R},g=s.isPlural?"Are":"Is";try{let m=l?await Tn(l):await s.kill(d);if(m.outcome==="killed"||m.outcome==="not-found"){ne(),p(i.Toast.Style.Success,m.outcome==="killed"?`Killed ${s.subject}`:`${s.subject} ${g} No Longer Running`),s.removeRows();let S=m.outcome==="killed"?await s.startedByService?.lookup:void 0;if(S?.isRunning&&Me(S)==="allowed"){let{process:I}=s.startedByService;p(i.Toast.Style.Success,`Killed ${s.subject}`,`It was started by the service ${S.displayName}, which may start it again.`,{title:"Stop Service",onAction:()=>ge(I,"stop",S)}),de&&(0,i.clearSearchBar)({forceScrollToTop:!0});return}Zn();return}m.outcome==="still-running"?p(i.Toast.Style.Failure,`${s.subject} ${g} Still Running`,"It was asked to close and did not. It may be waiting for you to save your work.",{title:"Force Kill",onAction:()=>re(s,!0)}):m.outcome==="cancelled"?p(i.Toast.Style.Failure,`Canceled Killing ${s.subject}`,"Administrator access was not granted."):l?p(i.Toast.Style.Failure,`${s.subject} ${g} Protected`,"Windows does not let this be ended, even by an administrator."):p(i.Toast.Style.Failure,`Failed to Kill ${s.subject}`,"Windows did not allow it. Administrator rights are needed.",{title:"Retry as Administrator",onAction:()=>re(s,!0,m.survivors)})}catch{await f?.hide().catch(()=>{}),Yn(d)}},Qe=async(s,d=!1)=>{let l=Oe(s,E.startedAtById),f=Ze(s),p=s.processName==="-"?`process ${s.id}`:s.processName,g=J(s).length,m=g>0?`This ends ${p} and its ${g} other ${g===1?"process":"processes"}.`:`This ends ${p} (process ID ${s.id}).`,S=`${d?"Force ":""}Kill ${p}?`;if(!await me(S,f,m,"Kill Anyway")){C({title:`Canceled Killing ${p}`,style:i.Toast.Style.Failure});return}let I=new Set(l.map(N=>N.id)),R=et(s);await re({subject:p,isPlural:!1,kill:N=>En(s,l,N),removeRows:()=>n(N=>N.filter(L=>!I.has(L.id))),startedByService:R?{process:s,lookup:Promise.race([Ne(R.slice(1),E.startedAtById).catch(()=>{}),new Promise(N=>setTimeout(()=>N(void 0),Cs))])}:void 0},d)},et=s=>{if(!P)return;let d=xe(s.id,E.parentById,E.startedAtById),l=d.findIndex(I=>E.nameById.get(I)?.toLowerCase()==="services");if(l<1)return;let f=d[l-1],p=(E.pathById.get(f)??"").toLowerCase(),g=(E.pathById.get(d[l])??"").toLowerCase(),m=g.endsWith("\\system32\\services.exe")?g.slice(0,-21):void 0,S=m?p.startsWith(m):/^[a-z]:\\windows\\/.test(p);if(!(E.nameById.get(f)?.toLowerCase()==="svchost"||S))return d.slice(0,l)},fe=async(s,d)=>{let l=_n[d],f=await C({title:`${l.ing} ${s.displayName}`,style:i.Toast.Style.Animated}),p=(m,S,I,R)=>{if(!f){C({style:m,title:S,message:I,primaryAction:R});return}f.style=m,f.title=S,f.message=I,f.primaryAction=R},g=()=>ee(m=>Ae(m,s.name));He.current.add(s.name.toLowerCase());try{let m=s.startMode;if(d==="disable"){let R={name:s.name,displayName:s.displayName,restoreTo:s.startMode,pathHash:s.pathHash};m=(await ee(L=>vt(L,R,s.startMode))).find(L=>L.name.toLowerCase()===s.name.toLowerCase())?.restoreTo??m}let S=await Qt({name:s.name,pathHash:s.pathHash},d,m),I="startMode"in S&&S.startMode==="Disabled";if(d==="disable"&&!I&&s.startMode!=="Disabled"&&await g().catch(()=>{}),S.outcome==="cancelled"){p(i.Toast.Style.Failure,`Canceled ${l.ing} ${s.displayName}`,"Administrator access was not granted.");return}if(S.outcome==="refused"){d==="enable"&&(S.reason==="gone"||S.reason==="already-enabled")&&await g().catch(()=>{}),p(i.Toast.Style.Failure,`Did Not ${l.now} ${s.displayName}`,`${Es[S.reason]} Nothing was changed.`),ne(!0);return}if(S.outcome==="unchanged"){p(i.Toast.Style.Failure,`Failed to ${l.now} ${s.displayName}`,"Windows did not allow it.");return}d==="disable"?p(i.Toast.Style.Success,`Disabled ${s.displayName}`,S.isRunning?"Windows has not stopped it yet, so it may run until the next restart. Enable it again under Disabled Services.":"Enable it again under Disabled Services.",{title:"Enable Again",onAction:()=>fe({...s,startMode:m},"enable")}):d==="enable"?(await g().catch(()=>{}),p(i.Toast.Style.Success,`Enabled ${s.displayName}`,S.isRunning?void 0:"It is set up as before, but it did not start now.")):p(i.Toast.Style.Success,`Stopped ${s.displayName}`),ne(!0)}catch(m){p(i.Toast.Style.Failure,`Failed to ${l.now} ${s.displayName}`,m instanceof Error?m.message:void 0)}},ge=async(s,d,l)=>{let f=s.processName,p=_n[d],g=l;if(!g){let R=await C({title:"Looking for the Service",style:i.Toast.Style.Animated});try{g=await Ne(xe(s.id,E.parentById,E.startedAtById),E.startedAtById)}catch{g=void 0}await R?.hide().catch(()=>{})}if(!g){C({title:`${f} Is Not Run by a Service`,style:i.Toast.Style.Failure});return}let m=Me(g);if(m!=="allowed"){C({title:`Cannot ${p.now} ${g.displayName}`,message:m==="part-of-windows"?"It is part of Windows.":m==="shared-process"?"It shares its process with other Windows services.":m==="needed-by-others"?`These running services depend on it: ${g.runningDependents.join(", ")}.`:"Its name cannot be used in a command.",style:i.Toast.Style.Failure});return}let S=d==="stop"?"Stopping it asks Windows to end the service. It stays off until something starts it again or Windows restarts.":"Disabling it asks Windows to end the service and not to start it again, until you enable it under Disabled Services.";if(!await(0,i.confirmAlert)({title:`${p.now} ${g.displayName}?`,message:`${f} is run by the Windows service ${g.name}. ${S}`,icon:{source:i.Icon.Warning,tintColor:i.Color.Orange},primaryAction:{title:`${p.now} Service`,style:i.Alert.ActionStyle.Destructive}})){C({title:`Canceled ${p.ing} ${g.displayName}`,style:i.Toast.Style.Failure});return}await fe({name:g.name,displayName:g.displayName,startMode:g.startMode,pathHash:Jt(g.path)},d)},tt=async(s,d=!1)=>{let l=s.processName;if(l==="-"){C({title:"Cannot Kill All for Unnamed Processes",style:i.Toast.Style.Failure});return}let f=`${d?"Force ":""}Kill all "${l}" processes?`,p=`This ends every running process named "${l}".`;if(!await me(f,[l],p,"Kill Anyway")){C({title:`Canceled Kill All ${l}`,style:i.Toast.Style.Failure});return}await re({subject:`All "${l}" Processes`,isPlural:!0,kill:g=>Rn(l,g),removeRows:()=>n(g=>g.filter(m=>m.processName!==l))},d)},nt=async(s,d=!1)=>{let l=Oe(s,E.startedAtById),f=Ze(s),p=s.processName==="-"?`process ${s.id}`:s.processName;if(!_(s)){Ye(p,new Error("A launchable executable or app bundle path is required."));return}let g=`${d?"Force ":""}Restart ${p}?`,m=`This ends ${p} and starts it again.`;if(!await me(g,f,m,"Restart Anyway")){C({title:`Canceled Restarting ${p}`,style:i.Toast.Style.Failure});return}try{await xn(s,l,d),C({title:`Restarted ${p}`,style:i.Toast.Style.Success})}catch(S){Ye(p,S)}finally{ne(!0)}},Qn=s=>{let d=[],f=(s.processName?.trim()??"").toLowerCase(),p=g=>{let m=g?.trim();m&&m.toLowerCase()!==f&&(d.some(S=>S.toLowerCase()===m.toLowerCase())||d.push(m))};return s.type==="aggregatedApp"&&(p(s.appName),s.childProcessCount!=null&&s.childProcessCount>0&&p(`${s.childProcessCount+1} processes`)),Fn&&p(s.id.toString()),Bn&&p(s.path),d.length>0?d.join(" - "):void 0},er=async()=>{let s=!Y;await i.LocalStorage.setItem(We,s),le(s),X(M),await(0,i.showToast)({title:`${s?"Enabled":"Disabled"} App Grouping`})},he=pe.length,tr=y&&(he===0||r),rt=s=>{let d=_(s),l=et(s)!==void 0,f=Xn(s);return(0,$.jsx)(i.List.Item,{id:String(s.id),title:s.processName,subtitle:Qn(s),icon:f,accessories:[{text:we(s.cpu),icon:{source:"cpu.svg",tintColor:i.Color.PrimaryText},tooltip:`% CPU: ${s.cpu.toFixed(2)}%`},{text:at(s.mem),icon:{source:"memorychip.svg",tintColor:i.Color.PrimaryText},tooltip:`Memory: ${ct(s.mem)}`},...s.gpu===void 0?[]:[{text:we(s.gpu),icon:{source:"gpu.svg",tintColor:i.Color.PrimaryText},tooltip:`% GPU: ${s.gpu.toFixed(1)}%`}]],actions:r?void 0:(0,$.jsxs)(i.ActionPanel,{children:[(0,$.jsx)(i.Action,{title:"Kill",icon:i.Icon.XMarkCircle,onAction:()=>Qe(s)}),(0,$.jsx)(i.Action,{title:"Force Kill",icon:i.Icon.XMarkCircle,onAction:()=>Qe(s,!0)}),d?(0,$.jsx)(i.Action,{title:"Restart",icon:i.Icon.RotateAntiClockwise,shortcut:{macOS:{modifiers:["cmd","opt"],key:"r"},Windows:{modifiers:["ctrl","alt"],key:"r"}},onAction:()=>nt(s)}):null,d?(0,$.jsx)(i.Action,{title:"Force Restart",icon:i.Icon.RotateAntiClockwise,shortcut:{macOS:{modifiers:["cmd","opt","shift"],key:"r"},Windows:{modifiers:["ctrl","alt","shift"],key:"r"}},onAction:()=>nt(s,!0)}):null,(0,$.jsx)(i.Action,{title:"Kill All",icon:i.Icon.XMarkCircleFilled,shortcut:{modifiers:["opt"],key:"return"},onAction:()=>tt(s)}),(0,$.jsx)(i.Action,{title:"Force Kill All",icon:i.Icon.XMarkCircleFilled,shortcut:{modifiers:["opt","shift"],key:"return"},onAction:()=>tt(s,!0)}),l?(0,$.jsx)(i.Action,{title:"Stop Service",icon:i.Icon.Stop,onAction:()=>ge(s,"stop")}):null,l?(0,$.jsx)(i.Action,{title:"Disable Service",icon:i.Icon.MinusCircle,onAction:()=>ge(s,"disable")}):null,s.path==null?null:(0,$.jsx)(i.Action.CopyToClipboard,{title:"Copy Path",content:s.path,shortcut:i.Keyboard.Shortcut.Common.CopyPath}),(0,$.jsx)(i.Action,{title:"Reload",icon:i.Icon.ArrowClockwise,shortcut:i.Keyboard.Shortcut.Common.Refresh,onAction:()=>te(!0)}),(0,$.jsx)(i.Action,{title:`${Y?"Disable":"Enable"} App Grouping`,icon:i.Icon.AppWindow,shortcut:{modifiers:["shift"],key:"tab"},onAction:er})]})},s.id)};return(0,$.jsxs)(i.List,{isLoading:tr,searchBarPlaceholder:"Filter by name",onSearchTextChange:s=>{Wn(s),X(M)},onSelectionChange:s=>{Ve.current=s},pagination:{pageSize:M,hasMore:Je.hasMore,onLoadMore:()=>X(s=>s+M)},searchBarAccessory:(0,$.jsx)(i.List.Dropdown,{id:ws,tooltip:"Sort",storeValue:!0,defaultValue:Mn,onChange:s=>{Ft(s)&&(Vn(s),X(M))},children:(0,$.jsxs)(i.List.Dropdown.Section,{title:"Sort By",children:[(0,$.jsx)(i.List.Dropdown.Item,{title:"CPU Usage",value:"cpu"}),(0,$.jsx)(i.List.Dropdown.Item,{title:"Memory Usage",value:"memory"}),P?(0,$.jsx)(i.List.Dropdown.Item,{title:"GPU Usage",value:"gpu"}):null]})}),children:[h?(0,$.jsx)(i.List.EmptyView,{title:"Failed to Fetch Processes",description:h}):null,!h&&!y&&he===0?(0,$.jsx)(i.List.EmptyView,{title:"No Processes Found"}):null,qe.length>0?(0,$.jsx)(i.List.Section,{title:"Not Responding",children:qe.map(rt)}):null,(0,$.jsx)(i.List.Section,{title:"Processes",subtitle:r?"Updating\u2026":`${he} running \xB7 up ${dt((0,kn.uptime)())}`,children:Je.items.map(rt)}),Xe.length>0?(0,$.jsx)(i.List.Section,{title:"Disabled Services",children:Xe.map(s=>(0,$.jsx)(i.List.Item,{id:`service:${s.name.toLowerCase()}`,title:s.displayName,subtitle:s.name,icon:{source:i.Icon.MinusCircle,tintColor:i.Color.SecondaryText},accessories:[{tag:"Disabled"}],actions:(0,$.jsxs)(i.ActionPanel,{children:[(0,$.jsx)(i.Action,{title:"Enable Service",icon:i.Icon.Play,onAction:()=>fe({name:s.name,displayName:s.displayName,startMode:s.restoreTo,pathHash:s.pathHash},"enable")}),(0,$.jsx)(i.Action,{title:"Remove from List",icon:i.Icon.Trash,onAction:()=>ee(d=>Ae(d,s.name)).catch(()=>C({title:"Could Not Remove It from the List",style:i.Toast.Style.Failure}))})]})},`service:${s.name.toLowerCase()}`))}):null]})}
