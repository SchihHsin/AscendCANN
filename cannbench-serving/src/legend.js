import {allSoc,isHidden} from './metrics.js'

export function hasHidden(eligible,s) {
  return eligible.some(run=>isHidden(run,s.hide,s.soc))
}

export function summaryKeys(x,y) {
  return [...new Set(['concurrency',x,y])]
}

// Only map a previous SoC to a new one when there is one unambiguous version.
export function selectedRun(runs,{run,soc}) {
  if(!run) return
  const exact=runs.find(r=>r.id===run)
  if(exact||soc===allSoc) return exact
  const [key,load]=run.split('-')
  return runs.find(r=>r.key===key&&r.concurrency===Number(load))
}
