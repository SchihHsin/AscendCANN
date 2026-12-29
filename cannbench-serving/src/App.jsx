import React, {useState, useCallback, useMemo, useEffect, useRef} from 'react'
import {
  IconArrowDown, IconArrowUp, IconArrowUpRight, IconArrowsSort, IconCheck,
  IconChevronDown, IconChevronRight, IconDownload, IconHelpCircle, IconLink, IconChartLine,
  IconMoon, IconRefresh, IconSun, IconTable, IconX, IconEyeOff, IconArrowBarToUp
} from '@tabler/icons-react'
import {SweepPlot, TimelinePlot, timeOptions} from './Plots.jsx'
import {marks} from './brandIcons.js'
import {OperatorBoard,OperatorHeading,RankTabs} from './OperatorBoard.jsx'
import {operatorBase,operatorFromHash,operatorHash} from './operatorFilters.js'
import {QuickFilters} from './QuickFilters.jsx'
import {hasHidden,summaryKeys,selectedRun} from './legend.js'
import {isServing,base,fromHash,hash,platforms,socs,hasEnvironment,matchesQuick} from './servingState.js'
import {variantId, isHidden, stroke, models, series, versions, allSoc, precisions, makeRuns, axes, xKeys, yKeys, title, fmt, val, scheme, runLabel, frontier, csv} from './metrics.js'

const product='https://cannbench.com'
function Select({label,value,items,set,disabled,inline=false,format,locked=false,hint}) {
  const brand=item=>items===models?(item.startsWith('Kimi')?'kimi':'deepseek'):undefined
  return <label className={inline?'select inline':'select'}>
    <span>{label}{hint&&<small className="field-hint">{hint}</small>}</span>
    <span className="select-box" data-brand={brand(value)}><select aria-label={label} disabled={locked} value={value} onChange={e=>set(e.target.value)}>
      {items.map(item=><option key={item} data-brand={brand(item)} value={item} disabled={disabled===item}>{format ? format(item) : item}</option>)}
    </select><IconChevronDown size={15}/>
    {format===title&&<span className="axis-short" aria-hidden="true">{axes[value].label}</span>}</span>
  </label>
}
function Toggle({checked,change,children}) {
  return <label className="toggle"><input type="checkbox" checked={checked} onChange={e=>change(e.target.checked)}/>{children}</label>
}
function Heading({dark,setDark,help,rankHref}) {
  return <header><div className="header-in">
    <a href={product} className="brand" target="_blank" rel="noreferrer"><img src="./cannbench.svg" alt="CANNBench"/></a>
    <nav>{[['概览','/'],['评测集','/benchmarks'],['排行榜','/leaderboard'],['提交','/submit'],['文档','/docs'],['动态','/updates']].map(([name,url])=>
      url==='/leaderboard'?<a key={name} href={rankHref} aria-current="page">{name}</a>:<a key={name} href={product+url} target="_blank" rel="noreferrer">{name}</a>)}</nav>
    <div className="header-end">
      <button className="icon" aria-label={dark?'切换浅色模式':'切换深色模式'} onClick={()=>setDark(!dark)}>{dark?<IconSun/>:<IconMoon/>}</button>
      <span className="split"/>
      <button className="quiet" aria-label="指标说明" onClick={help}><IconHelpCircle/><span>指标说明</span></button>
    </div></div></header>
}
function Filters({s,set}) {
  const isB300=s.platform==='B300'
  const changed=s.platform!==base.platform || s.version!==base.version || s.soc!==base.soc
  return <div className="panel filters">
    <div className="filter-set model-fields" role="group" aria-label="基准测试配置">
      <Select label="模型" items={models} value={s.model} set={model=>set({model})}/>
      <div className="precision"><span>精度</span><div className="picks">{precisions.map(p=>{
        const picked=s.precision.includes(p)
        return <button key={p} aria-pressed={picked} disabled={picked&&s.precision.length===1}
          onClick={()=>set({precision:picked?s.precision.filter(a=>a!==p):precisions,hide:[]})}>
          {picked?<IconCheck size={14}/>:null}{p}</button>
      })}</div></div>
    </div>
    <div className="filter-set axis-fields" role="group" aria-label="图表配置">
      <Select label="X 轴指标" items={xKeys} format={title} disabled={s.y} value={s.x} set={x=>set({x})}/>
      <Select label="Y 轴指标" items={yKeys} format={title} disabled={s.x} value={s.y} set={y=>set({y})}/>
    </div>
    <div className="filter-set environment" role="group" aria-label="运行环境">
      <Select label="型号" items={platforms} value={s.platform} set={platform=>set({platform,hide:[]})}/>
      <Select label="发布版本" items={versions} value={s.version} set={version=>set({version})}/>
      <Select label="SoC 版本" items={isB300?['不适用']:socs} locked={isB300} value={isB300?'不适用':s.soc}
        hint={s.platform==='全部'?'仅 950DT':null} set={soc=>set({soc})}/>
      {changed&&<button className="text reset-env" aria-label="重置运行环境" onClick={()=>set({
        platform:base.platform,soc:base.soc,version:base.version
      })}>重置环境</button>}
    </div>
  </div>
}
function ConfigLabel({config,version=false}) {
  const [vendor,framework]=marks(config)
  return <span className="config-label">
    {vendor&&<img src={vendor} className="vendor-mark" alt="" aria-hidden="true"/>}
    <span>{config.chip}</span><span className="separator">·</span>
    {framework&&<img src={framework} className="engine-mark" alt="" aria-hidden="true"/>}
    <span>{config.engine}</span>
    {version&&config.key==='asc'&&<span className="version-code">{config.soc.split(' ').at(-1)}</span>}
  </span>
}
function LegendSample({config,compact=false}) {
  const radius=compact?3.5:4
  const half=compact?6:16
  return <svg className="legend-sample" width={2*half} height="14" viewBox={[-half,-7,2*half,14].join(' ')} aria-hidden="true">
    {!compact&&<path d="M-16 0H16" stroke="currentColor" strokeWidth="2.3" strokeDasharray={config.dash?.join(' ')}/>}
    <g fill="currentColor">
      {config.symbol==='circle'?<circle r={radius}/>:
        config.symbol==='triangle'?<path d="M0 -5L5 4H-5Z"/>:
        config.symbol==='star'?<path d="M0 -5V5M-5 0H5M-3.5 -3.5L3.5 3.5M-3.5 3.5L3.5 -3.5" stroke="currentColor" strokeWidth="1.4"/>:
        <rect x={-radius} y={-radius} width={radius*2} height={radius*2} rx={config.symbol==='rectRounded'?2:0}
          transform={config.symbol==='rectRot'?'rotate(45)':undefined}/>}
    </g>
  </svg>
}
function ChartLegend({s,set,eligible,allowRef,runs,dark,focus,highlight}) {
  const refDisabled=s.hide.includes('nv')
  const preview=key=>({
    onPointerEnter:e=>{if(e.pointerType==='mouse') highlight(key)},
    onPointerLeave:()=>highlight(null),
    onFocus:e=>{if(e.target.matches(':focus-visible')) highlight(key)},
    onBlur:()=>highlight(null),
  })
  return <div className="chart-legend" role="group" aria-label="芯片配置">
    <div className="legend-head">
      <h3>芯片配置</h3>
      <QuickFilters s={s} set={set}/>
      {hasHidden(eligible,s)&&<button className="text show-all" onClick={()=>set({hide:[]})}>全部显示</button>}
    </div>
    <div className="chips">{series.map(c=>{
      const versions=[...new Map(eligible.filter(r=>r.key===c.key).map(r=>[variantId(r),r])).values()]
      if(!versions.length) return null
      const shown=versions.some(r=>!isHidden(r,s.hide,s.soc))
      const withoutGroup=s.hide.filter(k=>k!==c.key&&!k.startsWith(c.key+'-'))
      const focused=focus===c.key||versions.some(r=>variantId(r)===focus)
      const sample=versions.length===1?versions[0]:c
      return <div key={c.key} className="chip-group" style={{'--series':stroke(sample,dark)}}>
        <button className={'chip'+(focused?' focused':'')} aria-pressed={shown}
          aria-label={scheme(c)} title={shown?'隐藏此配置':'显示此配置'}
          {...preview(shown?c.key:null)}
          onClick={()=>set({hide:shown?[...withoutGroup,c.key]:withoutGroup})}>
          <LegendSample config={sample}/>
          <ConfigLabel config={c}/>
          {shown?<small>{s.best?runs.filter(r=>r.key===c.key).length+' 点':c.precision}</small>:<IconEyeOff aria-hidden="true"/>}
        </button>
        {versions.length>1&&<div className="version-list" role="group" aria-label={c.chip+' 版本'}>
          {versions.map(r=>{
            const key=variantId(r),on=!isHidden(r,s.hide,s.soc)
            const hidden=s.hide.includes(c.key)?[...withoutGroup,...versions.map(variantId)]:s.hide
            return <button key={key} aria-pressed={on} aria-label={r.soc}
              title={(on?'隐藏 ':'显示 ')+r.soc} className={focus===key?'focused':''}
              style={{'--series':stroke(r,dark)}} {...preview(on?key:null)}
              onClick={()=>set({hide:on?[...hidden,key]:hidden.filter(k=>k!==key)})}>
              <LegendSample config={r} compact/>{r.soc.split(' ').at(-1)}
            </button>
          })}
        </div>}
      </div>
    })}
    </div>
    {allowRef&&<label className="refcheck" title={refDisabled?'显示 B300 · vLLM 后可开启辅助线':undefined}>
      <input type="checkbox" disabled={refDisabled} checked={s.ref&&!refDisabled} onChange={e=>set({ref:e.target.checked})}/>1/3 B300 · vLLM 辅助线
    </label>}
  </div>
}
function RunSummary({run,x,y,detail}) {
  const {primary,secondary,showConcurrency}=summaryKeys(x,y)
  return <div className="run-summary" aria-label="选中测点" role="group" aria-live="polite">
    <div className="row summary-head">
      <strong><ConfigLabel config={run} version/></strong>
      {showConcurrency&&<span className="summary-load">{val(run,'concurrency')} 并发</span>}
    </div>
    <dl className="summary-axes">{primary.map(k=><div key={k}>
      <dt>{axes[k].label}</dt>
      <dd>{val(run,k)}{axes[k].unit&&<small>{axes[k].unit}</small>}</dd>
    </div>)}</dl>
    <dl className="summary-extra">{secondary.map(k=><div key={k}>
      <dt>{axes[k].label}</dt>
      <dd>{val(run,k)}<small>{axes[k].unit}</small></dd>
    </div>)}</dl>
    <button className="primary" onClick={detail}>查看单次运行<IconChevronRight/></button>
  </div>
}
function Table({runs,active,select,detail,sort,onSort,x,y}){
  const list=useRef(null)
  useEffect(()=>{
    const box=list.current, row=box?.querySelector('tr.chosen')
    if(!row) return
    const y=row.getBoundingClientRect().top-box.getBoundingClientRect().top
    if(y<box.querySelector('thead').offsetHeight || y+row.offsetHeight>box.clientHeight) {
      box.scrollTop+=y-box.clientHeight/2+row.offsetHeight/2
    }
  },[active?.id])
  const cols=[...new Set(['concurrency',x,y,...Object.keys(axes)])]
  return <div ref={list} className="data-scroll"><table>
    <thead><tr><th>芯片配置</th><th>精度</th>{cols.map(k=><th key={k} aria-sort={sort.key===k?(sort.dir===1?'ascending':'descending'):'none'}>
      <button onClick={()=>onSort({key:k,dir:sort.key===k?-sort.dir:axes[k].low?1:-1})}>{axes[k].label}
        {sort.key===k?(sort.dir===1?<IconArrowUp/>:<IconArrowDown/>):<IconArrowsSort/>}</button><small>{axes[k].unit}</small></th>)}<th>操作</th></tr></thead>
    <tbody>{runs.map(r=><tr key={r.id} className={r.id===active?.id?'chosen':''} onClick={()=>select(r.id)}>
      <td><button onClick={()=>select(r.id)}><ConfigLabel config={r} version/></button></td>
      <td>{r.precision}</td>{cols.map(k=><td key={k}>{val(r,k)}</td>)}
      <td><button className="text" onClick={e=>{e.stopPropagation();select(r.id);detail()}}>分析<IconArrowUpRight/></button></td>
    </tr>)}</tbody>
  </table></div>
}
function RunView({run,runs,dark,s,set,select,back,section}) {
  const [copy,copied]=useState(false)
  useEffect(()=>copied(false),[run])
  const config={example:true,model:run.model,chip:run.chip,engine:run.engine,precision:run.precision,cards:run.cards,
    concurrency:run.concurrency,soc_version:run.soc,version:run.version,duration_s:run.duration}
  return <section ref={section} className="panel detail" id="analysis">
    <div className="row run-head"><div className="flex"><h2>单次运行分析</h2>
      <Select label="运行" inline items={runs.map(r=>r.id)} format={id=>{const r=runs.find(v=>v.id===id);return runLabel(r)+" · "+r.concurrency+" 并发"}} value={run.id} set={select}/></div>
      <button className="quiet" onClick={back}><IconArrowBarToUp/>返回对比</button></div>
    <div className="columns"><div className="timeline">
      <div className="modes">{timeOptions.map(([k,label])=><button key={k} aria-pressed={s.mode===k} onClick={()=>set({mode:k})}>{label}</button>)}</div>
      <TimelinePlot run={run} mode={s.mode} dark={dark}/>
      <p className="note">{timeOptions.find(a=>a[0]===s.mode)[3]}</p>
    </div>
    <div className="config"><div className="row"><h3>运行信息</h3>
      <button className="text" onClick={async()=>{
        try{await navigator.clipboard.writeText(JSON.stringify(config,null,2));copied(true);setTimeout(()=>copied(false),1600)}
        catch{save('运行配置-示例.json',JSON.stringify(config,null,2),'application/json')}
      }}>{copy?'已复制':'复制配置'}</button></div>
      <dl>{[['模型',run.model],['芯片配置',<ConfigLabel config={run}/>],['精度 / 卡数',run.precision+' / '+run.cards+' 卡'],['型号 / 发布版本',run.platform+' / '+run.version],
        ['SoC 版本',run.soc],['并发数',run.concurrency],['压测时长',run.duration+' s'],['成功 / 已完成',fmt(run.metrics.successful_requests)+' / '+fmt(run.metrics.completed_requests)],
        ['错误请求',fmt(run.metrics.error_requests)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </div></div>
  </section>
}
function Help({dialog,serving}){
  return <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
    <div className="guide">
      <div className="row"><h2>指标说明</h2><button className="icon" aria-label="关闭" onClick={()=>dialog.current.close()}><IconX/></button></div>
      {!serving?<><p>榜单仅包含示例方案和团队，数值用于演示筛选、排序和评测类型切换。</p>
      <h3>总分与平均分</h3><p>示例以算子平均分乘以提交算子数量计算总分。选择表头可改变排序，展开方案可查看评测集、算子和版本。</p>
      <h3>加速比与通过率</h3><p>相对 AI 基线加速比为基线耗时与方案耗时之比，超过 1 表示更快。理论加速比以理论耗时为参照。统计卡取筛选后各方案的加速比中位数、用例通过率平均值和最高提交数。</p></>:<>
      <p>页面使用模拟数据展示推理服务的多轮对比与单次运行。芯片名称用于区分示例配置，数值不代表硬件实测性能。</p>
      <h3>P90 交互性</h3><p>用每个请求生成一个 Token 的耗时估算单用户生成速度。示例取 1,000 除以 P90 TPOT（毫秒/Token）。数值越大，生成越快。首 Token 等待时间单独统计。</p>
      <h3>每卡吞吐</h3><p>输入、输出吞吐分别除以参与推理的物理卡数，两项相加为总吞吐/卡。辅助线只将 B300 · vLLM 的输出吞吐/卡缩至三分之一，不参与选优和导出。</p>
      <h3>测点与快捷筛选</h3><p>悬停查看当次运行的两轴读数。构成条表示输入和输出分别占每卡总吞吐的比例。示例的输入与输出长度固定，所以不同点的占比接近。点击测点或表格行后，在芯片配置旁查看读数和单次运行入口。快捷筛选可同时指定厂商、框架和多个并发档位。点击图例切换配置显隐，表格与 CSV 跟随筛选结果。并发数横轴按实际档位使用线性间距，筛选后会调整显示范围。</p>
      <h3>时延与分位数</h3><p>TTFT 是首 Token 等待时间，TPOT 是首 Token 之后每个输出 Token 的平均生成耗时，E2E 是从发起请求到完成的总时长。中位数表示一半请求的耗时不超过该值，P99 对应 99%。对比图以秒为单位，单次运行中的 TPOT 以毫秒/Token 展示。</p>
      <h3>仅看最优</h3><p>如果另一组运行在两个指标上都不差，且至少一项更好，就隐藏当前点。时延与 TPOT 越低越好，吞吐、交互性与成功率越高越好。横轴为并发数时，在每档并发下分别选优。</p>
      <h3>单次运行</h3><p>每个点对应一个并发档位下的一次模拟运行。时序用合成请求组演示两种统计方法。分散吞吐按生成区间分摊，60 秒吞吐按完成时间归桶。两者均为整组吞吐。</p>
      <div className="links"><a target="_blank" rel="noreferrer" href="https://gitcode.com/cann/cann-bench/merge_requests/731">ServingBench PR <IconArrowUpRight/></a>
        <a target="_blank" rel="noreferrer" href="https://docs.nvidia.com/aiperf/tutorials/metrics-analysis/visualization-and-plotting-with-ai-perf#dispersed-throughput">AIPerf 指南 <IconArrowUpRight/></a></div></>}
    </div>
  </dialog>
}
function save(filename,text,type='text/csv;charset=utf-8'){
  const url=URL.createObjectURL(new Blob([text],{type}))
  const link=document.createElement('a')
  link.href=url;link.download=filename;link.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}

export function App(){
  const [serving,setServing]=useState(()=>isServing(location.hash))
  const [op,updateOp]=useState(()=>operatorFromHash(location.hash))
  const setOp=patch=>updateOp(prev=>({...prev,page:1,...patch}))
  const [s,update]=useState(()=>fromHash(location.hash))
  const [dark,setDark]=useState(false)
  const [focus,highlight]=useState(null)
  const sort={key:s.sort,dir:s.order==='asc'?1:-1}
  const onSort=({key,dir})=>set({sort:key,order:dir===1?'asc':'desc'})
  const [notice,notify]=useState('')
  const help=useRef(null),section=useRef(null)
  const set=useCallback(patch=>update(prev=>{
    const next={...prev,...patch}
    if(patch.platform||patch.precision) {
      const candidates=series.filter(r=>hasEnvironment(r,next))
      if(!candidates.some(r=>!next.vendor||r.vendor===next.vendor)) next.vendor=''
      if(!candidates.some(r=>(!next.vendor||r.vendor===next.vendor)&&r.engine===next.engine)) next.engine=''
    }
    return next
  }),[])
  const select=useCallback(run=>set({run}),[set])
  const all=useMemo(()=>serving?makeRuns(s.model,s.version,s.soc):[],[serving,s.model,s.version,s.soc])
  const eligible=useMemo(()=>all.filter(a=>hasEnvironment(a,s)&&matchesQuick(a,s)),
    [all,s.precision,s.platform,s.vendor,s.engine,s.loads])
  const runs=useMemo(()=>{
    const subset=eligible.filter(r=>!isHidden(r,s.hide,s.soc))
    return s.best?frontier(subset,s.x,s.y):subset
  },[eligible,s.hide,s.soc,s.x,s.y,s.best])
  useEffect(()=>highlight(null),[runs,s.view,s.ref])
  const ordered=useMemo(()=>[...runs].sort((a,b)=>{
    if(a[s.sort]==null || b[s.sort]==null) return Number(a[s.sort]==null)-Number(b[s.sort]==null)
    return (a[s.sort]-b[s.sort])*(s.order==='asc'?1:-1)
  }),[runs,s.sort,s.order])
  // The analysis section has an initial example, but a point summary needs an explicit selection.
  const selected=selectedRun(runs,s)
  const active=selected||runs.find(r=>r.concurrency===128)||runs[0]
  useEffect(()=>{
    if(serving&&s.run&&selected?.id!==s.run) select(selected?.id||'')
  },[serving,selected,s.run,select])
  const allowRef=s.y==='rate'&&!s.best&&eligible.some(r=>r.key==='nv')&&s.view==='chart'
  const scrollTo=ref=>ref.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  const detail=()=>requestAnimationFrame(()=>scrollTo(section))
  useEffect(()=>{
    const change=()=>{
      const target=isServing(location.hash)
      setServing(target)
      if(target) update(fromHash(location.hash))
      else updateOp(operatorFromHash(location.hash))
      notify('')
      help.current?.close()
    }
    window.addEventListener('hashchange',change)
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  useEffect(()=>{
    const target=serving?hash(s):operatorHash(op)
    if(location.hash!==target) history.replaceState(null,'',target)
  },[serving,s,op])
  useEffect(()=>{
    document.title=(serving?'推理服务评测 · Serving Bench':'算子评测')+' · 排行榜 | CANNBench'
  },[serving])
  const visit=target=>{if(target!==serving) location.hash=target?hash(s):operatorHash(op)}
  useEffect(()=>{
    if(!notice) return
    const timer=setTimeout(()=>notify(''),2600)
    return ()=>clearTimeout(timer)
  },[notice])
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light'},[dark])
  async function share(){
    try{await navigator.clipboard.writeText(location.href);notify('当前视图链接已复制')}
    catch{window.prompt('复制当前视图链接',location.href)}
  }
  function reset(){if(serving) update({...base});else updateOp(operatorBase);notify('已恢复默认视图')}
  return <>
    <Heading dark={dark} setDark={setDark} rankHref={operatorHash(op)} help={()=>help.current.showModal()}/>
    <div className="rank-background" aria-hidden="true"/>
    <main>
      <div className="rank-heading">
        <div className="page-title"><h1>排行榜</h1><span className="demo">示例数据</span></div>
        <RankTabs serving={serving} visit={visit}/>
        <div className="tools rank-actions">
          {!serving&&<OperatorHeading s={op} set={setOp}/>}
          <button className="quiet" onClick={reset} aria-label="重置视图" title="重置视图"><IconRefresh/><span>重置</span></button>
          <button className="outline" onClick={share} aria-label="分享当前视图" title="分享当前视图"><IconLink/><span>分享</span></button>
        </div>
      </div>
      <div role="tabpanel" id="leaderboard-panel" aria-labelledby="leaderboard-tab" hidden={serving}>
        {!serving&&<OperatorBoard s={op} set={setOp}/>}
      </div>
      <div role="tabpanel" id="serving-panel" aria-labelledby="serving-tab" hidden={!serving}>
      {serving&&<>
      <Filters s={s} set={set}/>
      <section className="panel comparison">
        <div className="row compare-head">
          <div className="flex"><h2>性能对比</h2><span className="muted">{runs.length} 次运行</span></div>
          <div className="tools">
            <Toggle checked={s.best} change={best=>set({best})}>仅看最优</Toggle>
            <div className="segmented">{[['chart',IconChartLine,'图表'],['table',IconTable,'表格']].map(([view,Icon,text])=>
              <button key={view} aria-pressed={s.view===view} onClick={()=>set({view})}><Icon/>{text}</button>)}</div>
            <button className="icon download" disabled={!runs.length} title="下载当前结果 CSV" aria-label="下载当前结果 CSV"
              onClick={()=>{save('ServingBench-'+s.model+'-示例.csv',csv(ordered));notify('已导出 '+ordered.length+' 条示例数据')}}><IconDownload/></button>
          </div>
        </div>
        <div className="columns compare-body">
          <div className="plot-content">
            {!active?<div className="empty"><IconChartLine size={38}/><strong>{eligible.length?'所有曲线已隐藏':'没有可对比的运行'}</strong>
              {eligible.length?<button className="outline" onClick={()=>set({hide:[]})}>恢复曲线</button>:<button className="outline" onClick={reset}>重置筛选</button>}</div>
              :s.view==='table'?<Table runs={ordered} active={selected} select={select} detail={detail} sort={sort} onSort={onSort} x={s.x} y={s.y}/>
              :<SweepPlot multi={s.soc===allSoc} focus={focus} highlight={highlight} runs={runs} active={selected} x={s.x} y={s.y} onPick={select} dark={dark} reference={allowRef&&s.ref&&!s.hide.includes('nv')}/>}
          </div>
          <aside className="comparison-side" aria-label="对比配置与读数">
            <ChartLegend dark={dark} focus={focus} highlight={highlight} s={s} set={set} eligible={eligible} runs={runs} allowRef={allowRef}/>
            {selected?<RunSummary run={selected} x={s.x} y={s.y} detail={detail}/>
              :active&&<p className="pick-note">{s.view==='table'?'选择表格行':'点击图中测点'}查看运行指标</p>}
          </aside>
        </div>
      </section>
      {active&&<RunView run={active} runs={runs} dark={dark} s={s} set={set} select={select} back={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})} section={section}/>}
      </>}
      </div>
      <footer><span>CANNBench &nbsp; / &nbsp; 排行榜 &nbsp; / &nbsp; {serving?'推理服务评测':'算子评测'}</span><a href="https://gitcode.com/cann/cann-bench" target="_blank" rel="noreferrer">开源仓库<IconArrowUpRight/></a></footer>
    </main>
    <Help dialog={help} serving={serving}/>
    {notice&&<div role="status" className="toast"><IconCheck/>{notice}</div>}
  </>
}
