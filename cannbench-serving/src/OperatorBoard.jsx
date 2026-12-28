import React, {useRef, useState} from 'react'
import {IconArrowDown, IconArrowUp, IconArrowsSort, IconChevronDown, IconChevronLeft, IconChevronRight, IconSearch} from '@tabler/icons-react'
import {operatorOptions, operatorResults, operatorBase, PAGE_SIZE} from './operatorFilters.js'
import scoreIcon from './leaderboard-score.png'
import speedIcon from './leaderboard-speed.png'
import passIcon from './leaderboard-pass.png'
import operatorIcon from './leaderboard-operators.png'

const tabs=[['leaderboard','算子评测'],['serving','推理服务评测']]
export function RankTabs({serving,visit}) {
  const active=serving?1:0
  function navigate(event) {
    const index={ArrowLeft:1-active, ArrowRight:1-active,Home:0,End:1}[event.key]
    if(index===undefined) return
    event.preventDefault()
    event.currentTarget.children[index].focus()
    visit(index===1)
  }
  return <div className="rank-tabs" role="tablist" aria-label="评测类型" onKeyDown={navigate}>
    {tabs.map(([id,label],index)=><button key={id} id={id+'-tab'} role="tab" aria-selected={active===index}
      aria-controls={id+'-panel'} tabIndex={active===index?0:-1} onClick={()=>visit(index===1)}>{label}</button>)}
  </div>
}

function Field({s,set,name,label}) {
  return <label className="operator-field">{label}<span className="select-box">
    <select aria-label={label} value={s[name]} onChange={e=>set({[name]:e.target.value})}>
      {operatorOptions[name].map(v=><option key={v}>{v}</option>)}
    </select><IconChevronDown size={14}/></span></label>
}
export function OperatorHeading({s,set}) {
  return <div className="operator-fields">
    <Field s={s} set={set} name="task" label="评测集"/>
    <Field s={s} set={set} name="operator" label="算子"/>
  </div>
}
function Rating({icon,label,value,unit,caption}) {
  return <div className="rating">
    <img src={icon} alt=""/><div><span>{label}</span>
      <strong>{value??'—'}{value!=null&&unit&&<small>{unit}</small>}</strong>
      <small>{caption}</small></div>
  </div>
}

const columns=[['score','总分',2],['average','平均分',2],['speedup','相对 AI 基线加速比',3,'×'],
  ['theory','理论加速比',3,'×'],['submitted','提交算子',0],['passRate','用例通过率',0,'%']]
export function OperatorBoard({s,set}) {
  const {rows,high,median,pass,submitted}=operatorResults(s)
  const leader=rows.find(r=>r.score===high)
  const offset=(s.page-1)*PAGE_SIZE, pages=Math.ceil(rows.length/PAGE_SIZE)
  const [expanded,expand]=useState(null)
  const panel=useRef(null)
  function pageTo(page){
    set({page})
    panel.current.scrollIntoView({block:'start'})
  }
  const sort=key=>set({sort:key,order:s.sort===key&&s.order==='desc'?'asc':'desc'})
  return <>
    <section className="ratings" aria-label="榜单统计">
      <Rating icon={scoreIcon} label="最高总分" value={high?.toFixed(2)} caption={leader?leader.solution+' · '+leader.hardware:'暂无方案'}/>
      <Rating icon={speedIcon} label="相对 AI 基线加速比中位数" value={median?.toFixed(3)} unit="×" caption={'基于 '+rows.length+' 个方案'}/>
      <Rating icon={passIcon} label="通过率" value={pass?.toFixed(1)} unit="%" caption="各方案平均用例通过率"/>
      <Rating icon={operatorIcon} label="提交算子" value={submitted} unit="个" caption="单个方案最高提交数"/>
    </section>
    <section className="panel operator-board" ref={panel} aria-label="算子排行榜">
      <div className="operator-controls">
        {[['hardware','硬件'],['release','版本']].map(([name,label])=><div key={name} role="group" aria-label={label}>
          <span>{label}</span>{operatorOptions[name].map(v=><button key={v} aria-pressed={s[name]===v} onClick={()=>set({[name]:v})}>
          {v}{v==='2.0'&&<small>BETA</small>}</button>)}
        </div>)}
        <Field s={s} set={set} name="kind" label="实现方式"/>
        <label className="board-search"><IconSearch size={16}/><input type="search" value={s.search} maxLength={200} placeholder="搜索方案、算子或用户" aria-label="搜索方案、算子或用户" onChange={e=>set({search:e.target.value})}/></label>
      </div>
      <div className="board-mobile-sort">
        <select aria-label="排序指标" value={s.sort} onChange={e=>set({sort:e.target.value,order:'desc'})}>
          {columns.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select>
        <button onClick={()=>sort(s.sort)}>{s.order==='asc'?'升序':'降序'}{s.order==='asc'?<IconArrowUp/>:<IconArrowDown/>}</button>
        <small>共 {rows.length} 个方案</small>
      </div>
      <div className="rank-scroll"><table>
        <thead><tr><th>#</th><th>方案</th><th>硬件</th><th>用户</th>
          {columns.map(([key,label])=><th key={key} aria-sort={s.sort===key?(s.order==='asc'?'ascending':'descending'):'none'}>
            <button onClick={()=>sort(key)}>{label}{s.sort===key?s.order==='asc'?<IconArrowUp/>:<IconArrowDown/>:<IconArrowsSort/>}</button>
          </th>)}</tr></thead>
        <tbody>{rows.slice(offset,offset+PAGE_SIZE).map((r,i)=>{
          const open=expanded===r.id
          const toggle=()=>expand(open?null:r.id)
          return <React.Fragment key={r.id}>
            <tr className="result-row" data-rank={offset+i+1} onClick={toggle}>
              <td>{String(offset+i+1).padStart(2,'0')}</td>
              <td><button aria-expanded={open}>{r.solution}<IconChevronDown/></button>
                <small>{r.kind} · {r.release}</small></td>
              <td>{r.hardware}</td><td>{r.user}</td>
              {columns.map(([key,label,digits,suffix])=><td key={key} data-column={key} data-label={label}>{r[key].toFixed(digits)}{suffix}</td>)}
            </tr>
            {open&&<tr className="operator-extra"><td colSpan={10}>
              <span>评测集　{r.task}</span><span>算子　{r.operator}</span><span>实现方式　{r.kind}</span><span>版本　{r.release}</span>
            </td></tr>}
          </React.Fragment>
        })}</tbody>
      </table></div>
      {!rows.length?<div className="rank-empty"><span>没有符合条件的方案</span><button className="outline" onClick={()=>set(operatorBase)}>重置筛选</button></div>:
        <div className="row rank-pages"><small>显示 {offset+1} – {Math.min(offset+PAGE_SIZE,rows.length)} / {rows.length}</small>
          <div className="flex"><button disabled={s.page===1} onClick={()=>pageTo(s.page-1)} aria-label="上一页"><IconChevronLeft/></button>
            {s.page} / {pages}<button disabled={s.page===pages} onClick={()=>pageTo(s.page+1)} aria-label="下一页"><IconChevronRight/></button></div></div>}
    </section>
  </>
}
