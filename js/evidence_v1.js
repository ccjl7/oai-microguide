export const gateKeys=['lawful_source_available','exact_source_location_checked','summary_within_source','pathogen_and_infection_defined','phase_not_conflated','phenotype_not_inferred','source_labels_traceable','important_conditions_present','no_unresolved_substantive_conflict','evidence_class_preserved','no_individualized_dosing'];
export function eligibleRecord(r){
 if(!r||r.record_role!=='ACTIVE'||r.qualifies_as_drug_reference!==true||r.source_verification_status!=='EXACT_SOURCE_CHECKED'||!gateKeys.every(k=>r.publication_checks?.[k]===true))return false;
 if(r.publication_status==='REFERENCE_PREVIEW')return r.review_status==='PENDING_REVIEW'&&!r.reviewed_by&&!r.reviewed_at;
 return r.publication_status==='APPROVED_REFERENCE'&&r.review_status==='APPROVED'&&Boolean(r.reviewed_by)&&Boolean(r.reviewed_at);
}
export function selectEvidence(rows,{pathogenId,infectionType,phase}){
 return (Array.isArray(rows)?rows:[]).filter(eligibleRecord).filter(r=>{
  if(infectionType&&r.infection_type!==infectionType&&!(r.applicable_infection_types||[]).includes(infectionType))return false;
  if(phase&&r.therapy_phase!==phase)return false;
  return pathogenId?r.pathogen===pathogenId:phase==='empiric';
 });
}
export function groupEvidence(rows,sources){
 const groups=[];for(let priority=1;priority<=4;priority++){
  const ss=sources.filter(s=>s.priority===priority).map(s=>({source:s,records:rows.filter(r=>eligibleRecord(r)&&r.source_id===s.id&&r.source_priority===priority)})).filter(s=>s.records.length);
  if(ss.length)groups.push({priority,sources:ss});
 }return groups;
}
export function evidenceLabel(r){return r.publication_category||'来源药物资料';}
