import React, {useLayoutEffect, useRef} from 'react'
import {axes,fmt,val} from './metrics.js'
import {marks} from './brandIcons.js'
import {throughputSplit} from './servingState.js'

export function RunTip({point,x,y,selected}) {
  const tip=useRef(null)
  const {run,color,reference}=point
  const [vendor,engine]=marks(run)
  const split=throughputSplit(run)
  useLayoutEffect(()=>{
    const card=tip.current
    const w=card.offsetWidth,h=card.offsetHeight
    const box=card.parentElement.getBoundingClientRect()
    const gap=16
    const right=box.width-point.x
    const side=right>=w+gap||point.x>=w+gap
    const left=side?(right>=w+gap?point.x+gap:point.x-gap-w):(box.width-w)/2
    const above=point.y+box.top,below=window.innerHeight-above
    const top=side?point.y-h/2:(below>=h+gap||below>=above?point.y+gap:point.y-gap-h)
    const min=side?Math.max(0,6-box.top):6-box.top
    const max=side?Math.min(box.height-h,window.innerHeight-box.top-h-6):window.innerHeight-box.top-h-6
    card.style.transform='translate('+Math.round(left)+'px,'+Math.round(Math.max(min,Math.min(max,top)))+'px)'
  },[point,selected])
  return <div ref={tip} className="run-tip" role="tooltip" style={{'--series':color}}>
    {reference?<><strong>1/3 B300 · vLLM 辅助线</strong>
      <div className="row"><span>输出吞吐/卡 × 1/3</span><b>{fmt(run.rate/3,1)} tok/s/卡</b></div>
      <small>仅作折算参考，不参与选优和导出</small></>:<>
      <div className="row tip-head"><strong><i/>{vendor&&<img src={vendor} alt=""/>}{run.chip}{run.key==='asc'&&' · '+run.soc.slice(-4)}</strong>
        <span>{engine&&<img src={engine} alt=""/>}{run.engine}</span></div>
      <div className="tip-meta">{run.precision}　·　{run.cards} 卡　·　{run.concurrency} 并发　·　{run.version}</div>
      <div className="tip-metrics">{[y,x].map(k=><div key={k}><small>{axes[k].label}</small>
        <div><b>{val(run,k)}</b> {axes[k].unit}</div></div>)}</div>
      {split&&<div className="tip-split">
        <div className="row"><span>每卡吞吐构成</span><span>{val(run,'totalRate')} tok/s/卡</span></div>
        <div className="split-rail" aria-hidden="true"><div style={{width:split.input+'%'}}/></div>
        <div className="row"><span>输入 {val(run,'inputRate')} · {split.input}%</span><span>输出 {val(run,'rate')} · {split.output}%</span></div>
      </div>}
      <small className="tip-prompt">{selected?'已选中此运行':'点击测点选中此运行'}</small>
    </>}
  </div>
}
