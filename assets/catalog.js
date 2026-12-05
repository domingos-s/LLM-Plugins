"use strict";
const repo = "domingos-s/LLM-Plugins";
const branch = "main";
const github = "https://github.com/" + repo;
const api = "https://api.github.com/repos/" + repo;
const raw = "https://raw.githubusercontent.com/" + repo + "/" + branch + "/";
const cacheKey = "proptaxai.catalog.v1";
const $ = id => document.getElementById(id);
const search = $("search"), category = $("category"), results = $("results"), status = $("status"), refresh = $("refresh");
let plugins = [];
let source = "live";
function pathURL(path) { return path.split("/").map(encodeURIComponent).join("/"); }
function titleFrom(path) { return path.split("/").pop().replace(/\.zip$/i,"").replace(/[-_]+/g," ").replace(/\b\w/g,c=>c.toUpperCase()); }
function node(tag, value, cls) { const n=document.createElement(tag); if(value!==undefined)n.textContent=value; if(cls)n.className=cls; return n; }
function link(label, href) { const a=node("a",label); a.href=href; return a; }
function sizeText(n) { return n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB"; }
function string(v,fallback="") { return typeof v==="string"&&v.trim()?v.trim():fallback; }
function render() {
 const q=search.value.toLowerCase().trim();
 const matches=plugins.filter(p=>(!category.value||p.category===category.value)&&[p.name,p.description,p.category,p.version,p.path,...p.tags].join(" ").toLowerCase().includes(q));
 results.replaceChildren();
 status.textContent=(source==="cache"?"Cached catalog • ":"")+matches.length+" / "+plugins.length+" packages";
 if(!matches.length){
  const e=node("div",undefined,"empty");
  e.append(node("p",plugins.length?"No packages match your search.":"No plugin packages have been published yet."));
  if(!plugins.length)e.append(link("Browse the plugin folder →",github+"/tree/"+branch+"/plugins"));
  results.append(e);return;
 }
 for(const p of matches){
  const card=node("article",undefined,"plugin");
  card.append(node("div",p.category.toUpperCase()+" // "+sizeText(p.size),"meta"),node("h3",p.name),node("p",p.description||"Download the ZIP package to inspect its contents."));
  if(p.version||p.tags.length)card.append(node("div",[p.version?"v"+p.version:"",...p.tags].filter(Boolean).join(" • "),"meta"));
  const links=node("div",undefined,"links");
  links.append(link("↓ DOWNLOAD ZIP",github+"/raw/refs/heads/"+branch+"/"+pathURL(p.path)),link("VIEW SOURCE ↗",github+"/blob/"+branch+"/"+pathURL(p.path)));
  card.append(links);results.append(card);
 }
}
function setPlugins(items, origin) {
 plugins=items.sort((a,b)=>a.name.localeCompare(b.name));source=origin;
 const previous=category.value;category.replaceChildren(new Option("All categories",""));
 for(const name of [...new Set(plugins.map(p=>p.category))].sort())category.add(new Option(name,name));
 if([...category.options].some(o=>o.value===previous))category.value=previous;
 render();
}
async function load(){
 refresh.disabled=true;status.textContent="Scanning GitHub repository…";
 try {
  const response=await fetch(api+"/git/trees/"+branch+"?recursive=1",{cache:"no-cache",headers:{Accept:"application/vnd.github+json"}});
  if(!response.ok)throw new Error("GitHub HTTP "+response.status);
  const data=await response.json();
  if(!Array.isArray(data.tree)||data.truncated)throw new Error("Repository listing incomplete");
  const paths=new Set(data.tree.map(e=>e.path));
  const packages=data.tree.filter(e=>e.type==="blob"&&e.path.startsWith("plugins/")&&/\.zip$/i.test(e.path));
  const items=await Promise.all(packages.map(async e=>{
   const sidecar=e.path.replace(/\.zip$/i,".json");
   let m={};
   if(paths.has(sidecar)){try{const r=await fetch(raw+pathURL(sidecar),{cache:"no-cache"});if(r.ok)m=(await r.json())||{};}catch(err){console.warn("Metadata unavailable:",sidecar,err);}}
   return {path:e.path,name:string(m.name,titleFrom(e.path)),description:string(m.description),category:string(m.category,"Uncategorized"),version:string(m.version),tags:Array.isArray(m.tags)?m.tags.filter(t=>typeof t==="string"):[],size:e.size||0};
  }));
  setPlugins(items,"live");
  try{localStorage.setItem(cacheKey,JSON.stringify(items));}catch{}
 }catch(err){
  console.warn(err);
  try{const saved=JSON.parse(localStorage.getItem(cacheKey)||"null");if(Array.isArray(saved)){setPlugins(saved,"cache");return;}}catch{}
  results.replaceChildren();
  const e=node("div",undefined,"empty");e.append(node("p","GitHub is temporarily unavailable or has limited requests. Refresh later or browse the repository directly."),link("Open plugin folder →",github+"/tree/"+branch+"/plugins"));results.append(e);status.textContent="Repository connection unavailable";
 }finally{refresh.disabled=false;}
}
search.addEventListener("input",()=>{if(plugins.length||source==="cache")render();});
category.addEventListener("change",render);refresh.addEventListener("click",load);load();