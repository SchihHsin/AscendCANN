import React, {useEffect, useRef, useMemo, useState} from 'react'
import {Chart, Interaction, LineController, LinearScale, LineElement, PointElement, Tooltip, Filler} from 'chart.js'
import {marks,chartMark} from './brandIcons.js'
import {axes, fmt, runLabel, title, val, variantId, stroke} from './metrics.js'
import {concurrencyAxis} from './concurrencyAxis.js'
import {RunTip} from './RunTip.jsx'
import {layoutLabels} from './labels.js'
import {makeTimeline} from './timeline.js'

Chart.register(LineController, LinearScale, LineElement, PointElement, Tooltip, Filler)
// For stepped data, read the interval that contains the cursor instead of the nearest boundary.
Interaction.modes.interval=(chart,event)=>{
  const time=chart.scales.x.getValueForPixel(event.x)
  const points=chart.data.datasets[0].data
  if(!chart.isPointInArea(event) || time<points[0].x) return []
  const index=Math.min(points.length-2,points.findLastIndex(p=>p.x<=time))
  return [{element:chart.getDatasetMeta(0).data[index],datasetIndex:0,index}]
}
Chart.defaults.font.family='"HarmonyOS Sans SC","PingFang SC","Microsoft YaHei",Arial,sans-serif'
Chart.defaults.font.size=12

function theme(dark){
  return {grid:dark?'#333c4f':'#e5eaf2',text:dark?'#b9c4d9':'#58647a',ink:dark?'#f1f4fc':'#1c2737',bg:dark?'#202939':'#fff'}
}
function scales(t,xLabel,yLabel){
  const axis={
    type:'linear',beginAtZero:true,
    grid:{color:t.grid,tickLength:0},border:{display:false,dash:[4,4]},
    ticks:{padding:9,color:t.text,maxTicksLimit:8,maxRotation:0},
  }
  const label=text=>({display:true,text,color:t.text,font:{size:13,weight:500},padding:5})
  return {x:{...axis,title:label(xLabel)},y:{...axis,title:label(yLabel)}}
}
const tooltip={
  displayColors:false,backgroundColor:'#141d2fef',padding:13,cornerRadius:9,caretPadding:10,
  titleFont:{size:13,weight:600},bodyFont:{size:13},titleMarginBottom:9,bodySpacing:6,
}
function focusPoint(id,preview) {
  return {
    id:'focusedRun',
    afterEvent(chart,{event}){
      const hit=chart.getActiveElements()[0]
      if(!hit||event.type==='mouseout'||!chart.isPointInArea(event)) {preview(null);return}
      const ds=chart.data.datasets[hit.datasetIndex],run=ds.data[hit.index].run
      const {x,y}=hit.element
      preview(old=>old?.run===run&&old.x===x&&old.y===y?old:
        {x,y,run,reference:ds.reference,color:ds.borderColor})
    },
    resize(){preview(null)},
    afterDatasetsDraw(chart) {
      const {ctx,chartArea}=chart
      const hover=chart.getActiveElements()[0]
      if(hover) {
        const {x,y}=hover.element
        ctx.save()
        ctx.strokeStyle=chart.data.datasets[hover.datasetIndex].borderColor+'bd'
        ctx.setLineDash([4,4])
        ctx.beginPath()
        ctx.moveTo(chartArea.left,y)
        ctx.lineTo(chartArea.right,y)
        ctx.moveTo(x,chartArea.top)
        ctx.lineTo(x,chartArea.bottom)
        ctx.stroke()
        ctx.restore()
        return
      }
      for (const [index,dataset] of chart.data.datasets.entries()) {
        if(muted(chart,dataset)) continue
        const pos=dataset.data.findIndex(d=>d.run?.id===id && !dataset.reference)
        if(pos<0) continue
        const {x,y}=chart.getDatasetMeta(index).data[pos]
        ctx.save()
        ctx.strokeStyle=dataset.borderColor+'82'
        ctx.setLineDash([4,4])
        ctx.beginPath()
        ctx.moveTo(chartArea.left,y)
        ctx.lineTo(x,y)
        ctx.lineTo(x,chartArea.bottom)
        ctx.stroke()
        ctx.fillStyle=dataset.borderColor+'29'
        ctx.beginPath()
        ctx.arc(x,y,13,0,Math.PI*2)
        ctx.fill()
        ctx.restore()
      }
    }
  }
}

function muted(chart,ds){
  const focus=chart.$configFocus
  return focus && focus!==ds.variant && focus!==ds.family
}

function curveLabels(dark,highlight,multi){
  function nearest(chart,event){
    const {x,y}=event
    if(event.type!=='mousemove'||!chart.isPointInArea(event)) return null
    const label=labels?.find(b=>x>=b.x&&x<=b.x+b.width&&y>=b.y&&y<=b.y+b.height)
    if(label) return label.ds.variant
    const hit=chart.getActiveElements()[0]
    if(hit) return chart.data.datasets[hit.datasetIndex].variant
    let key=null,closest=8
    chart.data.datasets.forEach((ds,index)=>{
      const line=chart.getDatasetMeta(index).dataset
      const point=line.interpolate({x},'x')
      for(const p of [point].flat()){
        if(p && Math.abs(p.y-y)<closest){closest=Math.abs(p.y-y);key=ds.variant}
      }
    })
    return key
  }
  let cachedSize,labels
  return {
    id:'curveLabels',
    afterEvent(chart,{event}){
      if(event.type==='mouseout') highlight(null)
      if(event.type==='mousemove') highlight(nearest(chart,event))
    },
    beforeDatasetDraw(chart,{index}){
      chart.ctx.save()
      if(muted(chart,chart.data.datasets[index])) chart.ctx.globalAlpha=0.17
    },
    afterDatasetDraw(chart){chart.ctx.restore()},
    afterDatasetsDraw(chart){
      const {ctx,chartArea:area,data}=chart
      const small=area.width<465
      const font='600 '+(small?'10.5':'12')+'px '+Chart.defaults.font.family
      const size=[area.left,area.right,area.top,area.bottom].join()
      ctx.save()
      ctx.font=font
      if(cachedSize!==size){
        // Each chart instance has fixed datasets. Hover redraws reuse the layout.
        const items=data.datasets.map((ds,index)=>{
          const run=ds.data[0].run
          const [vendor,engine]=marks(run).map(chartMark)
          const hasVersion=multi&&run.key==='asc'
          const chip=(ds.reference?'1/3 ':'')+run.chip+(hasVersion?' · '+run.soc.split(' ').at(-1):'')
          const icon=small?12:15
          const parts=[vendor,chip,'·',engine,small&&hasVersion?'':run.engine].filter(Boolean)
          const gap=small?3:4
          const measures=parts.map(p=>typeof p==='string'?ctx.measureText(p).width:icon)
          const contentWidth=measures.reduce((a,b)=>a+b,0)+gap*(parts.length-1)
          const points=chart.getDatasetMeta(index).data.map(({x,y})=>({x,y}))
          const width=Math.min(area.width-6,Math.ceil(contentWidth)+(small?10:15))
          return {ds,parts,measures,contentWidth,gap,points,width,height:small?20:24,color:ds.borderColor,reference:ds.reference}
        })
        const positions=layoutLabels(items,{left:area.left+3,right:area.right-3,top:area.top+2,bottom:area.bottom-2})
        labels=positions.map((box,i)=>({...items[i],...box}))
        const pending=[...new Set(items.flatMap(i=>i.parts).filter(p=>typeof p!=='string'&&!p.complete))]
        if(pending.length) Promise.allSettled(pending.map(img=>img.decode())).then(()=>{if(chart.canvas) chart.draw()})
        cachedSize=size
      }
      ctx.lineWidth=1.15
      for(const {anchor,end,distance,color,reference,ds} of labels){
        ctx.globalAlpha=muted(chart,ds)?0.22:1
        // Leave the marker itself exposed for hover and selection.
        const offset=Math.min(8/distance,1)
        ctx.strokeStyle=color+'bb'
        ctx.setLineDash(reference?[3,2]:[])
        ctx.beginPath()
        ctx.moveTo(anchor.x+(end.x-anchor.x)*offset,anchor.y+(end.y-anchor.y)*offset)
        ctx.lineTo(end.x,end.y)
        ctx.stroke()
      }
      ctx.setLineDash([])
      ctx.textAlign='left'
      ctx.textBaseline='middle'
      ctx.lineWidth=1
      for(const {x,y,width,height,parts,measures,contentWidth,gap,color,ds} of labels){
        ctx.globalAlpha=muted(chart,ds)?0.38:1
        ctx.lineWidth=chart.$configFocus&&!muted(chart,ds)?1.75:1
        ctx.beginPath()
        ctx.roundRect(x,y,width,height,5)
        ctx.fillStyle=dark?'#1a2230':'#fff'
        ctx.fill()
        ctx.fillStyle=color+(dark?'22':'0d')
        ctx.fill()
        ctx.strokeStyle=color+(dark?'a0':'68')
        ctx.stroke()
        ctx.save()
        ctx.translate(x+width/2,y+height/2)
        const scale=Math.min(1,(width-6)/contentWidth)
        ctx.scale(scale,scale)
        let cursor=-contentWidth/2
        ctx.fillStyle=dark?'#edf3ff':'#263247'
        parts.forEach((part,i)=>{
          const w=measures[i]
          if(typeof part==='string') ctx.fillText(part,cursor,0.5)
          else if(part.complete&&part.naturalWidth){
            const h=w*part.naturalHeight/part.naturalWidth
            const fit=Math.min(w/h,1)
            ctx.drawImage(part,cursor+(w-w*fit)/2,-h*fit/2,w*fit,h*fit)
          }
          cursor+=w+gap
        })
        ctx.restore()
      }
      ctx.restore()
    }
  }
}

export function SweepPlot({runs,active,x,y,onPick,dark,reference,focus,highlight,multi}) {
  const ref=useRef(null)
  const [point,preview]=useState(null)
  useEffect(()=>{
    const t=theme(dark)
    // Never connect different SoC versions into one series when “全部类型” is selected.
    const groups=new Map()
    for(const r of runs){
      const key=variantId(r)
      if(!groups.has(key)) groups.set(key,[])
      groups.get(key).push(r)
    }
    const datasets=[...groups.values()].flatMap(group=>{
      const config=group[0]
      const data=group
        .map(run=>({x:run[x],y:run[y],run})).sort((a,b)=>a.x-b.x)
      const secondary=config.key==='asc'&&groups.size>3&&config.soc!==(active?.soc??runs[0].soc)
      const color=stroke(config,dark)
      const line={
        variant:variantId(config),family:config.key,borderDash:config.dash||[],
        label:runLabel(config),data,borderColor:color,backgroundColor:color,
        pointStyle:config.symbol,pointBorderColor:config.symbol==='star'?color:t.bg,pointBorderWidth:secondary?1.35:1.8,pointHitRadius:8,
        pointRadius:data.map(d=>d.run.id===active?.id?8:secondary?4.6:5.3),pointHoverRadius:8,pointHoverBorderWidth:2,
        borderWidth:secondary?1.6:2.6,cubicInterpolationMode:'monotone',tension:0.25,
      }
      if(config.key!=='nv' || !reference) return [line]
      return [line,{...line,variant:'reference',family:'reference',reference:true,label:'1/3 B300 · vLLM',borderDash:[5,5],borderWidth:2,
        borderColor:'#8992aa',backgroundColor:'#8992aa',pointRadius:3,pointStyle:'rectRot',
        data:data.map(d=>({...d,y:d.y/3}))}]
    })
    const axis=scales(t,title(x),title(y))
    if(x==='concurrency'){
      const values=runs.map(r=>r.concurrency)
      const {min,max}=concurrencyAxis(values,ref.current.clientWidth)
      // Preserve the relative spacing of tested loads, including non-uniform sweeps.
      Object.assign(axis.x,{min,max,beginAtZero:false,afterBuildTicks(scale){
        scale.ticks=concurrencyAxis(values,scale.width).ticks.map(value=>({value}))
      }})
      axis.x.ticks={...axis.x.ticks,autoSkip:false}
    }
    const chart=new Chart(ref.current,{
      type:'line',data:{datasets},plugins:[focusPoint(active?.id,preview),curveLabels(dark,highlight,multi)],
      options:{
        responsive:true,maintainAspectRatio:false,animation:false,clip:false,
        layout:{padding:{top:12,right:18,bottom:0}},scales:axis,
        interaction:{mode:'nearest',intersect:true},
        onHover:(event,els,instance)=>{instance.canvas.style.cursor=els.length&&!datasets[els[0].datasetIndex].reference?'pointer':'default'},
        onClick:(_event,els)=>{
          if(!els.length) return
          const {datasetIndex,index}=els[0]
          if(!datasets[datasetIndex].reference) onPick(datasets[datasetIndex].data[index].run.id)
        },
        plugins:{tooltip:{enabled:false}}
      }
    })
    return ()=>chart.destroy()
  },[runs,active,x,y,dark,reference,onPick,highlight,multi])
  useEffect(()=>{
    const chart=Chart.getChart(ref.current)
    if(!chart) return
    const target=chart.data.datasets.some(ds=>ds.variant===focus||ds.family===focus)?focus:null
    if(chart.$configFocus!==target){
      chart.$configFocus=target
      chart.draw()
    }
  },[focus,runs,active,x,y,dark,reference])
  const curves=[...new Set(runs.map(runLabel))]
  if(reference) curves.push('1/3 B300 · vLLM')
  return <div className={'sweep-plot'+(curves.length>4?' many-curves':'')} onPointerLeave={e=>{if(e.pointerType==='mouse')preview(null)}}>
    <canvas ref={ref} role="img" aria-label={title(y)+'与'+title(x)+'对比，'+curves.join('、')+'。切换表格可逐行查看与选择运行'} />
    {point&&runs.includes(point.run)&&(!point.reference||reference)&&<RunTip point={point} x={x} y={y} selected={point.run.id===active?.id}/>}
  </div>
}

export const timeOptions=[
  ['dispersed','分散吞吐','整组输出吞吐 (tok/s)','从首 Token 到请求结束均摊输出量，再将同一时刻的速率相加。首 Token 前计为零。'],
  ['buckets','60 秒吞吐','整组输出吞吐 (tok/s)','按请求完成时间统计每 60 秒内成功请求的输出 Token 总数，再除以窗口时长。'],
  ['ttft','首 Token 延迟','首 Token 延迟 (s)','按请求发起时间展示从发起到收到首个 Token 的等待时长。'],
  ['tpot','TPOT','生成耗时 (ms/token)','按请求发起时间展示首 Token 之后每个输出 Token 的平均生成耗时。'],
]
export function TimelinePlot({run,mode,dark}){
  const ref=useRef(null)
  const timeline=useMemo(()=>makeTimeline(run),[run])
  useEffect(()=>{
    const t=theme(dark)
    const isRate=mode==='buckets'||mode==='dispersed'
    const data=[...timeline[mode]]
    if(isRate) {
      if(mode==='dispersed') data.unshift({x:0,y:0})
      data.push({x:run.duration,y:data.at(-1).y})
    }
    const label=timeOptions.find(item=>item[0]===mode)[2]
    const axis=scales(t,'运行时间 (s)',label)
    axis.x.max=run.duration
    axis.x.ticks.stepSize=60
    const chart=new Chart(ref.current,{
      type:'line',
      data:{datasets:[{
        label,data,pointRadius:isRate?0:1.9,borderColor:stroke(run,dark),pointBackgroundColor:stroke(run,dark),
        pointHoverRadius:4,fill:isRate,backgroundColor:stroke(run,dark)+'13',borderWidth:isRate?1.8:1.1,
        stepped:isRate?'before':false,
      }]},
      options:{animation:false,responsive:true,maintainAspectRatio:false,scales:axis,
        interaction:{intersect:false,axis:'x',mode:isRate?'interval':'nearest'},
        plugins:{tooltip:{...tooltip,callbacks:{
          title:items=>mode==='buckets'?Math.min(items[0].raw.x,240)+' – '+Math.min(items[0].raw.x+60,300)+' s':fmt(items[0].raw.x,1)+' s',
          label:ctx=>label+'   '+fmt(ctx.raw.y,isRate?0:2),
        }}}}
    })
    return ()=>chart.destroy()
  },[run,mode,timeline,dark])
  return <div className="time-plot"><canvas ref={ref} role="img" aria-label={timeOptions.find(a=>a[0]===mode)[2]+'随时间变化'}/></div>
}
