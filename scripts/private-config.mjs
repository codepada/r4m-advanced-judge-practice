// Optional LOCAL PREVIEW ONLY. Caller supplies the separately protected snapshot.
// Returns an in-memory configuration; never writes a file or reads a database.
export function privatePracticeConfig(s){
 if(s.notForPublication!==true||s.teams?.length!==86||s.judges?.length!==8)throw new Error('PRIVATE_SNAPSHOT_INVALID');
 const c={id:'practice-competition',eventId:'practice-event',moduleId:'r4m-advanced',name:s.competition.name,ruleVersion:s.competition.rule_version,settings:structuredClone(s.competition.settings)};
 const cats=s.categories.map((x,i)=>({id:'practice-category-'+i,competitionId:c.id,displayName:x.display_name,code:x.code,active:true}));
 const categoryMap=new Map(s.categories.map((x,i)=>[x.id,cats[i].id]));
 const teamMap=new Map(s.teams.map((t,i)=>[t.id,'practice-team-'+i]));
 const result={synthetic:false,competition:c,categories:cats,lottery:structuredClone(s.lottery),
  teams:s.teams.map(t=>({id:teamMap.get(t.id),eventId:c.eventId,competitionId:c.id,categoryId:categoryMap.get(t.category_id),category:t.category,teamNumber:t.visibleTeamNumber,name:t.name,country:t.country,active:true,status:'NOT_STARTED',metadata:{...structuredClone(t.metadata),r4mRegistration:{version:1,generatedTeamNumber:true}}})),
  judges:s.judges.map(j=>({id:'practice-judge-'+j.judgeId,judgeId:j.judgeId,displayName:'Practice Judge '+j.judgeId,teamIds:j.teamIds.map(t=>teamMap.get(t))}))};
 if(result.teams.some(t=>!t.categoryId||t.teamNumber)||result.judges.some(j=>j.teamIds.some(id=>!id)))throw new Error('PRIVATE_ROSTER_MAPPING_INVALID');
 return result;
}
