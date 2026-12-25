const EN={
skip:"Skip to results",navResults:"Results",navHistory:"History",navMethod:"Method",heroTitle:"How much <em>plátano power</em> does your AI have?",heroText:"An open benchmark for how artificial intelligence understands, creates and reasons in a Dominican context. With respect, evidence and no posturing.",heroCta:"Explore results ↓",heroCode:"View code and challenges ↗",public:"Open source",agnostic:"Provider agnostic",snapshotTitle:"BENCHMARK STATUS",challenges:"Challenges",challengeHint:"Language, culture and creation",reviewed:"Reviewed systems",reviewedHint:"Fully reviewed reports",pilotCount:"Registered pilots",pilotHint:"Not equivalent to a score",scope:"Scope",scopeHint:"Assessable output types",scopeTag:"THE TESTING GROUND",modTitle:"More than words.",modText:"Actual outputs matter. Text describing an image or song is not a generated artifact.",text:"Text",textHint:"Understanding · context · reasoning",image:"Image",imageHint:"Design · accuracy · visual story",audio:"Audio",audioHint:"Originality · rhythm · clarity",multimodal:"Image + audio",multiHint:"Cross-format coherence",document:"Document",docHint:"Execution · verifiable artifacts",resultsTag:"LIVE RESULTS",resultsTitle:"Performance, unfiltered.",resultsText:"Coverage is not quality. Results are comparable only within the same track, scope and evaluation conditions.",loading:"Loading benchmark data…",filterTrack:"Track",filterProvider:"Provider",filterCoverage:"Coverage",all:"All",coverageFull:"100%",coveragePartial:"Partial",coverageNone:"Not run",unknown:"Unavailable",showSynthetic:"Show synthetic fixtures",reset:"Reset",reviewPanel:"Evaluation reports",reviewPanelDesc:"Reviewed scores and runs awaiting evaluation.",model:"Model / system",track:"Track",status:"Status",coverage:"Coverage",score:"Plátano Power",scopeCol:"Scope",details:"Details",pilotsTitle:"Pilots / availability",pilotsDesc:"Access and response log. These pilots are not reviewed scores.",unranked:"UNRANKED",scopeWarning:"A partial run does not represent all 90 challenges. Synthetic fixtures validate infrastructure, not model ability. Unavailable models are logged as such; no score is invented.",historyTag:"TRACKING",historyTitle:"A history, not a snapshot.",historyText:"Each run is dated. History records changes, scope and coverage; it does not promise comparability across versions.",historyPanel:"Score history",historyLabel:"PUBLISHED DATA",historyNoScore:"No reviewed series yet.",historyNoScoreText:"Results will be posted as human reviews are completed. No imaginary lines.",date:"Date",methodTag:"HOW WE MEASURE",methodTitle:"Culture with rigor.",methodText:"Dominican identity is not a template. We assess utility, accuracy and creativity, not a caricature of how someone 'should' speak.",weights:"Five dimensions",comprehension:"Comprehension",culture:"Culture & context",register:"Pragmatics & register",completion:"Task completion",respect:"Calibration & respect",tracks:"Separate tracks",textTrack:"Text model",textTrackText:"Same instructions, without external tools.",nativeTrack:"Native multimodal",nativeTrackText:"The model's ability to receive or produce the actual artifacts.",harnessTrack:"Tool-equipped agent",harnessTrackText:"Harness, permissions and spend are part of the result.",reviewProcess:"The process",step1:"Run and retain the real output.",step2:"Validate format and constraints.",step3:"Blind review by independent evaluators.",step4:"Publish coverage, score and uncertainty.",scoring:"Read the full protocol ↗",contribute:"CONTRIBUTE",contributeTitle:"Built together.",contributeText:"We're seeking voices from the island and diaspora to review challenges, test tools and improve the benchmark.",join:"Contribute on GitHub ↗",footer:"Dominican AI Benchmark · Open source project · MIT",arenaTag:"SIX ARENAS",arenaTitle:"Choose your challenge.",arenaText:"Explore six distinct skills. Every badge requires actual evidence, never a claim of cultural identity.",arena1:"Dominican Spanish",arena1Text:"Meaning, idioms and social context",arena2:"Culture & knowledge",arena2Text:"History, traditions and everyday life",arena3:"Local knowledge",arena3Text:"Geography and practical reasoning",arena4:"Tone & communication",arena4Text:"Register, audience and nuance",arena5:"Visual creation",arena5Text:"Actual images, art direction and accuracy",arena6:"Music & audio",arena6Text:"Original audio, clarity and musical craft",arenaQuest:"Evidence quest",levels:"Evidence levels",levelRule:"Badges are granted only for a fully reviewed, full-scope run. They reflect a score in the selected track, not cultural identity.",level0:"SEED",level1:"SPROUT",level2:"BUNCH",level3:"PLÁTANO POWER",submitRun:"Submit a run ↗",submitChallenge:"Propose a challenge ↗"
};
Object.assign(EN,{navCatalog:"Models",openChallenge:"View challenges and criteria ↗",medalPending:"No badges awarded yet. Review is pending.",catalogTag:"MODEL CATALOG",catalogTitle:"On the test list.",catalogText:"The registry includes open- and closed-weight models. Listing does not imply access or completed evaluation.",catalogPanel:"Model registry",openness:"Weights",openWeights:"Open",closedWeights:"Closed",verifyLicense:"Verify license",catalogSource:"Source",workflowTag:"TOOLS & AUTOMATION",workflowTitle:"Same task, different systems.",workflowText:"Harnesses planned for evaluation. Inclusion does not establish access or a completed run.",schedulerUnknown:"Run status unavailable",workflowLink:"How to run a benchmark ↗",references:"Research references ↗"});
const DYN={
es:{updated:"Datos actualizados",ready:"Datos cargados. Los informes incompletos y los pilotos permanecen sin ranking.",loadError:"No se pudieron cargar los datos de resultados. Los totales de desafíos provienen de la versión publicada; no se infieren resultados.",noReports:"Aún no hay informes revisados publicados.",noReportText:"Los resultados aparecerán cuando se registren las ejecuciones y se complete la revisión.",filtered:"Sin resultados con estos filtros.",filteredText:"Cambia la pista, proveedor o cobertura.",noPilot:"No hay pilotos disponibles para estos filtros.",reviewed:"Revisado",pending:"Revisión pendiente",unavailable:"No disponible",synthetic:"Fixture sintético",partial:"Alcance parcial",full:"Suite completa",level:"Medalla",level0:"Semilla",level1:"Brote",level2:"Racimo",level3:"Plátano Power",evidence:"Evidencia",unknown:"Sin verificar",open:"Pesos abiertos",closed:"Modelo cerrado",attempts:"Intentos",challenges:"Desafíos",repetitions:"Repeticiones",conditional:"Calidad revisada condicional",ci:"IC 95% por desafío",median:"Latencia mediana",p95:"Latencia p95",statuses:"Estados",mode:"Modalidad",reviewedReports:"informes",responses:"respuestas",notScored:"Sin nota",pilot:"Piloto",configured:"Registrado",coverage:"Cobertura",harness:"Arnés",noHistory:"Sin puntuación revisada para los filtros.",modeText:"Texto",modeImage:"Imagen",modeAudio:"Audio",modeMulti:"Imagen + audio",modeDoc:"Documento",questComplete:"Evidencia completa",questPartial:"Evidencia parcial",questNone:"Sin evidencia revisada",run:"Informe",notRanked:"No comparable fuera de su pista/alcance",notEvaluated:"Sin evaluar",unreviewed:"Sin revisión",coverageQuest:"Cobertura",modelAccess:"Acceso al modelo"},
en:{updated:"Data updated",ready:"Data loaded. Incomplete reports and pilots remain unranked.",loadError:"Result data could not be loaded. Challenge totals reflect the published release; no results are inferred.",noReports:"No reviewed reports published yet.",noReportText:"Results will appear once runs are logged and human review is complete.",filtered:"No results match these filters.",filteredText:"Change the track, provider or coverage.",noPilot:"No pilots match these filters.",reviewed:"Reviewed",pending:"Review pending",unavailable:"Unavailable",synthetic:"Synthetic fixture",partial:"Partial scope",full:"Full suite",level:"Badge",level0:"Seed",level1:"Sprout",level2:"Bunch",level3:"Plátano Power",evidence:"Evidence",unknown:"Unverified",open:"Open weights",closed:"Closed model",attempts:"Attempts",challenges:"Challenges",repetitions:"Repetitions",conditional:"Conditional reviewed quality",ci:"95% challenge-cluster CI",median:"Median latency",p95:"p95 latency",statuses:"Statuses",mode:"Modality",reviewedReports:"reports",responses:"responses",notScored:"Not scored",pilot:"Pilot",configured:"Logged",coverage:"Coverage",harness:"Harness",noHistory:"No reviewed scores for the filters.",modeText:"Text",modeImage:"Image",modeAudio:"Audio",modeMulti:"Image + audio",modeDoc:"Document",questComplete:"Complete evidence",questPartial:"Partial evidence",questNone:"No reviewed evidence",run:"Report",notRanked:"Not comparable outside its track/scope",notEvaluated:"Not evaluated",unreviewed:"Unreviewed",coverageQuest:"Coverage",modelAccess:"Model access"}
};
let lang="es", state=null, loadFailed=false;
const esCopy=new Map();
const MODE={text:"modeText",image:"modeImage",audio:"modeAudio","image+audio":"modeMulti",document:"modeDoc"};
const fmt=(n,precision=1)=>typeof n==="number"&&Number.isFinite(n)?new Intl.NumberFormat(lang,{maximumFractionDigits:precision}).format(n):"—";
const txt=k=>DYN[lang][k]??k;
const finite=n=>typeof n==="number"&&Number.isFinite(n);
export const percent=v=>finite(v)&&v>=0&&v<=1?Math.round(v*1000)/10:null;
export function eligibleScore(r){return !!(r&&r.score_status==="reviewed"&&!r.synthetic_fixture&&finite(r.fixed_scope_platano_power)&&r.fixed_scope_platano_power>=0&&r.fixed_scope_platano_power<=100)}
export function coverageBucket(v){const p=percent(v);return p===null?"unknown":v===1?"full":v===0?"none":"partial"}
export function badgeLevel(r){if(!eligibleScore(r)||r.ranking_eligible!==true||r.full_dataset_scope!==true||r.coverage!==1)return null;const n=r.fixed_scope_platano_power;return n<25?0:n<50?1:n<75?2:3}
export function normalizeData(raw){if(!raw||typeof raw!=="object"||!Array.isArray(raw.reports)||!Array.isArray(raw.pilots)||!Array.isArray(raw.history)||!Number.isInteger(raw.challenge_count)||raw.challenge_count<1)throw new Error("Invalid result data");return {...raw,reports:raw.reports.filter(r=>r&&typeof r.config==="object"&&r.config),pilots:raw.pilots.filter(p=>p&&typeof p==="object"),history:raw.history.filter(h=>h&&typeof h==="object")}}
const safeUrl=url=>{try{const u=new URL(url);return u.protocol==="https:"?u.href:null}catch{return null}};
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=String(text);return a};
const clear=n=>n.replaceChildren();
const q=id=>document.getElementById(id);
const num=(n)=>finite(n)?fmt(n,2):"—";
const pct=n=>percent(n)===null?"—":fmt(percent(n))+"%";
const access=o=>{const entry=(Array.isArray(state?.registry)?state.registry:[]).find(r=>r?.model===o?.model&&r?.provider===o?.provider);const a=o?.model_access??o?.openness??o?.model_openness??entry?.openness;return ["open","open_weights","open-weight","open-weights"].includes(a)?txt("open"):["closed","closed_weights","proprietary"].includes(a)?txt("closed"):txt("unknown")};
const pilotCov=p=>finite(p.completed)&&finite(p.assigned)&&p.assigned>0&&p.completed>=0&&p.completed<=p.assigned?p.completed/p.assigned:null;
const statusLabel=s=>({pending_review:txt("pending"),pilot_pending_review:txt("pending"),unavailable:txt("unavailable"),unavailable_in_pilot:txt("unavailable"),queued:lang==="es"?"En cola":"Queued",reviewed:txt("reviewed")}[s]??String(s??txt("configured")));
const statusClass=s=>/unavailable|unsupported|reject|blocked|fail|error/.test(String(s).toLowerCase())?"unavailable":/reviewed|complete|respond/.test(String(s).toLowerCase())&&!/unreviewed|pending/.test(String(s).toLowerCase())?"reviewed":"pending";
function statusPill(label,cls){return el("span","status "+cls,label)}
function filters(){return {track:q("track").value,provider:q("provider").value,coverage:q("coverage").value,synthetic:q("synthetic").checked}}
export function matchFilter({track,provider,coverage,synthetic},item){return (track==="all"||track===String(item.track??""))&&(provider==="all"||provider===String(item.provider??""))&&(coverage==="all"||coverage===coverageBucket(item.coverage))&&(synthetic||!item.synthetic)}
function actualReportMatch(r,f){return matchFilter(f,{track:r.config.track,provider:r.config.provider,coverage:r.coverage,synthetic:r.synthetic_fixture})}
function empty(id,headline,sub){const n=q(id);clear(n);n.hidden=false;n.append(el("strong","",headline));if(sub)n.append(el("span","",sub))}
function evidence(node,record){const path=typeof record.evidence_path==="string"&&/^[a-zA-Z0-9._/-]+$/.test(record.evidence_path)&&!record.evidence_path.split("/").includes("..")?record.evidence_path:null;for(const val of [record.evidence_url,record.report_url,record.github_url,record.artifact_url,record.url,path?"https://github.com/EnzoVezzaro/dominican-ai-benchmark/blob/main/"+path:null]){const href=safeUrl(val);if(href){const a=el("a","",txt("evidence")+" ↗");a.href=href;a.rel="noopener noreferrer";node.append(a);break}}}
function fillChoices(id,values){const select=q(id),selected=select.value;clear(select);const opt=el("option","",lang==="es"?"Todas":"All");opt.value="all";select.append(opt);for(const value of [...new Set(values.filter(v=>typeof v==="string"&&v))].sort()){const o=el("option","",value);o.value=value;select.append(o)}select.value=[...select.options].some(o=>o.value===selected)?selected:"all"}
function buildDetail(record){
 const d=el("details","report-detail"),s=el("summary","",txt("evidence"));d.append(s);
 const list=el("dl"); const add=(key,value)=>{if(value===undefined||value===null)return;list.append(el("dt","",key),el("dd","",value))};
 add(txt("attempts"),record.assigned);add(txt("repetitions"),record.repetitions);add(txt("harness"),record.config.harness);add(txt("modelAccess"),access(record.config));
 add(txt("conditional"),finite(record.conditional_reviewed_quality)?num(record.conditional_reviewed_quality):null);
 if(Array.isArray(record.challenge_cluster_95ci)&&record.challenge_cluster_95ci.length===2&&record.challenge_cluster_95ci.every(finite))add(txt("ci"),record.challenge_cluster_95ci.map(num).join(" – "));
 add(txt("median"),finite(record.latency_seconds?.median)?num(record.latency_seconds.median)+" s":null);
 add(txt("p95"),finite(record.latency_seconds?.p95)?num(record.latency_seconds.p95)+" s":null);d.append(list);
 for(const [mode,m] of Object.entries(record.mode_breakdown??{})){if(!m||typeof m!=="object")continue;const line=el("p","",(MODE[mode]?txt(MODE[mode]):mode)+" · "+pct(m.coverage)+" · "+(finite(m.fixed_scope_score)&&!record.synthetic_fixture?num(m.fixed_scope_score):txt("notScored")));d.append(line)}
 if(record.statuses&&Object.keys(record.statuses).length)d.append(el("p","",txt("statuses")+": "+Object.entries(record.statuses).map(([k,v])=>k+" "+v).join(" · ")));
 const level=badgeLevel(record);if(level!==null)d.append(el("p","",txt("level")+": "+txt("level"+level)));
 evidence(d,record);return d;
}
function renderReports(f){
 const rows=q("report-rows");clear(rows);q("report-empty").hidden=true;
 const visible=(state?.reports??[]).filter(r=>actualReportMatch(r,f));
 q("report-count").textContent=visible.length+" "+txt("reviewedReports");
 for(const r of visible){
 const tr=el("tr"),m=el("td");m.append(el("span","",r.config.name||r.config.model||"—"),el("small","",[r.config.provider,r.config.model===r.config.name?null:r.config.model].filter(Boolean).join(" · ")||"—"));tr.append(m,el("td","",r.config.track??"—"));
 const st=el("td");const label=r.synthetic_fixture?txt("synthetic"):r.score_status==="reviewed"?txt("reviewed"):txt("pending");st.append(statusPill(label,r.synthetic_fixture?"pending":r.score_status==="reviewed"?"reviewed":"pending"));tr.append(st);
 const cv=el("td","coverage-cell");cv.append(el("span","coverage-value",pct(r.coverage)));const meter=el("div","meter"),bar=el("i");bar.style.width=(percent(r.coverage)??0)+"%";meter.setAttribute("aria-hidden","true");meter.append(bar);cv.append(meter);tr.append(cv);
 const score=el("td");if(eligibleScore(r)){score.append(el("span","score-num",num(r.fixed_scope_platano_power)));const level=badgeLevel(r);if(level!==null)score.append(el("small","badge-level","✦ "+txt("level"+level)));else score.append(el("small","",txt("notRanked")))}else score.append(el("span","muted",txt("notScored")));tr.append(score);
 const scope=el("td","",r.full_dataset_scope===true?txt("full"):txt("partial"));scope.append(el("small","",(r.challenge_count??r.scope_ids?.length??"—")+" "+txt("challenges")));tr.append(scope);
 const details=el("td");details.append(buildDetail(r));tr.append(details);rows.append(tr);
 }
 if(!visible.length)empty("report-empty",state?.reports?.length?txt("filtered"):txt("noReports"),state?.reports?.length?txt("filteredText"):txt("noReportText"));
}
function renderPilots(f){
 const grid=q("pilot-grid");clear(grid);q("pilot-empty").hidden=true;
 const pilots=(state?.pilots??[]).filter(p=>matchFilter(f,{track:p.track,provider:p.provider,coverage:pilotCov(p),synthetic:false}));
 for(const p of pilots){
 const card=el("article","pilot"),h=el("header");h.append(el("span","tag",p.track??txt("pilot")),statusPill(statusLabel(p.status),statusClass(p.status)));card.append(h,el("h4","",p.system||p.model||"—"),el("p","",[p.provider,p.model&&p.model!==p.system?p.model:null].filter(Boolean).join(" · ")||"—"));
 const n=el("div","pilot-n",p.completed==null||p.assigned==null?"—":p.completed+"/"+p.assigned+" ");n.append(el("small","",txt("responses")));card.append(n,el("p","",txt("modelAccess")+": "+access(p)));
 const checks=p.objective_checks;
 if(checks&&Number.isInteger(checks.passed)&&Number.isInteger(checks.total)&&checks.total>0&&checks.passed>=0&&checks.passed<=checks.total){
 const check=el("p","mini-check",checks.passed+"/"+checks.total+" "+(lang==="es"?"comprobaciones objetivas · no es puntuación Plátano Power":"objective checks · not a Plátano Power score"));card.append(check)
 }
 if(p.date)card.append(el("p",null,String(p.date)));
 if(p.notes)card.append(el("p","",Array.isArray(p.notes)?p.notes.join(" · "):String(p.notes)));card.append(el("p","",txt("notScored")));evidence(card,p);grid.append(card);
 }
 if(!pilots.length)empty("pilot-empty",txt("noPilot"));
}
function renderHistory(f){
 const body=q("history-rows");clear(body);const rows=(state?.history??[]).filter(h=>(f.provider==="all"||(state?.registry??[]).some(r=>r.provider===f.provider&&r.model===h.model)||(state?.reports??[]).some(r=>r.config.provider===f.provider&&r.config.model===h.model))&&finite(h.score)&&h.score>=0&&h.score<=100&&(f.track==="all"||f.track===h.track)&&(f.coverage==="all"||f.coverage===coverageBucket(h.coverage))).sort((a,b)=>String(b.date??"").localeCompare(String(a.date??"")));
 q("history-table").hidden=!rows.length;q("history-empty").hidden=!!rows.length;
 for(const h of rows){const tr=el("tr");tr.append(el("td","",h.date??"—"),el("td","",h.model??"—"),el("td","",h.track??"—"),el("td","",num(h.score)),el("td","",pct(h.coverage)));body.append(tr)}
}
function renderCatalog(){
 const rows=q("registry-rows");clear(rows);q("registry-empty").hidden=true;
 const value=q("model-access").value;
 const registry=(Array.isArray(state?.registry)?state.registry:[]).filter(r=>r&&typeof r==="object");
 const category=r=>r.openness==="open_weights"?"open":r.openness==="closed_weights"?"closed":"unknown";
 const visible=registry.filter(r=>value==="all"||category(r)===value);
 for(const r of visible){const tr=el("tr"),m=el("td",null,r.model??"—");m.append(el("small",null,[r.provider,r.revision].filter(Boolean).join(" · ")));tr.append(m,el("td",null,access(r)));const st=el("td");st.append(statusPill(statusLabel(r.status),statusClass(r.status)));tr.append(st);const cell=el("td"),url=safeUrl(r.source);if(url){const a=el("a",null,lang==="es"?"Fuente oficial ↗":"Official source ↗");a.href=url;a.rel="noopener noreferrer";cell.append(a)}else cell.textContent="—";tr.append(cell);rows.append(tr)}
 q("catalog-updated").textContent=state?.catalog_checked?txt("updated")+": "+state.catalog_checked:"";
 if(!visible.length)empty("registry-empty",lang==="es"?"No hay modelos para mostrar.":"No models to display.");
 const h=q("harness-list");clear(h);for(const v of Array.isArray(state?.harnesses)?state.harnesses:[])if(typeof v==="string")h.append(el("span",null,v));
 const sch=state?.scheduler, status=q("scheduler-state"), note=q("scheduler-note");
 if(sch?.scheduled_inference_enabled===false)status.textContent=lang==="es"?"Inferencia programada desactivada":"Scheduled inference disabled";
 else if(sch?.scheduled_inference_enabled===true)status.textContent=lang==="es"?"Inferencia programada activa":"Scheduled inference enabled";
 else status.textContent=lang==="es"?"Estado de ejecución no disponible":EN.schedulerUnknown;
 note.textContent=sch&&finite(sch.default_budget_usd)?(lang==="es"?"Presupuesto por defecto: ":"Default budget: ")+"$"+fmt(sch.default_budget_usd,2)+(sch.paid_or_unverified_remote_calls_require_owner_approval?(lang==="es"?". Llamadas pagadas o remotas sin verificar requieren autorización.":". Paid or unverified remote calls require approval."):""):"";
}
function renderComparisonGroups(f){
 const node=q("comparison-groups");clear(node);node.hidden=true;
 for(const g of state?.comparison_groups??[]){
   if(f.track!=="all"&&g.track!==f.track)continue;
   const entries=g.rows.filter(x=>(f.provider==="all"||x.provider===f.provider)&&(f.coverage==="all"||coverageBucket(x.coverage)===f.coverage));
   if(!entries.length)continue;
   node.hidden=false;const group=el("div","ranking-group");
   group.append(el("h3","", (lang==="es"?"Ranking comparable · ":"Comparable ranking · ")+g.track+" · "+g.challenge_count+" "+txt("challenges")));
   const list=el("ol");
   for(const r of entries){const item=el("li");item.append(el("strong","",r.provider+" · "+r.model),el("span","",num(r.score)+" · "+pct(r.coverage)));list.append(item)}
   group.append(list);node.append(group);
 }
}
function render(){
 const f=filters();renderComparisonGroups(f);renderReports(f);renderPilots(f);renderHistory(f);renderCatalog();
 const eligible=(state?.reports??[]).filter(r=>badgeLevel(r)!==null).length;
 q("medal-state").textContent=eligible?(lang==="es"?"Medallas otorgadas a informes revisados: ":"Badges awarded to reviewed reports: ")+eligible:(lang==="es"?"Todavía no hay medallas otorgadas. La revisión está pendiente.":EN.medalPending);
 const keys=["text","image","audio","image+audio","document"];const cards=document.querySelectorAll("#modality-grid .mod-card");
 for(const [i,mode] of keys.entries()){
 const card=cards[i];if(!card)continue;let mark=card.querySelector(".quest-status");if(!mark){mark=el("span","quest-status");card.append(mark)}
 const matching=(state?.reports??[]).filter(r=>eligibleScore(r)&&finite(r.mode_breakdown?.[mode]?.fixed_scope_score));
 mark.textContent=matching.length?(lang==="es"?"✦ Informes con revisión: ":"✦ Reviewed reports: ")+matching.length:(lang==="es"?"○ Sin resultado revisado":"○ No reviewed result");
 }
 const counts=state?.coverage_by_mode;
 if(counts&&typeof counts==="object")for(const [i,key] of ["text","image","audio","image+audio","document"].entries())if(Number.isInteger(counts[key])&&counts[key]>=0)document.querySelectorAll("#modality-grid .mod-card > strong")[i].textContent=counts[key];
 q("challenge-count").textContent=state?.challenge_count??"90";if(state?.benchmark_version)q("version").textContent="V"+state.benchmark_version;
 q("reviewed-count").textContent=state?new Set(state.reports.filter(eligibleScore).map(r=>[r.config.provider,r.config.model,r.config.harness].join("|"))).size:"—";
 q("pilot-count").textContent=state?state.pilots.length:"—";
 q("updated").textContent=state?.generated_at?txt("updated")+": "+String(state.generated_at).slice(0,16).replace("T"," ")+" UTC":"";
 const dataState=q("data-state");clear(dataState);dataState.dataset.kind=loadFailed?"error":state?"ready":"loading";dataState.append(el("span","dot"),el("span","",loadFailed?txt("loadError"):state?txt("ready"):(lang==="es"?"Cargando datos del benchmark…":EN.loading)));
}
function translate(){
 document.documentElement.lang=lang;q("es").setAttribute("aria-pressed",String(lang==="es"));q("en").setAttribute("aria-pressed",String(lang==="en"));
 for(const n of document.querySelectorAll("[data-i18n]")){const key=n.dataset.i18n;if(!esCopy.has(n))esCopy.set(n,n.innerHTML);if(lang==="es"){n.innerHTML=esCopy.get(n)}else if(EN[key]){if(key==="heroTitle")n.innerHTML=EN[key];else n.textContent=EN[key]}}
 fillChoices("track",[...(state?.reports??[]).map(r=>r.config.track),...(state?.pilots??[]).map(p=>p.track)]);fillChoices("provider",[...(state?.reports??[]).map(r=>r.config.provider),...(state?.pilots??[]).map(p=>p.provider)]);render();
}
async function init(){
 // Public file is generated by benchmark automation; no fabricated local fallback.
 q("es").addEventListener("click",()=>{lang="es";translate()});q("en").addEventListener("click",()=>{lang="en";translate()});
 for(const id of ["track","provider","coverage","synthetic","model-access"])q(id).addEventListener("change",render);
 q("reset").addEventListener("click",()=>{for(const id of ["track","provider","coverage","model-access"])q(id).value="all";q("synthetic").checked=false;render()});
 translate();
 try{const response=await fetch("./data/results.json",{cache:"no-cache"});if(!response.ok)throw Error("HTTP "+response.status);state=normalizeData(await response.json())}catch(e){loadFailed=true;console.warn("Benchmark data unavailable:",e.message)}
 translate();
}
if(typeof document!=="undefined")init();
