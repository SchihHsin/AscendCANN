import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {IconAdjustmentsHorizontal,IconX} from '@tabler/icons-react'
import {loads,series} from './metrics.js'
import {engines,vendors,quickBase,hasEnvironment} from './servingState.js'
import {vendorMarks} from './brandIcons.js'

export function QuickFilters({s,set}) {
  const id=useId()
  const [open,show]=useState(false)
  const root=useRef(null),trigger=useRef(null),menu=useRef(null)
  const available=series.filter(r=>hasEnvironment(r,s))
  const badges=[['vendor',vendors[s.vendor]],['engine',s.engine],['loads',s.loads.length?'并发 '+s.loads.join('、'):'']].filter(([,v])=>v)
  const current=badges.map(([,value])=>value).join(' · ')
  useLayoutEffect(()=>{
    if(!open) return
    function position(){
      const button=trigger.current.getBoundingClientRect()
      const height=menu.current.scrollHeight+2
      const up=button.bottom+height+12>window.innerHeight&&button.top>window.innerHeight-button.bottom
      const room=up?button.top-12:window.innerHeight-button.bottom-12
      menu.current.style.right=Math.min(0,button.right-menu.current.offsetWidth-10)+'px'
      menu.current.style.top=up?'auto':'calc(100% + 6px)'
      menu.current.style.bottom=up?(button.height+6)+'px':'auto'
      menu.current.style.maxHeight=Math.max(154,room)+'px'
    }
    position()
    window.addEventListener('resize',position)
    return ()=>window.removeEventListener('resize',position)
  },[open,current])
  useEffect(()=>{
    if(!open) return
    const outside=e=>{if(!root.current?.contains(e.target)) show(false)}
    const escape=e=>{if(e.key==='Escape'){show(false);trigger.current?.focus()}}
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',escape)
    }
  },[open])
  function toggleLoad(n) {
    const selected=loads.filter(i=>s.loads.includes(i)!==(i===n))
    set({loads:selected.length===loads.length?[]:selected})
  }
  return <div ref={root} className="quick">
    <div className="quick-anchor">
      <button ref={trigger} className="quick-trigger" aria-label="快捷筛选" aria-describedby={current?id+'-value':undefined}
        title={current||'按厂商、框架和并发数筛选'} data-active={!!current} aria-expanded={open}
        aria-controls={open?id+'-options':undefined} onClick={()=>show(!open)}>
        <IconAdjustmentsHorizontal/>快捷筛选
      </button>
      {open&&<div ref={menu} id={id+'-options'} role="group" aria-label="快捷筛选条件" className="quick-options">
        <div className="row"><strong>快捷筛选</strong><button className="text" onClick={()=>set(quickBase)}>重置筛选</button></div>
        {[['vendor','厂商',Object.keys(vendors)],['engine','框架',engines]].map(([key,label,items])=>{
          const other=key==='vendor'?'engine':'vendor'
          return <div role="group" aria-label={label} key={key}>
            <small>{label}</small><div className="quick-choices">
              {['',...items].map(v=>{
                const disabled=v&&!available.some(r=>r[key]===v&&(!s[other]||r[other]===s[other]))
                return <button key={v} aria-pressed={s[key]===v} disabled={!!disabled} title={disabled?'当前条件下没有此配置':undefined}
                  onClick={()=>set({[key]:s[key]===v?'':v})}>
                  {key==='vendor'&&v&&<img alt="" src={vendorMarks[v]}/>}{vendors[v]||v||'全部'}
                </button>
              })}
            </div>
          </div>
        })}
        <div role="group" aria-label="并发数"><small>并发数 · 可多选</small>
          <div className="quick-choices loads">
            <button aria-pressed={!s.loads.length} onClick={()=>set({loads:[]})}>全部</button>
            {loads.map(n=><button key={n} aria-pressed={s.loads.includes(n)} onClick={()=>toggleLoad(n)}>{n}</button>)}
          </div></div>
        <button className="primary" onClick={()=>{show(false);trigger.current?.focus()}}>完成</button>
      </div>}
    </div>
    {badges.length>0&&<div id={id+'-value'} className="quick-badges">{badges.map(([key,v])=>
      <button key={key} title={v} aria-label={'移除筛选 '+v} onClick={()=>set({[key]:quickBase[key]})}>
        {key==='loads'&&s.loads.length>2?s.loads.length+' 档并发':v}<IconX size={14}/>
      </button>)}</div>}
  </div>
}
