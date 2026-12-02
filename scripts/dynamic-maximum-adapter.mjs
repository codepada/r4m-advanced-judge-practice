import assert from 'node:assert/strict';
function once(text,before,after){assert.equal(text.split(before).length-1,1,'Accepted dynamic maximum adaptation boundary changed: '+before);return text.replace(before,after);}

// Adapt the generated copy only; vendor/accepted remains byte-for-byte immutable.
export function adaptDynamicMaximum(text,base){
 text=`import {activeMaximumScoreContext,resumedMaximumScoreContext,summaryMaximumScoreText} from '../../../../practice/maximum-score.js';\n`+text;
 text=once(text,'  officialScoreReference: null,','  officialScoreReference: null,\n  summaryMaximumContext: null,');
 text=once(text,"  $('summaryScoreTotal').textContent = `${currentResult().totalScore} / ${MAX_TOTAL_SCORE} pts`;","  $('summaryScoreTotal').textContent = summaryScoreText(currentResult().totalScore);");
 text=once(text,"  $('summaryScoreTotal').textContent = `${result.totalScore} / ${MAX_TOTAL_SCORE} pts`;","  $('summaryScoreTotal').textContent = summaryScoreText(result.totalScore);");
 text=once(text,'function renderDashboardSummaryView() {',`function summaryScoreText(score) {
  return summaryMaximumScoreText(score,{competition:state.competition,teamId:state.team?.id,
    context:state.summaryMaximumContext,historical:state.scoreViewOnly||state.isResubmission});
}

function renderDashboardSummaryView() {`);
 text=once(text,'    judgeId: state.user.judgeId || null,','    judgeId: state.user.judgeId || null,\n    summaryMaximumContext: state.summaryMaximumContext ? structuredClone(state.summaryMaximumContext) : null,');
 text=once(text,"  const selection = mayRestore ? lifecycle.restore(local.record) : 'server';",`  const selection = mayRestore ? lifecycle.restore(local.record) : 'server';
  const maximumActorScope={userId:state.user.id,sessionId:state.session.id,resetGeneration:resetClient.identity?.generation};
  state.summaryMaximumContext=local.error||lifecycle.conflict?null
    :!serverDraft&&!local.record?activeMaximumScoreContext(state.competition,team.id,maximumActorScope)
    :resumedMaximumScoreContext(state.competition,team.id,local.record,selection,maximumActorScope);`);
 text=once(text,'  state.officialScoreReference = null;','  state.officialScoreReference = null;\n  state.summaryMaximumContext = null;');
 return text;
}
