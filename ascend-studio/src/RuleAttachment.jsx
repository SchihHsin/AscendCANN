import { useEffect, useId, useRef, useState } from "react";
import { IconChevronDown, IconX } from "@tabler/icons-react";
import "./rule-attachment.css";

function MarkdownSheet() {
  const id = useId();
  return <svg className="rule-sheet" width="32" height="36" viewBox="0 0 32 36" aria-hidden="true">
    <defs>
      <linearGradient id={id+"-paper"} x1="0" y1="0" x2=".65" y2="1">
        <stop stopColor="#fff"/><stop offset=".46" stopColor="#eef3ff"/><stop offset="1" stopColor="#d6dcff"/>
      </linearGradient>
      <linearGradient id={id+"-ink"} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#899ffc"/><stop offset=".48" stopColor="#6b83e1"/><stop offset="1" stopColor="#6565c4"/>
      </linearGradient>
    </defs>
    <path d="M4 5a3 3 0 0 1 3-3h12l8 8v20a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" fill={"url(#"+id+"-paper)"} stroke="#b8c3e6"/>
    <path d="M19 2v5a3 3 0 0 0 3 3h5" fill="#c8d6fc" stroke="#b8c3e6"/>
    <path d="M9 10h5m-5 4h12" stroke="#a7b5dc" strokeWidth="1.6" strokeLinecap="round"/>
    <rect x="1" y="18" width="25" height="13" rx="3.4" fill={"url(#"+id+"-ink)"} stroke="#fff" strokeOpacity=".55"/>
    <path d="M6 27v-5l3.3 3.35L12.6 22v5m6-5v5m-2.5-2.3 2.5 2.5 2.5-2.5" fill="none" stroke="white" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round"/>
  </svg>;
}

export function RuleAttachment({ file, onRemove }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const source = file.sampleFolder || "本地文件";
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const dismiss = event => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const escape = event => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return <section ref={ref} className="new-task-home__rules-selected" aria-label="项目规则文件">
    <div className="rule-attachment">
      <button className="new-task-home__rules-file" type="button" aria-label={file.name+"，"+source+"，规则详情"} aria-controls={open ? id : undefined} aria-expanded={open} onClick={() => setOpen(!open)}>
        <MarkdownSheet/>
        <span><strong>{file.name}</strong><small title={source}>{source}</small></span>
        <IconChevronDown size={14} stroke={1.7} aria-hidden="true"/>
      </button>
      <button className="rule-remove" type="button" aria-label={"移除 "+file.name} onClick={onRemove}><IconX size={15} stroke={1.75}/></button>
    </div>
    {open && <div className="rule-popover" id={id}>
      <strong>项目规则</strong>
      <small>{source} / {file.name}</small>
      {file.sampleRules
        ? <ul>{file.sampleRules.map(rule => <li key={rule}>{rule}</li>)}</ul>
        : <pre tabIndex={0}>{file.content || "没有可预览的文字"}</pre>}
    </div>}
  </section>;
}
