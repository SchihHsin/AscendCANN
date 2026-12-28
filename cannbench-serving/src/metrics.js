import {latencyStats} from './timeline.js'

// Example runs only. These curves are illustrative and never represent device measurements.
export const models = ['Kimi K3.1 Pro', 'DeepSeek-V4.1-Flash', 'Kimi K3']
export const socVersions = ['9591','9582','9584','9572','9574'].map(id=>'Ascend950DT '+id)
export const allSoc = '全部类型'
// Brand hue stays fixed. Marker and label carry identity when hues are close.
const vendors={
  ascend:{color:'#c7000b',darkColor:'#ff626b'},
  nvidia:{color:'#669c00',darkColor:'#93cd36'},
}
const versionMarks=[
  ['circle','#c7000b','#ff626b'],['rectRot','#a52b37','#ffa4aa'],
  ['triangle','#df4b49','#ff8270'],['rect','#8e1021','#e68a9c'],['star','#d33954','#ff718f'],
]
export const stroke=(config,dark)=>dark?config.darkColor:config.color
export const variantId=r=>r.key+'-'+r.soc.split(' ').at(-1)
export const variantKeys=socVersions.map(soc=>variantId({key:'asc',soc}))
export const isHidden=(r,hide,soc)=>hide.includes(r.key) || (soc===allSoc&&hide.includes(variantId(r)))
export const series = [
  {key:'asc',vendor:'ascend',chip:'950DT',engine:'vLLM',precision:'C8',platform:'A5',soc:socVersions[0],...vendors.ascend,symbol:'circle',
    speed:[328,288,231,167,118,83,58,41], rate:[204,349,550,741,888,990,1050,1011]},
  {key:'nv',vendor:'nvidia',chip:'B300',engine:'vLLM',precision:'FP4',platform:'B300',soc:'B300',...vendors.nvidia,symbol:'rectRounded',
    speed:[384,340,271,207,154,107,78,50], rate:[148,219,337,488,625,733,813,774]},
  {key:'dyn',vendor:'nvidia',chip:'B300',engine:'Dynamo-vLLM',precision:'FP4',platform:'B300',soc:'B300',...vendors.nvidia,
    color:'#497d08',darkColor:'#b2e65f',symbol:'triangle',dash:[9,4],
    speed:[361,306,252,195,148,109,78,53], rate:[225,371,591,742,861,966,1095,1081]},
]
export const precisions = ['C8','FP4']
export const versions = ['C2.0','C1.9']
export const axes = {
  speed: {label:'P90 交互性',unit:'tok/s/用户', digits:1},
  rate: {label:'输出吞吐/卡',unit:'tok/s/卡', digits:0},
  totalRate: {label:'总吞吐/卡',unit:'tok/s/卡',digits:0},
  inputRate: {label:'输入吞吐/卡',unit:'tok/s/卡',digits:0},
  concurrency:{label:'并发数',unit:'',digits:0},
  ttft50:{label:'中位 TTFT',unit:'s',digits:3,low:true},
  ttft99:{label:'P99 TTFT',unit:'s',digits:3,low:true},
  tpot50:{label:'中位 TPOT',unit:'s',digits:5,low:true},
  tpot99:{label:'P99 TPOT',unit:'s',digits:5,low:true},
  latency50:{label:'中位 E2E 延迟',unit:'s',digits:3,low:true},
  ttft: {label:'P90 首 Token 延迟',unit:'s',digits:2, low:true},
  latency: {label:'P90 端到端延迟',unit:'s',digits:2,low:true},
  tpot:{label:'P90 TPOT',unit:'ms/token',digits:2,low:true},
  req: {label:'请求吞吐',unit:'req/s',digits:2},
  throughput: {label:'总输出吞吐',unit:'tok/s',digits:0},
  input: {label:'输入吞吐',unit:'tok/s',digits:0},
  success: {label:'请求成功率',unit:'%',digits:2},
}
export const xKeys=['speed','ttft50','ttft99','concurrency']
export const yKeys=['rate','totalRate','inputRate','ttft50','ttft99','tpot50','tpot99','latency50']
export const fmt=(n,digits=0)=>n==null?'—':n.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits})
export const val=(run,k)=>fmt(run[k],axes[k].digits)
export const title=k=>axes[k].label + (axes[k].unit?' (' + axes[k].unit + ')':'')
export const scheme=r=>r.chip+' · '+r.engine
export const runLabel=r=>scheme(r)+(r.key==='asc'?' · '+r.soc.slice(-4):'')
export const round=(n,d=2)=>Number(n.toFixed(d))

// Mirrors the normalized aggregate fields of the public ServingBench proposal.
// Device count is deployment metadata. Never use 1 as a fallback for an unknown card count.
export function normalize(m,cards) {
  const tpot=m.tpot_ms_per_token?.p90
  const throughput=m.output_token_throughput
  const input=m.input_token_throughput
  const perCard=value=>cards>0 && value!=null ? value/cards : null
  const seconds=ms=>ms==null ? null : ms/1000
  return {
    tpot, speed:tpot>0 ? 1000/tpot : null, throughput,
    rate:perCard(throughput),inputRate:perCard(input),
    totalRate:input==null || throughput==null ? null : perCard(throughput+input),
    ttft50:seconds(m.ttft_ms?.p50),ttft99:seconds(m.ttft_ms?.p99),
    tpot50:seconds(m.tpot_ms_per_token?.p50),tpot99:seconds(m.tpot_ms_per_token?.p99),
    latency50:seconds(m.request_latency_ms?.p50),
    ttft:seconds(m.ttft_ms?.p90),latency:seconds(m.request_latency_ms?.p90),
    req:m.request_throughput, input,
    success:m.success_rate==null?null:m.success_rate*100,
  }
}
export const loads = [16,32,64,96,128,192,256,384]
export function makeRuns(model,version,soc=socVersions[0]) {
  const cards=16, duration=300
  const modelFactor=[1,1.21,1.09][models.indexOf(model)]??1
  const selected=soc===allSoc?socVersions:[socVersions.includes(soc)?soc:socVersions[0]]
  const variants=series.flatMap((c,s)=>c.key==='asc'
    ?selected.map(v=>{
      const index=socVersions.indexOf(v)
      const [symbol,color,darkColor]=versionMarks[index%versionMarks.length]
      return {...c,s,soc:v,symbol,color,darkColor,socFactor:[1,0.88,0.94,0.76,0.82][index]??1}
    })
    :[{...c,s,socFactor:1}])
  return variants.flatMap(({speed,rate,s,socFactor,...config})=>speed.map((v,i)=>{
    const factor=modelFactor*(version===versions[0]?1:0.91)*socFactor
    const concurrency=loads[i]
    const suffix=config.key==='asc'&&config.soc!==socVersions[0]?'-'+config.soc.slice(-4):''
    const id=config.key+'-'+concurrency+suffix
    const tpot=1000/(v*factor)
    const ttft=round(([0.27,0.43,0.64,0.95,1.32,1.98,3.3,5.6][i]*[1,1.16,0.94][s])/factor,3)
    const throughput=Math.round(rate[i]*factor*(1+s*(factor-1)*0.15))*cards
    const completed=Math.round(throughput*duration/512)
    const errors=Math.round(completed*(i<4?0:(i-3)**2*0.0004)*(1+s*0.18))
    const ok=completed-errors
    const metrics={
      ...latencyStats({id,ttft,tpot,throughput,duration}),
      output_token_throughput:throughput,input_token_throughput:Math.round(ok*8192/duration),
      request_throughput:ok/duration,success_rate:ok/completed,
      successful_requests:ok,completed_requests:completed,error_requests:errors,measured_duration:duration,
    }
    return {...config,id,model,version,cards,concurrency,duration,metrics,...normalize(metrics,cards)}
  }))
}

// Global two-axis Pareto frontier. Concurrency is a load condition, not an optimization goal.
export function frontier(runs,x,y) {
  if(x==='concurrency') return runs.filter(a=>!runs.some(b=>a.concurrency===b.concurrency && (b[y]-a[y])*(axes[y].low?-1:1)>0))
  const quality=(a,b,key)=>(a[key]-b[key])*(axes[key].low?-1:1)
  return runs.filter(a=>!runs.some(b=>{
    const dx=quality(b,a,x),dy=quality(b,a,y)
    return dx>=0 && dy>=0 && (dx>0 || dy>0)
  }))
}
export function csv(runs) {
  const cols=['模型','型号','SoC 版本','发布版本','推理框架','精度','卡数',...Object.keys(axes).map(title),'成功请求','错误请求','数据类型']
  return '\ufeff'+[cols,...runs.map(r=>[r.model,r.platform,r.soc,r.version,r.engine,r.precision,r.cards,
    ...Object.keys(axes).map(k=>r[k]==null?'':round(r[k],axes[k].digits)),r.metrics.successful_requests,r.metrics.error_requests,'示例数据'])]
    .map(row=>row.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
