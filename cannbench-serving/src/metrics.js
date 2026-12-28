// Example runs only. These curves are illustrative and never represent device measurements.
export const models = ['Kimi K3.1 Pro', 'DeepSeek V4.1 Flash']
export const series = [
  {key:'asc', chip:'950DT', engine:'vLLM', precision:'C8', platform:'A5', soc:'Ascend950DT', color:'#2864ec', symbol:'circle',
    speed:[328,288,231,167,118,83,58,41], rate:[204,349,550,741,888,990,1050,1011]},
  {key:'nv', chip:'B300', engine:'vLLM', precision:'FP4', platform:'B300', soc:'B300', color:'#029e83', symbol:'rectRounded',
    speed:[384,340,271,207,154,107,78,50], rate:[148,219,337,488,625,733,813,774]},
  {key:'dyn', chip:'B300', engine:'Dynamo-vLLM', precision:'FP4', platform:'B300', soc:'B300', color:'#e58024', symbol:'triangle',
    speed:[361,306,252,195,148,109,78,53], rate:[225,371,591,742,861,966,1095,1081]},
]
export const precisions = ['C8','FP4']
export const versions = ['C2.0','C1.9']
export const axes = {
  speed: {label:'P90 交互性',unit:'tok/s/用户', digits:1},
  rate: {label:'输出吞吐/卡',unit:'tok/s/卡', digits:0},
  concurrency:{label:'并发数',unit:'',digits:0},
  ttft: {label:'P90 首 Token 延迟',unit:'s',digits:2, low:true},
  latency: {label:'P90 端到端延迟',unit:'s',digits:2,low:true},
  tpot:{label:'P90 TPOT',unit:'ms/token',digits:2,low:true},
  req: {label:'请求吞吐',unit:'req/s',digits:2},
  throughput: {label:'总输出吞吐',unit:'tok/s',digits:0},
  input: {label:'输入吞吐',unit:'tok/s',digits:0},
  success: {label:'请求成功率',unit:'%',digits:2},
}
export const xKeys=['speed','concurrency','ttft','latency','tpot','req']
export const yKeys=['rate','throughput','input','req','ttft','latency','tpot','success','speed']
export const fmt=(n,digits=0)=>n==null?'—':n.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits})
export const val=(run,k)=>fmt(run[k],axes[k].digits)
export const title=k=>axes[k].label + (axes[k].unit?' (' + axes[k].unit + ')':'')
export const scheme=r=>r.chip+' · '+r.engine
export const round=(n,d=2)=>Number(n.toFixed(d))

// Mirrors the normalized aggregate fields of the public ServingBench proposal.
// Device count is deployment metadata. Never use 1 as a fallback for an unknown card count.
export function normalize(m,cards) {
  const tpot=m.tpot_ms_per_token?.p90
  const throughput=m.output_token_throughput
  return {
    tpot, speed:tpot>0 ? 1000/tpot : null, throughput,
    rate:cards>0 && throughput!=null ? throughput/cards : null,
    ttft:m.ttft_ms?.p90!=null ? m.ttft_ms.p90/1000 : null,
    latency:m.request_latency_ms?.p90!=null ? m.request_latency_ms.p90/1000 : null,
    req:m.request_throughput, input:m.input_token_throughput,
    success:m.success_rate==null?null:m.success_rate*100,
  }
}
export function makeRuns(model,version) {
  const cards=16, duration=300
  const factor=(model===models[0]?1:1.21)*(version===versions[0]?1:0.91)
  return series.flatMap(({speed,rate,...config},s)=>speed.map((v,i)=>{
    const concurrency=[16,32,64,96,128,192,256,384][i]
    const tpot=1000/(v*factor)
    const ttft=round(([0.27,0.43,0.64,0.95,1.32,1.98,3.3,5.6][i]*[1,1.16,0.94][s])/factor,3)
    const throughput=Math.round(rate[i]*factor*(1+s*(factor-1)*0.15))*cards
    const completed=Math.round(throughput*duration/512)
    const errors=Math.round(completed*(i<4?0:(i-3)**2*0.0004)*(1+s*0.18))
    const ok=completed-errors
    const metrics={
      tpot_ms_per_token:{p90:tpot},ttft_ms:{p90:Math.round(ttft*1000)},
      request_latency_ms:{p90:Math.round(ttft*1000+tpot*(488+11*i))},
      output_token_throughput:throughput,input_token_throughput:Math.round(ok*8192/duration),
      request_throughput:ok/duration,success_rate:ok/completed,
      successful_requests:ok,completed_requests:completed,error_requests:errors,measured_duration:duration,
    }
    return {...config,id:config.key+'-'+concurrency,model,version,cards,concurrency,duration,metrics,...normalize(metrics,cards)}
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
