export const normalize=s=>typeof s==='string'?s.normalize('NFKC').toLowerCase().trim().replace(/[\p{P}\p{Z}\s_]/gu,''):'';
function distance(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next;}return prev[b.length];}
export function searchPathogens(dictionary,query,{limit=8}={}){
 const q=normalize(query);if(!q||q.length>120||!Array.isArray(dictionary))return [];
 const tokens=query.toLowerCase().match(/[a-z]+/g)||[];const results=[];
 for(const [order,p]of dictionary.entries()){
  if(p.pathogen_id==='all_pathogens')continue;
  if(['mrsa','mssa'].includes(q)&&p.pathogen_id!==q)continue;
  const canonical=[p.canonical_name_zh,p.canonical_name_en].map(normalize),aliases=(p.aliases||[]).filter(Boolean).map(normalize),all=[...canonical,...aliases];let score=Infinity,kind='';
  if(canonical.includes(q)||p.pathogen_id===q){score=0;kind='标准名/代码精确匹配'}
  else if(aliases.includes(q)){score=1;kind='别名精确匹配'}
  else if(all.some(x=>x.startsWith(q))){score=2;kind='前缀匹配'}
  else if(all.some(x=>x.includes(q))){score=3;kind='部分名称匹配'}
  else if(tokens.length>1&&tokens.every(t=>all.some(x=>x.includes(t)))){score=4;kind='英文分词匹配'}
  else if(/^[a-z]{5,60}$/.test(q)){
   const names=[p.canonical_name_en,...(p.aliases||[])].flatMap(x=>String(x).toLowerCase().match(/[a-z]{5,}/g)||[]);
   const best=Math.min(...names.filter(x=>Math.abs(x.length-q.length)<=2).map(x=>distance(x,q)),Infinity);
   if(best<=(q.length>=9?2:1)){score=10+best;kind='拼写近似，请确认选择'}
  }
  if(Number.isFinite(score))results.push({pathogen:p,score,kind,order});
 }
 return results.sort((a,b)=>a.score-b.score||a.order-b.order).slice(0,limit);
}
