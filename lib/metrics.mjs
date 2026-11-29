export function calculateMetrics({ leads=0, firstVisits=0, revenue=0, spend, variableCosts }) {
 const divide = (total,count) => count > 0 ? total / count : null;
 return {
  conversion:divide(firstVisits,leads),
  cpl:spend===undefined?null:divide(spend,leads),
  cac:spend===undefined?null:divide(spend,firstVisits),
  contribution:variableCosts===undefined?null:revenue-variableCosts
 };
}