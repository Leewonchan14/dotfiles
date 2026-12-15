"use strict";var Ln=Object.create;var ee=Object.defineProperty;var Fn=Object.getOwnPropertyDescriptor;var Kn=Object.getOwnPropertyNames;var Bn=Object.getPrototypeOf,Gn=Object.prototype.hasOwnProperty;var Un=(e,t)=>{for(var n in t)ee(e,n,{get:t[n],enumerable:!0})},Ye=(e,t,n,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Kn(t))!Gn.call(e,i)&&i!==n&&ee(e,i,{get:()=>t[i],enumerable:!(s=Fn(t,i))||s.enumerable});return e};var Hn=(e,t,n)=>(n=e!=null?Ln(Bn(e)):{},Ye(t||!e||!e.__esModule?ee(n,"default",{value:e,enumerable:!0}):n,e)),Vn=e=>Ye(ee({},"__esModule",{value:!0}),e);var is={};Un(is,{default:()=>$n});module.exports=Vn(is);var o=require("@raycast/api"),hn=require("os"),$=require("react");var W=require("react"),qn=()=>{};function jn(e,t){let n=(0,W.useRef)(qn);(0,W.useEffect)(()=>{n.current=e},[e]),(0,W.useEffect)(()=>{if(t===null||(n.current(),!(t>0)))return;let i=Math.max(t,1e3),a=setInterval(()=>n.current(),i);return()=>clearInterval(a)},[t])}var Ze=jn;var pe=Hn(require("pretty-bytes"));function me(e){return Number.isFinite(e)?`${e.toFixed(1)}%`:"0%"}function Qe(e){return!Number.isFinite(e)||e<=0?"0B":(0,pe.default)(e*1024,{binary:!0,space:!1})}function et(e){return!Number.isFinite(e)||e<=0?"0B":(0,pe.default)(e*1024,{binary:!0,maximumFractionDigits:2})}function tt(e){if(!Number.isFinite(e)||e<0)return"0m";let t=Math.floor(e/60),n=Math.floor(t/1440),s=Math.floor(t%1440/60),i=t%60;return n>0?`${n}d ${s}h`:s>0?`${s}h ${i}m`:`${i}m`}var rt=process.platform,N=rt==="darwin",y=rt==="win32",zn={LC_ALL:"en_US.UTF-8"};function Jn(e){return Buffer.from(e,"utf16le").toString("base64")}function fe(e){return`'${e.replace(/'/g,"'\\''")}'`}function st(){return{executable:"ps",args:["-eo","pid,ppid,pcpu,rss,comm"],env:zn}}function ot(e,t=!1){return y?t?`taskkill /F /PID ${e}`:`taskkill /PID ${e}`:t?`zsh -c 'sudo kill -9 ${e}'`:`kill -9 ${e}`}function it(e,t=!1){if(y)return t?`taskkill /F /T /PID ${e}`:`taskkill /T /PID ${e}`;let i=`
kill_tree() {
  local target_pid="$1"
  local child_pid
  for child_pid in $(pgrep -P "$target_pid"); do
    kill_tree "$child_pid"
  done
  ${t?"sudo kill":"kill"} ${t?"-9":"-TERM"} "$target_pid" 2>/dev/null || true
}
kill_tree ${e}
`;return`zsh -c ${fe(i)}`}function at(e,t=!1){let n=e.replace(/'/g,"'\\''");return t?`PROC_NAME='${n}' zsh -c 'sudo killall "$PROC_NAME"'`:`killall '${n}'`}function nt(e,t){return e.match(new RegExp(`(.+\\${t})(?:\\/.*)?$`))?.[1]??null}function L(e){let t=e.path.trim();return!t||t==="-"?null:N?e.type==="app"||e.type==="aggregatedApp"?nt(t,".app")??t:e.type==="prefPane"?nt(t,".prefPane")??t:t.startsWith("/")?t:null:y?t:null}function _(e){return L(e)!==null}function ct(e){let t=L(e);return t&&N?e.type==="app"||e.type==="aggregatedApp"||e.type==="prefPane"?`open ${fe(t)}`:`nohup ${fe(t)} >/dev/null 2>&1 &`:null}function lt(e){if(y){let t=`
$process = Get-Process -Id ${e} -ErrorAction SilentlyContinue
if ($null -eq $process) { exit 1 }
exit 0
`;return`powershell -NoLogo -NoProfile -EncodedCommand ${Jn(t)}`}return N?`ps -p ${e} >/dev/null 2>&1`:`kill -0 ${e}`}function dt(e){let t=e.trim();if(!t)return null;let n=t.match(/(\d+)\s+(\d+)\s+(\d+[.|,]\d+)\s+(\d+)\s+(.*)/);if(!n)return null;let[,s,i,a,l,w]=n;return{id:parseInt(s),pid:parseInt(i),cpu:parseFloat(a),mem:parseInt(l),path:w,processName:w.match(/[^/]*$/)?.[0]??""}}function ut(e){return e.replace(/^\\\\\?\\UNC\\/i,"\\\\").replace(/^\\\\\?\\(?=[A-Za-z]:\\)/,"")}function ge(e){if(N)return e.includes(".prefPane")?"prefPane":e.includes(".app/")?"app":"binary";if(y){let t=e.toLowerCase();return t.endsWith(".exe")&&(t.includes("program files")||t.includes("applications"))?"app":"binary"}return"binary"}function he(e,t){return N?e.match(/(?<=\/)[^/]+(?=\.app\/)/)?.[0]:y?t.replace(/\.exe$/i,""):t}function pt(e){return N?e.type==="prefPane"?{fileIcon:e.path?.replace(/(.+\.prefPane)(.+)/,"$1")??""}:e.type==="app"||e.type==="aggregatedApp"?{fileIcon:e.path?.replace(/(.+\.app)(.+)/,"$1")??""}:"/System/Library/CoreServices/CoreTypes.bundle/Contents/Resources/ExecutableBinaryIcon.icns":y?e.type==="app"||e.type==="aggregatedApp"?{fileIcon:e.path}:"\u{1F5A5}\uFE0F":"\u2699\uFE0F"}function te(e,t){let n=e==="restart"?"Restart":"Kill",s=e==="restart"?"The process could not be restarted. It may have already exited or require elevated privileges.":"The process could not be terminated. It may have already exited or require elevated privileges.";return N&&t?{title:`Failed to Force ${n} Process`,message:"Please ensure that touch ID/password prompt is enabled for sudo",helpUrl:"https://dev.to/siddhantkcode/enable-touch-id-authentication-for-sudo-on-macos-sonoma-14x-4d28"}:y&&t?{title:`Failed to Force ${n} Process`,message:"Administrative privileges may be required. Try running as administrator."}:{title:`Failed to ${n} Process`,message:s}}function Xn(e){return e.match(/^(.+?\.app)(?:\/|$)/)?.[1]}function Yn(e){let t=new Map(e.map(n=>[n.id,n]));return n=>{if(!n.path)return;let s=n.path.toLowerCase(),i=new Set([n.id]),a=n;for(;;){let l=t.get(a.pid);if(!l||i.has(l.id)||l.path.toLowerCase()!==s)return`${s}#${a.id}`;i.add(l.id),a=l}}}function Zn(e){let t=Yn(e);return n=>Xn(n.path)??(y?t(n):void 0)}function Qn(e,t){return y?t[0].processName:e.match(/([^/]+)\.app$/)?.[1]??e}function er(e,t){let n=new Set(e.map(i=>i.id)),s=e.find(i=>!n.has(i.pid));return y?s??e[0]:e.find(i=>i.processName===t)??s??e[0]}function tr(e,t){let n=Qn(e,t),s=er(t,n),i=t.filter(a=>a.id!==s.id);return{...s,cpu:t.reduce((a,l)=>a+l.cpu,0),mem:t.reduce((a,l)=>a+l.mem,0),type:"aggregatedApp",path:s.path||e,processName:s.processName||n,appName:n,childProcessCount:i.length,childProcessIds:i.map(a=>a.id),isNotResponding:t.some(a=>a.isNotResponding)||void 0,gpu:t.some(a=>a.gpu!==void 0)?Math.min(100,t.reduce((a,l)=>a+(l.gpu??0),0)):void 0}}function mt(e){let t=new Map,n=[],s=Zn(e);for(let i of e){let a=s(i);if(!a){n.push(i);continue}let l=t.get(a);l?l.push(i):t.set(a,[i])}return t.forEach((i,a)=>{n.push(i.length>1?tr(a,i):i[0])}),n}var ft=10,nr=["Automatic","Delayed","Manual","Disabled","Other"],rr=/^[0-9a-f]{64}$/;function F(e,t){return e.toLowerCase()===t.toLowerCase()}function gt(e){if(!e)return[];let t;try{t=JSON.parse(e)}catch{return[]}if(!Array.isArray(t))return[];let n=[];for(let s of t){if(!s||typeof s.name!="string"||s.name==="")continue;let i=s.name;n.some(a=>F(a.name,i))||n.push({name:i,displayName:typeof s.displayName=="string"&&s.displayName?s.displayName:i,restoreTo:nr.includes(s.restoreTo)?s.restoreTo:"Manual",...typeof s.pathHash=="string"&&rr.test(s.pathHash)?{pathHash:s.pathHash}:{}})}return n}function ht(e,t,n){return e.find(i=>F(i.name,t.name))&&n==="Disabled"?e:[...e.filter(i=>!F(i.name,t.name)),t]}function Se(e,t){return e.filter(n=>!F(n.name,t))}function St(e,t,n=new Set){return e.filter(s=>{if(n.has(s.name.toLowerCase()))return!0;let i=t.find(a=>F(a.name,s.name));return!i||i.exists&&i.startMode==="Disabled"})}function $t(e,t){let n=t.trim().toLowerCase();return n===""||e.name.toLowerCase().includes(n)||e.displayName.toLowerCase().includes(n)}var yt=require("child_process"),Pt=require("process"),sr=3e3,or=2e3,K=1223,$e=258,bt="KILL_PROCESS_NAME";function k(e){return typeof e=="number"&&Number.isInteger(e)&&e>0}function we(e){if(e.length===0)throw new Error("A kill needs at least one process.");return e.map(t=>{let n=t.startedAt??"";if(!k(t.id)||!/^\d*$/.test(n))throw new Error("A kill needs valid process ids.");return`@{ id = ${t.id}; start = '${n}' }`}).join(", ")}function ir(e){if(e.some(t=>!k(t)))throw new Error("A kill needs valid process ids.");return e.join(", ")}var vt=`
$ErrorActionPreference = 'SilentlyContinue'
function Get-Start($process) {
  if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
}
function Read-Table { @(Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,CreationDate) }
`;function ar(e){let t=e.name!==void 0;if(t&&e.name.trim()==="")throw new Error("A process name is required.");return`${vt}
$targets = @(${t?"":we(e.targets??[])})
$frozenIds = @(${ir(e.notRespondingIds??[])})
$force = $${e.force?"true":"false"}
$tree = $${e.tree?"true":"false"}
$taskkill = Join-Path $env:SystemRoot 'System32\\taskkill.exe'

$table = Read-Table
$wanted = @{}
${t?`$name = $env:${bt}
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
    $left = Wait-Exit ${sr}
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
  $left = Wait-Exit ${or}
}
Write-Result $left $forced
`}function cr(e){return`${vt}
$targets = @(${we(e)})
$byId = @{}
foreach ($process in (Read-Table)) { $byId[[int]$process.ProcessId] = $process }
$survivors = @()
foreach ($target in $targets) {
  $process = $byId[$target.id]
  if ($process -and ($target.start -eq '' -or (Get-Start $process) -eq $target.start)) { $survivors += @{ id = $target.id; start = $target.start } }
}
@{ found = $targets.Count; asked = @(); forced = $true; survivors = $survivors } | ConvertTo-Json -Compress -Depth 3
`}function lr(e){return`$ErrorActionPreference = 'SilentlyContinue'
$arguments = @('/F')
foreach ($target in @(${we(e)})) {
  $process = Get-CimInstance Win32_Process -Filter "ProcessId = $($target.id)" -Property ProcessId,CreationDate
  if (-not $process) { continue }
  $start = if ($process.CreationDate) { [string]$process.CreationDate.ToUniversalTime().Ticks } else { '' }
  if ($target.start -eq '' -or $start -eq $target.start) { $arguments += '/PID'; $arguments += [string]$target.id }
}
if ($arguments.Count -gt 1) { & (Join-Path $env:SystemRoot 'System32\\taskkill.exe') $arguments 2>&1 | Out-Null }
`}function At(e){return Buffer.from(e,"utf16le").toString("base64")}function dr(e){return ye(lr(e))}function ye(e,t){let s=`Start-Process -FilePath $powershell -ArgumentList '-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand','${At(e)}' -Verb RunAs -WindowStyle Hidden`;return`
try {
  $powershell = Join-Path $PSHOME 'powershell.exe'
  ${t===void 0?`${s} -Wait -ErrorAction Stop
  exit 0`:`$helper = ${s} -PassThru -ErrorAction Stop
  if (-not $helper.WaitForExit(${Math.max(1e3,Math.round(t))})) { exit ${$e} }
  exit $helper.ExitCode`}
} catch {
  $code = 1
  $exception = $_.Exception
  while ($exception) {
    if ($exception.NativeErrorCode -eq ${K}) { $code = ${K} }
    $exception = $exception.InnerException
  }
  exit $code
}
`}function wt(e){return e==null?[]:Array.isArray(e)?e:[e]}function It(e){let t;try{let l=e.trim();t=JSON.parse(l.charCodeAt(0)===65279?l.slice(1):l)}catch{throw new Error("The kill command did not report what it did.")}if(typeof t?.found!="number")throw new Error("The kill command did not report what it did.");let n=wt(t.survivors).flatMap(l=>k(l?.id)?[{id:l.id,startedAt:String(l.start??"")}]:[]),s=t.forced===!0;if(t.found===0)return{outcome:"not-found",survivors:[],forced:!1};if(n.length===0)return{outcome:"killed",survivors:n,forced:s};let i=new Set(wt(t.asked));return{outcome:!s&&n.some(l=>i.has(l.id))?"still-running":"access-denied",survivors:n,forced:s}}var D=(e,t)=>new Promise(n=>{(0,yt.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",At(e)],{windowsHide:!0,encoding:"utf8",env:t?{...process.env,...t}:process.env},(s,i)=>{n({exitCode:s?typeof s.code=="number"?s.code:1:0,stdout:i??""})})});async function ne(e,t=D){let n=e.name===void 0?void 0:{[bt]:e.name},{stdout:s}=await t(ar(e),n);return It(s)}async function Ct(e,t=D){let{exitCode:n}=await t(dr(e));if(n===K)return{outcome:"cancelled",survivors:e,forced:!0};if(n!==0)throw new Error("The administrator prompt could not be opened.");let{stdout:s}=await t(cr(e)),{survivors:i}=It(s);return{outcome:i.length===0?"killed":"access-denied",survivors:i,forced:!0}}var ur={win32:["system","registry","smss","csrss","wininit","winlogon","services","lsass","lsaiso","svchost"],darwin:["kernel_task","launchd","windowserver","loginwindow"]};function Tt(e,t=Pt.platform){let n=e.trim().toLowerCase().replace(/\.exe$/,"");return(ur[t]??[]).includes(n)}var Rt=1,pr=["prefPane","app","binary","aggregatedApp"];function Et(e){return JSON.stringify({version:Rt,processes:e.map(t=>({id:t.id,pid:t.pid,cpu:t.cpu,mem:t.mem,type:t.type,path:t.path,processName:t.processName,appName:t.appName,gpu:t.gpu}))})}function B(e){return typeof e=="number"&&Number.isFinite(e)}function xt(e){if(!e)return[];try{let t=JSON.parse(e);return t?.version!==Rt||!Array.isArray(t.processes)?[]:t.processes.flatMap(n=>{if(!n||!B(n.id)||!B(n.pid)||!B(n.cpu)||!B(n.mem)||typeof n.processName!="string"||n.processName===""||typeof n.path!="string"||!pr.includes(n.type))return[];let s={id:n.id,pid:n.pid,cpu:n.cpu,mem:n.mem,type:n.type,path:n.path,processName:n.processName,appName:typeof n.appName=="string"?n.appName:void 0};return B(n.gpu)&&(s.gpu=n.gpu),[s]})}catch{return[]}}function Nt(e){return e==="cpu"||e==="memory"||e==="gpu"}var G={viewportHeight:367,rowHeight:38,sectionHeaderHeight:32,loadMoreThreshold:80},mr=Math.ceil((G.viewportHeight-G.sectionHeaderHeight)/G.rowHeight),M=mr+Math.ceil(G.loadMoreThreshold/G.rowHeight),fr=["app","aggregatedApp"];function Pe(e){return fr.includes(e.type)}function gr(e){return(t,n)=>{let s=n.cpu-t.cpu||n.mem-t.mem;return(e==="memory"?n.mem-t.mem||n.cpu-t.cpu:e==="gpu"&&(n.gpu??0)-(t.gpu??0)||s)||t.processName.localeCompare(n.processName)||t.id-n.id}}function hr(e,t,n){return e.processName.toLowerCase().includes(t)||n.searchInPaths&&e.path.toLowerCase().includes(t)||n.searchInPid&&e.id.toString().includes(t)?!0:e.type==="aggregatedApp"&&(e.appName?.toLowerCase().includes(t)??!1)}function Mt(e,t){let n=t.query.toLowerCase(),s=n===""?[...e]:e.filter(a=>hr(a,n,t)),i=gr(t.sortBy);return s.sort((a,l)=>t.prioritizeApps&&Pe(a)!==Pe(l)?Pe(a)?-1:1:i(a,l))}function _t(e,t,n){let s=e.slice(0,t),i=n?e.slice(t).find(n):void 0;return{items:i===void 0?s:[...s,i],hasMore:e.length>t}}function kt(e){let t=e.filter(n=>n.isNotResponding);return t.length===0?{notResponding:t,others:e}:{notResponding:t,others:e.filter(n=>!n.isNotResponding)}}function Dt(e){return e!=="background"}var Sr=/^Request timeout after \d+ms$/,Ot=Symbol.for("kill-process.ignore-request-timeouts");function $r(e){if(typeof e!="object"||e===null)return!1;let{message:t}=e;return typeof t=="string"&&Sr.test(t)}function Wt(e=process){if(e[Ot])return;e[Ot]=!0;let t=e.emit;e.emit=function(n,...s){return n==="unhandledRejection"&&$r(s[0])?(console.warn("Raycast answered a request late; waiting for the next refresh."),!0):t.call(this,n,...s)}}var Lt=require("crypto");var Ft="KILL_PROCESS_SERVICE",wr=15e3,yr={stop:45e3,disable:45e3,enable:75e3},Pr=16,P={gone:31,changed:32,neededByOthers:33,configFailed:34,stopRefused:35,alreadyEnabled:36,startFailed:37,failed:39},U=/^[A-Za-z0-9 _.$+()-]{1,256}$/,br=/^[0-9a-f]{64}$/,Kt=String.raw`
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
`;function Bt(e){return(0,Lt.createHash)("sha256").update(e,"utf8").digest("hex")}function ve(e,t,n=new Map){let s=[],i=e;for(;k(i)&&!s.includes(i)&&s.length<Pr;){s.push(i);let a=t.get(i);if(a===void 0)break;let l=n.get(i),w=n.get(a);if(l&&w&&BigInt(w)>BigInt(l))break;i=a}return s}function Gt(e,t){switch(String(e??"").toLowerCase()){case"auto":case"automatic":return t===!0?"Delayed":"Automatic";case"manual":return"Manual";case"disabled":return"Disabled";default:return"Other"}}function be(e){return e==null?[]:Array.isArray(e)?e:[e]}function vr(e){if(e.length===0||e.some(n=>!k(n)))throw new Error("A service lookup needs valid process ids.");let t=e.map(n=>`ProcessId = ${n}`).join(" OR ");return`
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false } catch { }
${Kt}
$services = @(Get-CimInstance Win32_Service -Filter '${t}' -Property Name,DisplayName,ProcessId,StartMode,State,ServiceType,PathName,DelayedAutoStart |
  ForEach-Object {
    $start = ''
    try {
      $process = Get-CimInstance Win32_Process -Filter "ProcessId = $([int]$_.ProcessId)" -Property ProcessId,CreationDate
      if ($process.CreationDate) { $start = [string]$process.CreationDate.ToUniversalTime().Ticks }
    } catch { }
    $dependents = @()
    if ($_.Name -match '${U.source}') {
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
`}function Ut(e){let t=e.trim();return JSON.parse(t.charCodeAt(0)===65279?t.slice(1):t)}function Ar(e){let t;try{t=Ut(e)}catch{throw new Error("Windows did not answer the question about services.")}return be(t.services).flatMap(n=>typeof n?.name=="string"&&n.name!==""?[{name:n.name,displayName:n.displayName||n.name,processId:typeof n.pid=="number"?n.pid:0,processStartedAt:n.start==null?"":String(n.start),startMode:Gt(n.startMode,n.delayed),isRunning:String(n.state).toLowerCase()!=="stopped",hasOwnProcess:String(n.type).toLowerCase()==="own process",path:n.path??"",isPartOfWindows:n.windows!==!1,runningDependents:be(n.dependents).filter(s=>typeof s=="string"&&s!=="")}]:[])}function Ir(e,t,n=new Map){for(let s of t){let i=n.get(s),a=e.filter(l=>l.processId===s&&l.isRunning&&!(i&&l.processStartedAt&&i!==l.processStartedAt));if(a.length>0)return a.length===1?a[0]:{...a[0],hasOwnProcess:!1}}}async function Ae(e,t=new Map,n=D){if(e.length===0)return;let{stdout:s}=await n(vr(e));return Ir(Ar(s),e,t)}function Ie(e){return e.hasOwnProcess?e.path===""||e.isPartOfWindows?"part-of-windows":U.test(e.name)?e.runningDependents.length>0?"needed-by-others":"allowed":"unsupported-name":"shared-process"}var Cr={Automatic:"auto",Delayed:"delayed-auto",Manual:"demand",Disabled:"disabled",Other:void 0};function Ht(e){return e==="Disabled"||e==="Other"?"Manual":e}function Tr(e,t,n="Automatic"){if(!U.test(e.name))throw new Error("This service name cannot be used in a command.");if(e.pathHash!==void 0&&!br.test(e.pathHash))throw new Error("This service cannot be identified.");let s=f=>`& (Join-Path $env:SystemRoot 'System32\\sc.exe') config $name start= ${Cr[f]??"demand"} | Out-Null
  if ($LASTEXITCODE -ne 0) { exit ${P.configFailed} }`,i=`try { Stop-Service -Name $name -NoWait } catch { exit ${P.stopRefused} }`,a=`if (@((Get-Service -Name $name).DependentServices | Where-Object { [string]$_.Status -ne 'Stopped' }).Count -gt 0) { exit ${P.neededByOthers} }`,l=t==="stop"?[a,i]:t==="disable"?[a,s("Disabled"),i]:[`if ([string]$service.StartMode -ne 'Disabled') { exit ${P.alreadyEnabled} }`,s(Ht(n)),`try { Start-Service -Name $name } catch { exit ${P.startFailed} }`],w=e.pathHash?`
  $sha = New-Object System.Security.Cryptography.SHA256Managed
  $hash = -join ($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes([string]$service.PathName)) | ForEach-Object { $_.ToString('x2') })
  if ($hash -ne '${e.pathHash}') { exit ${P.changed} }`:"";return`$ErrorActionPreference = 'Stop'
${Kt}
try {
  $name = '${e.name}'
  $service = Get-CimInstance Win32_Service -Filter ('Name = ''' + $name + '''') -Property Name,ServiceType,PathName,StartMode
  if (-not $service) { exit ${P.gone} }${w}
  if ([string]$service.ServiceType -ne 'Own Process' -or (Test-PartOfWindows ([string]$service.PathName))) { exit ${P.changed} }
  ${l.join(`
  `)}
  exit 0
} catch { exit ${P.failed} }
`}function Rr(e=0){return`
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false } catch { }
$names = @(([string]$env:${Ft}).Split('|') | Where-Object { $_ -match '${U.source}' })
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
`}function Er(e){let t;try{t=Ut(e)}catch{throw new Error("Windows did not report the state of the service.")}if(typeof t!="object"||t===null||!("services"in t))throw new Error("Windows did not report the state of the service.");return be(t.services).flatMap(n=>typeof n?.name=="string"&&n.name!==""?[{name:n.name,exists:n.exists===!0,startMode:Gt(n.startMode,n.delayed),isRunning:n.exists===!0&&String(n.state).toLowerCase()!=="stopped"}]:[])}async function Ce(e,t=0,n=D){let s=e.filter(a=>U.test(a));if(s.length===0)return[];let{stdout:i}=await n(Rr(t),{[Ft]:s.join("|")});return Er(i)}var xr={[P.gone]:"gone",[P.changed]:"changed",[P.neededByOthers]:"needed-by-others",[P.alreadyEnabled]:"already-enabled"},Nr=new Set([0,P.configFailed,P.stopRefused,P.startFailed,P.failed,$e]);async function Vt(e,t,n="Automatic",s=D){let i=Tr(e,t,n),{exitCode:a}=await s(ye(i,yr[t]));if(a===K)return{outcome:"cancelled"};let l=xr[a];if(l)return{outcome:"refused",reason:l};if(!Nr.has(a))throw new Error("The administrator prompt could not be opened.");let w=a===0&&t!=="enable"?wr:0,[f]=await Ce([e.name],w,s);if(!f)throw new Error("Windows did not report the state of the service.");return f.exists?{outcome:(t==="stop"?!f.isRunning:t==="disable"?f.startMode==="Disabled":f.startMode===Ht(n))?"done":"unchanged",startMode:f.startMode,isRunning:f.isRunning}:{outcome:"refused",reason:"gone"}}var H=require("child_process"),nn=require("fs"),rn=require("fs/promises"),sn=require("path");var Jt=require("child_process"),Xt=require("os");var Mr={maxBuffer:20*1024*1024,windowsHide:!0},_r=new Set(["dwm"]),kr=`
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
`;function Dr(e={}){let t=Math.round(e.baselineMs??0),n=t>0?`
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
$gpuBaseline = Read-Gpu`:"",s=t>0?`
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
${kr}
'@
  $windows = @([KillProcessWindows]::Scan())
} catch { $windows = @() }${s}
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
`}function re(e){return e==null?[]:Array.isArray(e)?e:[e]}function Or(e){return e.charCodeAt(0)===65279?e.slice(1):e}function qt(e){return e.replace(/\.[^.]*$/,"")||e}function jt(e){let t=Number(e);return e===void 0||e===""||!Number.isFinite(t)?void 0:t/1e4}function Wr(e){let t=JSON.parse(Or(e).trim()),n=[],s=new Map;for(let f of re(t.p)){if(typeof f?.pid!="number"||!f.name)continue;let I=qt(f.name);s.set(f.pid,I),n.push({id:f.pid,parentId:f.ppid??0,name:I,mem:Math.round((f.mem??0)/1024),path:ut(f.path??""),cpuTime:f.time??0,startedAt:String(f.start??"")})}let i=new Set,a=new Set;for(let f of re(t.w)){let[I,E]=String(f).split(":"),T=Number(I);!Number.isInteger(T)||!s.has(T)||(i.add(T),E==="1"&&!_r.has((s.get(T)??"").toLowerCase())&&a.add(T))}let l={takenAt:jt(t.t)??Date.now(),processes:n,windowProcessIds:i,notRespondingProcessIds:a,gpu:zt(t.g),gpuBaseline:zt(t.gb)},w=jt(t.b?.t);return t.b&&w!==void 0&&(l.baseline={takenAt:w,processes:re(t.b.p).flatMap(f=>typeof f?.pid=="number"&&f.name?[{id:f.pid,name:qt(f.name),cpuTime:f.time??0,startedAt:String(f.start??"")}]:[])}),l}function zt(e){let t=Number(e?.t);if(!e||!Number.isFinite(t)||t<=0)return;let n=new Map;for(let s of re(e.e)){let i=String(s).lastIndexOf("|"),a=Number(String(s).slice(i+1));i>0&&Number.isFinite(a)&&n.set(String(s).slice(0,i),a)}return{takenAt:t,engines:n}}function Yt(){let e;return{update(t){let n=new Map,s=e?t.takenAt-e.takenAt:0;if(e&&s>0)for(let[i,a]of t.engines){let l=Number(i.match(/^pid_(\d+)_/)?.[1]),w=e.engines.get(i)??0;if(!Number.isInteger(l)||a<w)continue;let f=Math.min(100,Math.round((a-w)/s*1e3)/10);f>(n.get(l)??0)&&n.set(l,f)}return e=t,n}}}function Lr(e,t){return e.startedAt||t.startedAt?e.startedAt===t.startedAt:e.name===t.name}function Zt(e=(0,Xt.cpus)().length){let t,n=Math.max(1,e);return{update(s){let i={takenAt:s.takenAt,timeByProcess:new Map(s.processes.map(w=>[w.id,{name:w.name,cpuTime:w.cpuTime,startedAt:w.startedAt}]))},a=new Map,l=t?i.takenAt-t.takenAt:0;if(t&&l>0){let w=l*1e4*n;for(let[f,I]of i.timeByProcess){let E=t.timeByProcess.get(f);if(!E||!Lr(E,I)||I.cpuTime<E.cpuTime){a.set(f,0);continue}let T=(I.cpuTime-E.cpuTime)/w*100;a.set(f,Math.min(100,Math.round(T*10)/10))}}return t=i,a},hasBaseline(){return t!==void 0}}}function Fr(e){return Buffer.from(e,"utf16le").toString("base64")}function Qt(e={}){let t=["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand"];return new Promise((n,s)=>{(0,Jt.execFile)("powershell",[...t,Fr(Dr(e))],{...Mr,encoding:"utf8"},(i,a)=>{if(i){s(i);return}try{n(Wr(a))}catch{s(new Error("Could not read the process list returned by PowerShell."))}})})}var Re={maxBuffer:10*1024*1024},Kr=250,Br=5e3;function V(e){return new Promise((t,n)=>{(0,H.exec)(e,Re,s=>{if(s){n(s);return}t()})})}function Gr(e){return new Promise((t,n)=>{let s=e.env?{...Re,env:{...process.env,...e.env}}:Re;(0,H.execFile)(e.executable,e.args,s,(i,a)=>{if(i){n(i);return}t(a)})})}function Ur(){return new Promise(e=>{setTimeout(e,Kr)})}async function Hr(e){try{return await V(lt(e)),!0}catch{return!1}}async function Vr(e){let t=Date.now()+Br;for(;Date.now()<t;){if(!await Hr(e))return;await Ur()}throw new Error("The process did not fully exit before restart.")}async function on(e){let t=L(e);if(!t)throw new Error("The selected process cannot be restarted because its launch path is unavailable.");try{await(0,rn.access)(t,nn.constants.F_OK)}catch{throw new Error("The selected process cannot be restarted because its launch path no longer exists.")}}var Te=Zt(),en=Yt(),qr=250;function jr(e,t,n){return e.processes.map(s=>{let i=ge(s.path),a={id:s.id,pid:s.parentId,cpu:t.get(s.id)??0,mem:s.mem,type:i,path:s.path,processName:s.name,appName:i==="app"?he(s.path,s.name):void 0};return s.startedAt&&(a.startedAt=s.startedAt),e.notRespondingProcessIds.has(s.id)&&(a.isNotResponding=!0),n&&(a.gpu=n.get(s.id)??0),a})}async function an(){if(y){let n=await Qt({baselineMs:Te.hasBaseline()?void 0:qr});n.baseline&&Te.update(n.baseline),n.gpuBaseline&&en.update(n.gpuBaseline);let s=n.gpu?en.update(n.gpu):void 0;return jr(n,Te.update(n),s)}return(await Gr(st())).split(`
`).map(dt).filter(Boolean).filter(n=>n?.processName).map(n=>{let s=n.path||"",i=n.processName||"",a=ge(s);return{id:n.id||0,pid:n.pid||0,cpu:n.cpu||0,mem:n.mem||0,type:a,path:s,processName:i,appName:a==="app"?he(s,i):void 0}}).filter(n=>n.processName!=="")}async function zr(e,t=!1){await V(ot(e,t))}async function Jr(e,t=!1){await V(at(e,t))}async function cn(e,t=!1){await V(it(e,t))}function Ee(e,t){return[e.id,...e.type==="aggregatedApp"?e.childProcessIds??[]:[]].map(s=>({id:s,startedAt:t.get(s)??""}))}async function ln(e,t,n=!1){return y?ne({targets:t,force:n,tree:e.type==="aggregatedApp",notRespondingIds:e.isNotResponding?t.map(s=>s.id):[]}):(e.type==="aggregatedApp"?await cn(e.id,n):await zr(e.id,n),{outcome:"killed",survivors:[],forced:n})}async function dn(e,t=!1){return y?ne({name:e,force:t}):(await Jr(e,t),{outcome:"killed",survivors:[],forced:t})}async function un(e){return Ct(e)}function Xr(e){let t=sn.win32.dirname(e),n=`
$ErrorActionPreference = 'Stop'
$directory = $env:KILL_PROCESS_LAUNCH_DIRECTORY -replace '([\\[\\]*?\`])', '\`$1'
if ($directory) {
  Start-Process -FilePath $env:KILL_PROCESS_LAUNCH_PATH -WorkingDirectory $directory
} else {
  Start-Process -FilePath $env:KILL_PROCESS_LAUNCH_PATH
}
`,s={...globalThis.process.env,KILL_PROCESS_LAUNCH_PATH:e,KILL_PROCESS_LAUNCH_DIRECTORY:t==="."||t===e?"":t};return new Promise((i,a)=>{(0,H.execFile)("powershell",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",Buffer.from(n,"utf16le").toString("base64")],{windowsHide:!0,env:s},l=>l?a(new Error("The process was ended, but it could not be started again.")):i())})}async function tn(e){if(!_(e))throw new Error("The selected process cannot be restarted because its launch path is unavailable.");if(await on(e),y){await Xr(L(e));return}let t=ct(e);if(!t)throw new Error("The selected process does not have a supported restart command on this platform.");await V(t)}async function pn(e,t,n=!1){if(!_(e))throw new Error("The selected process cannot be restarted because its launch path is unavailable.");if(await on(e),y){let{outcome:s}=await ne({targets:t,force:n,tree:!0,notRespondingIds:e.isNotResponding?t.map(i=>i.id):[]});if(s==="still-running")throw new Error("It was asked to close and is still running. Use Force Restart to end it.");if(s==="access-denied")throw new Error("Windows did not allow it to be ended. Administrator rights are needed.");await tn(e);return}try{await cn(e.id,n)}catch(s){let i=te("restart",n),a=s instanceof Error?s.message:"Unknown error",l=i.message?`${i.message}: ${a}`:a;throw new Error(l)}await Vr(e.id),await tn(e)}var S=require("react/jsx-runtime");Wt();var xe="kill-process.app-grouping-enabled",mn="kill-process.disabled-services",Yr="kill-process.sort-by",fn="cpu",Zr=!0,Qr=e=>e==null?null:e===!0||e==="true"||e===1||e==="1"?!0:e===!1||e==="false"||e===0||e==="0"?!1:null,Ne=ts(),Sn="processes",es=1e4;function ts(){if(y)try{return new o.Cache}catch{return}}function ns(){try{return xt(Ne?.get(Sn))}catch{return[]}}var rs=y?"Windows depends on this process. Ending it can crash the system or sign you out, and unsaved work will be lost.":"macOS depends on this process. Ending it can crash the system or log you out, and unsaved work will be lost.",ss=4e3,os={gone:"The service no longer exists.",changed:"It is no longer the service that was confirmed, or no longer one that can be changed from here.","needed-by-others":"Other running services depend on it.","already-enabled":"It was enabled again by other means."},gn={stop:{now:"Stop",ing:"Stopping",done:"Stopped"},disable:{now:"Disable",ing:"Disabling",done:"Disabled"},enable:{now:"Enable",ing:"Enabling",done:"Enabled"}};async function v(e){try{return await(0,o.showToast)(e)}catch{return}}function $n(){let e=Dt(o.environment.launchType),[t,n]=(0,$.useState)(()=>e?ns():[]),[s,i]=(0,$.useState)(()=>t.length>0),a=(0,$.useRef)(s),l=(0,$.useRef)(0),[w,f]=(0,$.useState)(),[I,E]=(0,$.useState)(e),[T,wn]=(0,$.useState)(""),[yn,q]=(0,$.useState)(M),R=(0,o.getPreferenceValues)(),Me=R.shouldSearchInPaths,_e=R.shouldSearchInPid,ke=R.shouldPrioritizeAppsWhenFiltering,Pn=R.shouldShowPID,bn=R.shouldShowPath,vn=+R.refreshDuration,An=R.closeWindowAfterKill,se=R.clearSearchBarAfterKill,In=R.goToRootAfterKill,Cn=R.skipConfirmation,[De,Tn]=(0,$.useState)(fn),[j,oe]=(0,$.useState)(Zr),z=(0,$.useRef)(!1),Oe=(0,$.useRef)(Promise.resolve()),We=(0,$.useRef)(new Set),Le=(0,$.useRef)(null),[Rn,En]=(0,$.useState)([]),ie=(0,$.useRef)(0),J=(0,$.useRef)(!1);(0,$.useEffect)(()=>{(async()=>{let c=await o.LocalStorage.getItem(xe);if(typeof c=="boolean"){oe(c);return}let d=Qr(c);d!=null&&(oe(d),await o.LocalStorage.setItem(xe,d))})()},[]);let Fe=async()=>{let r=await o.LocalStorage.getItem(mn);return gt(typeof r=="string"?r:void 0)},X=r=>{let c=Oe.current.then(async()=>{let d;try{let m=await Fe();d=r(m),JSON.stringify(d)!==JSON.stringify(m)&&await o.LocalStorage.setItem(mn,JSON.stringify(d))}catch{throw new Error("The list of disabled services could not be stored, so nothing was changed.")}return En(m=>JSON.stringify(m)===JSON.stringify(d)?m:d),d});return Oe.current=c.catch(()=>{}),c};(0,$.useEffect)(()=>{if(!y)return;(async()=>{let c=await Fe();if(c.length===0)return;let d=await Ce(c.map(m=>m.name)).catch(()=>[]);await X(m=>St(m,d,We.current))})().catch(()=>{})},[]);let xn=async()=>{let r=ie.current,c=await an();if(r!==ie.current){J.current=!0;return}if(a.current=!1,n(c),i(!1),Ne&&Date.now()-l.current>=es){l.current=Date.now();try{Ne.set(Sn,Et(c))}catch{}}},Y=(r=!1)=>{if(z.current){r&&(0,o.showToast)({title:"Refresh already in progress",style:o.Toast.Style.Animated});return}z.current=!0,xn().then(()=>f(void 0)).catch(c=>{console.error("Failed to fetch processes:",c);let d=c instanceof Error?c.message:"Unknown error";f(d),a.current&&(a.current=!1,n([]),i(!1)),r&&(0,o.showToast)({title:"Failed to fetch processes",style:o.Toast.Style.Failure,message:d})}).finally(()=>{z.current=!1,E(!1),J.current&&(J.current=!1,Y())})},Z=(r=!1)=>{ie.current+=1,r&&(z.current?J.current=!0:Y())};Ze(Y,e?vn:null);let ae=(0,$.useMemo)(()=>j?mt(t):t,[t,j]),Ke=(0,$.useMemo)(()=>Mt(ae,{query:T,sortBy:De,searchInPaths:Me,searchInPid:_e,prioritizeApps:ke}),[ae,T,De,Me,_e,ke]),{notResponding:Be,others:Nn}=(0,$.useMemo)(()=>kt(Ke),[Ke]),A=(0,$.useMemo)(()=>({startedAtById:new Map(t.map(r=>[r.id,r.startedAt])),nameById:new Map(t.map(r=>[r.id,r.processName])),parentById:new Map(t.map(r=>[r.id,r.pid])),pathById:new Map(t.map(r=>[r.id,r.path]))}),[t]),Ge=_t(Nn,yn,r=>String(r.id)===Le.current),Ue=Rn.filter(r=>$t(r,T)).slice(0,ft),Mn=r=>pt(r),_n=r=>{let c=te("kill",r);r&&c.helpUrl?(0,o.confirmAlert)({title:c.title,message:c.message,primaryAction:{title:"Open Help",onAction:()=>(0,o.open)(c.helpUrl)}}):(0,o.showToast)({title:c.title,message:c.message,style:o.Toast.Style.Failure})},He=(r,c)=>{(0,o.showToast)({title:`Failed to Restart ${r}`,message:c instanceof Error?c.message:"Unknown error",style:o.Toast.Style.Failure})},kn=()=>{An&&(0,o.closeMainWindow)(),In&&(0,o.popToRoot)({clearSearchBar:se}),se&&(0,o.clearSearchBar)({forceScrollToTop:!0})},Ve=r=>[r.processName,...(r.type==="aggregatedApp"?r.childProcessIds??[]:[]).flatMap(c=>A.nameById.get(c)??[])],ce=async(r,c,d,m)=>c.some(u=>Tt(u))?(0,o.confirmAlert)({title:r,message:rs,icon:{source:o.Icon.Warning,tintColor:o.Color.Red},primaryAction:{title:m,style:o.Alert.ActionStyle.Destructive}}):Cn||(0,o.confirmAlert)({title:r,message:d,rememberUserChoice:!0}),Q=async(r,c,d)=>{let m=await v({title:`Killing ${r.subject}`,style:o.Toast.Style.Animated}),u=(p,h,b,C)=>{if(!m){v({style:p,title:h,message:b,primaryAction:C});return}m.style=p,m.title=h,m.message=b,m.primaryAction=C},g=r.isPlural?"Are":"Is";try{let p=d?await un(d):await r.kill(c);if(p.outcome==="killed"||p.outcome==="not-found"){Z(),u(o.Toast.Style.Success,p.outcome==="killed"?`Killed ${r.subject}`:`${r.subject} ${g} No Longer Running`),r.removeRows();let h=p.outcome==="killed"?await r.startedByService?.lookup:void 0;if(h?.isRunning&&Ie(h)==="allowed"){let{process:b}=r.startedByService;u(o.Toast.Style.Success,`Killed ${r.subject}`,`It was started by the service ${h.displayName}, which may start it again.`,{title:"Stop Service",onAction:()=>de(b,"stop",h)}),se&&(0,o.clearSearchBar)({forceScrollToTop:!0});return}kn();return}p.outcome==="still-running"?u(o.Toast.Style.Failure,`${r.subject} ${g} Still Running`,"It was asked to close and did not. It may be waiting for you to save your work.",{title:"Force Kill",onAction:()=>Q(r,!0)}):p.outcome==="cancelled"?u(o.Toast.Style.Failure,`Canceled Killing ${r.subject}`,"Administrator access was not granted."):d?u(o.Toast.Style.Failure,`${r.subject} ${g} Protected`,"Windows does not let this be ended, even by an administrator."):u(o.Toast.Style.Failure,`Failed to Kill ${r.subject}`,"Windows did not allow it. Administrator rights are needed.",{title:"Retry as Administrator",onAction:()=>Q(r,!0,p.survivors)})}catch{await m?.hide().catch(()=>{}),_n(c)}},qe=async(r,c=!1)=>{let d=Ee(r,A.startedAtById),m=Ve(r),u=r.processName==="-"?`process ${r.id}`:r.processName,g=r.type==="aggregatedApp"?r.childProcessCount??0:0,p=g>0?`This ends ${u} and its ${g} other ${g===1?"process":"processes"}.`:`This ends ${u} (process ID ${r.id}).`,h=`${c?"Force ":""}Kill ${u}?`;if(!await ce(h,m,p,"Kill Anyway")){v({title:`Canceled Killing ${u}`,style:o.Toast.Style.Failure});return}let b=new Set(d.map(x=>x.id)),C=je(r);await Q({subject:u,isPlural:!1,kill:x=>ln(r,d,x),removeRows:()=>n(x=>x.filter(O=>!b.has(O.id))),startedByService:C?{process:r,lookup:Promise.race([Ae(C.slice(1),A.startedAtById).catch(()=>{}),new Promise(x=>setTimeout(()=>x(void 0),ss))])}:void 0},c)},je=r=>{if(!y)return;let c=ve(r.id,A.parentById,A.startedAtById),d=c.findIndex(b=>A.nameById.get(b)?.toLowerCase()==="services");if(d<1)return;let m=c[d-1],u=(A.pathById.get(m)??"").toLowerCase(),g=(A.pathById.get(c[d])??"").toLowerCase(),p=g.endsWith("\\system32\\services.exe")?g.slice(0,-21):void 0,h=p?u.startsWith(p):/^[a-z]:\\windows\\/.test(u);if(!(A.nameById.get(m)?.toLowerCase()==="svchost"||h))return c.slice(0,d)},le=async(r,c)=>{let d=gn[c],m=await v({title:`${d.ing} ${r.displayName}`,style:o.Toast.Style.Animated}),u=(p,h,b,C)=>{if(!m){v({style:p,title:h,message:b,primaryAction:C});return}m.style=p,m.title=h,m.message=b,m.primaryAction=C},g=()=>X(p=>Se(p,r.name));We.current.add(r.name.toLowerCase());try{let p=r.startMode;if(c==="disable"){let C={name:r.name,displayName:r.displayName,restoreTo:r.startMode,pathHash:r.pathHash};p=(await X(O=>ht(O,C,r.startMode))).find(O=>O.name.toLowerCase()===r.name.toLowerCase())?.restoreTo??p}let h=await Vt({name:r.name,pathHash:r.pathHash},c,p),b="startMode"in h&&h.startMode==="Disabled";if(c==="disable"&&!b&&r.startMode!=="Disabled"&&await g().catch(()=>{}),h.outcome==="cancelled"){u(o.Toast.Style.Failure,`Canceled ${d.ing} ${r.displayName}`,"Administrator access was not granted.");return}if(h.outcome==="refused"){c==="enable"&&(h.reason==="gone"||h.reason==="already-enabled")&&await g().catch(()=>{}),u(o.Toast.Style.Failure,`Did Not ${d.now} ${r.displayName}`,`${os[h.reason]} Nothing was changed.`),Z(!0);return}if(h.outcome==="unchanged"){u(o.Toast.Style.Failure,`Failed to ${d.now} ${r.displayName}`,"Windows did not allow it.");return}c==="disable"?u(o.Toast.Style.Success,`Disabled ${r.displayName}`,h.isRunning?"Windows has not stopped it yet, so it may run until the next restart. Enable it again under Disabled Services.":"Enable it again under Disabled Services.",{title:"Enable Again",onAction:()=>le({...r,startMode:p},"enable")}):c==="enable"?(await g().catch(()=>{}),u(o.Toast.Style.Success,`Enabled ${r.displayName}`,h.isRunning?void 0:"It is set up as before, but it did not start now.")):u(o.Toast.Style.Success,`Stopped ${r.displayName}`),Z(!0)}catch(p){u(o.Toast.Style.Failure,`Failed to ${d.now} ${r.displayName}`,p instanceof Error?p.message:void 0)}},de=async(r,c,d)=>{let m=r.processName,u=gn[c],g=d;if(!g){let C=await v({title:"Looking for the Service",style:o.Toast.Style.Animated});try{g=await Ae(ve(r.id,A.parentById,A.startedAtById),A.startedAtById)}catch{g=void 0}await C?.hide().catch(()=>{})}if(!g){v({title:`${m} Is Not Run by a Service`,style:o.Toast.Style.Failure});return}let p=Ie(g);if(p!=="allowed"){v({title:`Cannot ${u.now} ${g.displayName}`,message:p==="part-of-windows"?"It is part of Windows.":p==="shared-process"?"It shares its process with other Windows services.":p==="needed-by-others"?`These running services depend on it: ${g.runningDependents.join(", ")}.`:"Its name cannot be used in a command.",style:o.Toast.Style.Failure});return}let h=c==="stop"?"Stopping it asks Windows to end the service. It stays off until something starts it again or Windows restarts.":"Disabling it asks Windows to end the service and not to start it again, until you enable it under Disabled Services.";if(!await(0,o.confirmAlert)({title:`${u.now} ${g.displayName}?`,message:`${m} is run by the Windows service ${g.name}. ${h}`,icon:{source:o.Icon.Warning,tintColor:o.Color.Orange},primaryAction:{title:`${u.now} Service`,style:o.Alert.ActionStyle.Destructive}})){v({title:`Canceled ${u.ing} ${g.displayName}`,style:o.Toast.Style.Failure});return}await le({name:g.name,displayName:g.displayName,startMode:g.startMode,pathHash:Bt(g.path)},c)},ze=async(r,c=!1)=>{let d=r.processName;if(d==="-"){v({title:"Cannot Kill All for Unnamed Processes",style:o.Toast.Style.Failure});return}let m=`${c?"Force ":""}Kill all "${d}" processes?`,u=`This ends every running process named "${d}".`;if(!await ce(m,[d],u,"Kill Anyway")){v({title:`Canceled Kill All ${d}`,style:o.Toast.Style.Failure});return}await Q({subject:`All "${d}" Processes`,isPlural:!0,kill:g=>dn(d,g),removeRows:()=>n(g=>g.filter(p=>p.processName!==d))},c)},Je=async(r,c=!1)=>{let d=Ee(r,A.startedAtById),m=Ve(r),u=r.processName==="-"?`process ${r.id}`:r.processName;if(!_(r)){He(u,new Error("A launchable executable or app bundle path is required."));return}let g=`${c?"Force ":""}Restart ${u}?`,p=`This ends ${u} and starts it again.`;if(!await ce(g,m,p,"Restart Anyway")){v({title:`Canceled Restarting ${u}`,style:o.Toast.Style.Failure});return}try{await pn(r,d,c),v({title:`Restarted ${u}`,style:o.Toast.Style.Success})}catch(h){He(u,h)}finally{Z(!0)}},Dn=r=>{let c=[],m=(r.processName?.trim()??"").toLowerCase(),u=g=>{let p=g?.trim();p&&p.toLowerCase()!==m&&(c.some(h=>h.toLowerCase()===p.toLowerCase())||c.push(p))};return r.type==="aggregatedApp"&&(u(r.appName),r.childProcessCount!=null&&r.childProcessCount>0&&u(`${r.childProcessCount+1} processes`)),Pn&&u(r.id.toString()),bn&&u(r.path),c.length>0?c.join(" - "):void 0},On=async()=>{let r=!j;await o.LocalStorage.setItem(xe,r),oe(r),q(M),await(0,o.showToast)({title:`${r?"Enabled":"Disabled"} App Grouping`})},ue=ae.length,Wn=I&&(ue===0||s),Xe=r=>{let c=_(r),d=je(r)!==void 0,m=Mn(r);return(0,S.jsx)(o.List.Item,{id:String(r.id),title:r.processName,subtitle:Dn(r),icon:m,accessories:[{text:me(r.cpu),icon:{source:"cpu.svg",tintColor:o.Color.PrimaryText},tooltip:`% CPU: ${r.cpu.toFixed(2)}%`},{text:Qe(r.mem),icon:{source:"memorychip.svg",tintColor:o.Color.PrimaryText},tooltip:`Memory: ${et(r.mem)}`},...r.gpu===void 0?[]:[{text:me(r.gpu),icon:{source:"gpu.svg",tintColor:o.Color.PrimaryText},tooltip:`% GPU: ${r.gpu.toFixed(1)}%`}]],actions:s?void 0:(0,S.jsxs)(o.ActionPanel,{children:[(0,S.jsx)(o.Action,{title:"Kill",icon:o.Icon.XMarkCircle,onAction:()=>qe(r)}),(0,S.jsx)(o.Action,{title:"Force Kill",icon:o.Icon.XMarkCircle,onAction:()=>qe(r,!0)}),c?(0,S.jsx)(o.Action,{title:"Restart",icon:o.Icon.RotateAntiClockwise,shortcut:{macOS:{modifiers:["cmd","opt"],key:"r"},Windows:{modifiers:["ctrl","alt"],key:"r"}},onAction:()=>Je(r)}):null,c?(0,S.jsx)(o.Action,{title:"Force Restart",icon:o.Icon.RotateAntiClockwise,shortcut:{macOS:{modifiers:["cmd","opt","shift"],key:"r"},Windows:{modifiers:["ctrl","alt","shift"],key:"r"}},onAction:()=>Je(r,!0)}):null,(0,S.jsx)(o.Action,{title:"Kill All",icon:o.Icon.XMarkCircleFilled,shortcut:{modifiers:["opt"],key:"return"},onAction:()=>ze(r)}),(0,S.jsx)(o.Action,{title:"Force Kill All",icon:o.Icon.XMarkCircleFilled,shortcut:{modifiers:["opt","shift"],key:"return"},onAction:()=>ze(r,!0)}),d?(0,S.jsx)(o.Action,{title:"Stop Service",icon:o.Icon.Stop,onAction:()=>de(r,"stop")}):null,d?(0,S.jsx)(o.Action,{title:"Disable Service",icon:o.Icon.MinusCircle,onAction:()=>de(r,"disable")}):null,r.path==null?null:(0,S.jsx)(o.Action.CopyToClipboard,{title:"Copy Path",content:r.path,shortcut:o.Keyboard.Shortcut.Common.CopyPath}),(0,S.jsx)(o.Action,{title:"Reload",icon:o.Icon.ArrowClockwise,shortcut:o.Keyboard.Shortcut.Common.Refresh,onAction:()=>Y(!0)}),(0,S.jsx)(o.Action,{title:`${j?"Disable":"Enable"} App Grouping`,icon:o.Icon.AppWindow,shortcut:{modifiers:["shift"],key:"tab"},onAction:On})]})},r.id)};return(0,S.jsxs)(o.List,{isLoading:Wn,searchBarPlaceholder:"Filter by name",onSearchTextChange:r=>{wn(r),q(M)},onSelectionChange:r=>{Le.current=r},pagination:{pageSize:M,hasMore:Ge.hasMore,onLoadMore:()=>q(r=>r+M)},searchBarAccessory:(0,S.jsx)(o.List.Dropdown,{id:Yr,tooltip:"Sort",storeValue:!0,defaultValue:fn,onChange:r=>{Nt(r)&&(Tn(r),q(M))},children:(0,S.jsxs)(o.List.Dropdown.Section,{title:"Sort By",children:[(0,S.jsx)(o.List.Dropdown.Item,{title:"CPU Usage",value:"cpu"}),(0,S.jsx)(o.List.Dropdown.Item,{title:"Memory Usage",value:"memory"}),y?(0,S.jsx)(o.List.Dropdown.Item,{title:"GPU Usage",value:"gpu"}):null]})}),children:[w?(0,S.jsx)(o.List.EmptyView,{title:"Failed to Fetch Processes",description:w}):null,!w&&!I&&ue===0?(0,S.jsx)(o.List.EmptyView,{title:"No Processes Found"}):null,Be.length>0?(0,S.jsx)(o.List.Section,{title:"Not Responding",children:Be.map(Xe)}):null,(0,S.jsx)(o.List.Section,{title:"Processes",subtitle:s?"Updating\u2026":`${ue} running \xB7 up ${tt((0,hn.uptime)())}`,children:Ge.items.map(Xe)}),Ue.length>0?(0,S.jsx)(o.List.Section,{title:"Disabled Services",children:Ue.map(r=>(0,S.jsx)(o.List.Item,{id:`service:${r.name.toLowerCase()}`,title:r.displayName,subtitle:r.name,icon:{source:o.Icon.MinusCircle,tintColor:o.Color.SecondaryText},accessories:[{tag:"Disabled"}],actions:(0,S.jsxs)(o.ActionPanel,{children:[(0,S.jsx)(o.Action,{title:"Enable Service",icon:o.Icon.Play,onAction:()=>le({name:r.name,displayName:r.displayName,startMode:r.restoreTo,pathHash:r.pathHash},"enable")}),(0,S.jsx)(o.Action,{title:"Remove from List",icon:o.Icon.Trash,onAction:()=>X(c=>Se(c,r.name)).catch(()=>v({title:"Could Not Remove It from the List",style:o.Toast.Style.Failure}))})]})},`service:${r.name.toLowerCase()}`))}):null]})}
