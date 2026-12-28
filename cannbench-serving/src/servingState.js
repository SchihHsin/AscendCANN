import {models, versions, precisions, socVersions, series, variantKeys, loads, axes, allSoc, xKeys, yKeys} from './metrics.js'

export const isServing=hash=>hash.split('&')[0]==='#serving'
export const vendors={ascend:'昇腾',nvidia:'NVIDIA'}
export const engines=[...new Set(series.map(s=>s.engine))]
export const quickBase={vendor:'',engine:'',loads:[]}
export const hasEnvironment=(r,s)=>s.precision.includes(r.precision)&&(s.platform==='全部'||r.platform===s.platform)
export const matchesQuick=(r,s)=>(!s.vendor||s.vendor===r.vendor)&&(!s.engine||s.engine===r.engine)
  && (!s.loads.length||s.loads.includes(r.concurrency))

export function throughputSplit({rate,inputRate}) {
  if(!Number.isFinite(rate)||!Number.isFinite(inputRate)||rate<0||inputRate<0||rate+inputRate===0) return null
  const tenths=Math.round(1000*inputRate/(rate+inputRate))
  return {input:tenths/10,output:(1000-tenths)/10}
}

export const base={...quickBase,model:models[0],version:versions[0],x:'speed',y:'rate',precision:precisions,hide:[],platform:'全部',soc:socVersions[0],best:false,view:'chart',run:'asc-128',mode:'dispersed',ref:false,sort:'rate',order:'desc'}
export function fromHash(hash){
  if(!isServing(hash)) return {...base}
  const q=new URLSearchParams(hash.slice(1)), state={...base}
  if(q.get('model')==='DeepSeek V4.1 Flash') q.set('model',models[1])
  if(q.get('soc')==='B300') q.set('platform','B300')
  if(q.get('soc')==='Ascend950DT') q.set('platform','A5')
  for(const [key,opts] of Object.entries({sort:Object.keys(axes),order:['asc','desc'],model:models,version:versions,x:xKeys,y:yKeys,view:['chart','table'],mode:['dispersed','buckets','ttft','tpot'],vendor:Object.keys(vendors),engine:engines,platform:platforms,soc:socs})) {
    if(opts.includes(q.get(key))) state[key]=q.get(key)
  }
  if(state.x===state.y) state.y='rate'
  if(q.has('precision')){
    const list=precisions.filter(p=>q.get('precision').split(',').includes(p))
    if(list.length) state.precision=list
  }
  if(q.has('loads')) state.loads=loads.filter(n=>q.get('loads').split(',').includes(String(n)))
  if(q.has('hide')) state.hide=[...series.map(s=>s.key),...variantKeys].filter(k=>q.get('hide').split(',').includes(k))
  if(q.has('run')) state.run=q.get('run')
  for(const key of ['best','ref']) state[key]=q.get(key)==='1'
  return state
}
export const platforms=['全部',...new Set(series.map(s=>s.platform))]
export const socs=[allSoc,...socVersions]
export function hash(state){
  const q=new URLSearchParams()
  for(const key in base) if(String(state[key])!==String(base[key])) q.set(key,state[key]===true?'1':String(state[key]))
  return '#serving'+(q.size?'&'+q:'')
}
