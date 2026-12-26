import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconChevronLeft, IconChevronRight, IconChevronUp, IconChevronDown, IconCircleArrowDown,
  IconClock, IconCloud, IconDeviceDesktop, IconDeviceLaptop, IconFile, IconFolder,
  IconCheck, IconLayoutSidebarRight, IconList, IconSearch, IconSelector,
} from "@tabler/icons-react";
import "./project-rules-picker.css";

// A small virtual project for the demo. Only the two supplied rule files can be attached.
const places = [
  ["个人收藏", [["最近使用", IconClock], ["桌面", IconDeviceDesktop], ["文稿", IconFile],
    ["下载", IconCircleArrowDown], ["示例项目", IconFolder]]],
  ["iCloud", [["iCloud 云盘", IconCloud]]],
  ["位置", [["Macintosh HD", IconDeviceLaptop]]],
];
const columns = [["name", "名称"], ["date", "修改日期"], ["size", "大小"], ["kind", "种类"]];
const folder = (name, date) => ({ name, date, kind: "文件夹", folder: true, size: "—" });
const file = (name, date, size, kind) => ({ name, date, size, kind });

function bytes({ size }) {
  const value = parseFloat(size) || 0;
  return value * (size.endsWith("MB") ? 1000000 : size.endsWith("KB") ? 1000 : 1);
}

function sampleFolders(samples, project) {
  const rules = samples.map(sample => ({
    ...file(sample.name, sample.modified, sample.size, "Markdown 文稿"), sample,
  }));
  return {
    "Macintosh HD": [folder("文稿", "11/11 17:26"), folder("桌面", "11/09 15:27"), folder("下载", "11/10 11:05")],
    "最近使用": rules,
    "文稿": [folder("示例项目", "11/12 15:38")],
    "示例项目": [folder(project, "11/12 15:38")],
    [project]: [
      ...rules, folder("configs", "11/10 11:26"), folder("models", "11/11 18:03"),
      file("README.md", "11/09 14:16", "4.2 KB", "Markdown 文稿"),
      file("requirements.txt", "11/09 14:16", "186 字节", "纯文本文稿"),
      folder("src", "11/12 15:38"), folder("tests", "11/12 15:10"),
    ],
    configs: [file("inference.yaml", "11/10 11:26", "1.3 KB", "YAML 文稿")],
    models: [file("resnet50.om", "11/11 18:03", "46.2 MB", "模型文件")],
    src: [file("inference.py", "11/12 15:38", "8.6 KB", "Python 脚本")],
    tests: [file("test_inputs.py", "11/12 15:10", "3.1 KB", "Python 脚本")],
  };
}

function FileIcon({ directory }) {
  return <span className={directory ? "rules-folder" : "rules-document"} aria-hidden="true" />;
}

export function ProjectRulesPicker({ samples, initialSelection = [], onOpen, onCancel }) {
  const dialog = useRef(null);
  const list = useRef(null);
  const search = useRef(null);
  const project = samples[0].folder;
  const folders = sampleFolders(samples, project);
  const [trail, setTrail] = useState(["示例项目", project]);
  const [index, setIndex] = useState(1);
  // A folder or a preview can have focus without changing the files to open.
  const [selected, setSelected] = useState(initialSelection);
  const [cursor, setCursor] = useState(initialSelection[0] || "");
  const anchor = useRef(cursor);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: "name", direction: 1 });
  const [preview, setPreview] = useState(false);
  const current = trail[index];
  const parent = { [project]: "示例项目", "示例项目": "文稿" };
  for (const child of folders[project]) if (child.folder) parent[child.name] = project;
  const path = [current];
  while (parent[path[0]]) path.unshift(parent[path[0]]);
  const favorites = places.flatMap(([, items]) => items.map(([name]) => name));
  const location = [...path].reverse().find(name => favorites.includes(name));
  const rows = (folders[current] || []).filter(row => row.name.toLowerCase().includes(query.trim().toLowerCase()));
  rows.sort((a, b) => {
    const key = sort.key;
    const comparison = key === "size"
      ? bytes(a) - bytes(b)
      : a[key].localeCompare(b[key], "zh-CN", { numeric: true });
    return sort.direction * (comparison || a.name.localeCompare(b.name));
  });
  const active = rows.find(row => row.name === cursor);
  const available = rows.filter(row => row.sample || row.folder);

  useLayoutEffect(() => {
    const el = dialog.current;
    el.showModal();
    list.current.focus({ preventScroll: true });
    return () => el.close();
  }, []);
  useLayoutEffect(() => {
    list.current.querySelector('[data-current]')?.scrollIntoView({ block: "nearest" });
  }, [cursor, sort]);

  const focusRow = name => {
    anchor.current = name;
    setCursor(name);
  };
  const choose = (row, event) => {
    if (row.folder) return focusRow(row.name);
    if (!row.sample) return;
    const from = rows.findIndex(item => item.sample && item.name === anchor.current);
    if (event.shiftKey && from >= 0) {
      const to = rows.indexOf(row);
      const range = rows.slice(Math.min(from, to), Math.max(from, to) + 1).filter(item => item.sample);
      setSelected(range.map(item => item.name));
      setCursor(row.name);
      return;
    }
    focusRow(row.name);
    setSelected(names => names.includes(row.name) ? names.filter(name => name !== row.name) : [...names, row.name]);
  };

  const move = (next, destination) => {
    if (destination) setTrail([...trail.slice(0, index + 1), destination]);
    setIndex(next);
    setQuery("");
    focusRow("");
    list.current.scrollTop = 0;
    list.current.focus({ preventScroll: true });
  };
  const visit = name => name === current ? move(index) : move(index + 1, name);
  const open = (row = null) => {
    if (row?.folder) return visit(row.name);
    const files = samples.filter(sample => selected.includes(sample.name) || sample === row?.sample);
    if (files.length) onOpen(files);
  };
  const handleKey = event => {
    event.stopPropagation();
    if (event.nativeEvent.isComposing || event.target.tagName === "SELECT") return;
    const command = event.metaKey || event.ctrlKey;
    if (command && event.key.toLowerCase() === "f") {
      event.preventDefault();
      search.current.focus();
      return;
    }
    if (event.target !== list.current && event.target !== search.current) return;
    if (command && event.key.toLowerCase() === "a" && event.target === list.current) {
      event.preventDefault();
      const visible = rows.filter(row => row.sample).map(row => row.name);
      if (visible.length) {
        setSelected([...new Set([...selected, ...visible])]);
        focusRow(visible[0]);
      }
    } else if (event.key === " " && event.target === list.current && active?.sample) {
      event.preventDefault();
      if (!event.repeat) choose(active, event);
    } else if (command && event.key === "ArrowUp" && parent[current]) {
      event.preventDefault();
      visit(parent[current]);
    } else if (event.key === "Enter" || (command && event.key === "ArrowDown")) {
      event.preventDefault();
      const singleResult = event.target === search.current && available.length === 1 ? available[0] : null;
      open(active?.folder ? active : singleResult);
    } else if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const pos = active ? available.indexOf(active) + delta : delta > 0 ? 0 : available.length - 1;
      const next = available[Math.max(0, Math.min(pos, available.length - 1))];
      if (next?.sample && event.shiftKey) choose(next, event);
      else if (next) {
        focusRow(next.name);
        if (next.sample) setSelected([next.name]);
      }
      list.current.focus({ preventScroll: true });
    }
  };

  return createPortal(
    <dialog ref={dialog} className="rules-picker" aria-label="选择项目规则" aria-description="可多选项目规则。单击或按空格切换选择，按住 Shift 连选。" onKeyDown={handleKey}
      onCancel={event => { event.preventDefault(); onCancel(); }}
      onClick={event => { if (event.target === event.currentTarget) onCancel(); }}>
      <div className="rules-window">
        <aside className="rules-sidebar" aria-label="常用位置">
          {places.map(([heading, items]) => <section key={heading}>
            <h3>{heading}</h3>
            {items.map(([name, Icon]) => <button type="button" key={name} aria-current={location === name ? "location" : undefined}
              onClick={() => visit(name)}><Icon size={17} stroke={1.8} />{name}</button>)}
          </section>)}
        </aside>
        <header className="rules-toolbar">
          <div className="rules-controls">
            <button type="button" disabled={!index} aria-label="后退" title="后退" onClick={() => move(index - 1)}><IconChevronLeft size={18} /></button>
            <button type="button" disabled={index === trail.length - 1} aria-label="前进" title="前进" onClick={() => move(index + 1)}><IconChevronRight size={18} /></button>
          </div>
          <div className="rules-controls rules-views">
            <button type="button" aria-label="列表显示" title="列表显示" aria-pressed={!preview} onClick={() => { setPreview(false); list.current.focus(); }}><IconList size={18} /></button>
            <button type="button" aria-label="分栏预览" title="分栏预览" aria-pressed={preview} onClick={() => { setPreview(true); list.current.focus(); }}><IconLayoutSidebarRight size={18} /></button>
          </div>
          <label className="rules-location">
            <FileIcon directory /><span>{current}</span><IconSelector size={15} />
            <select value={current} onChange={event => visit(event.target.value)} aria-label="当前位置">
              {[...new Set([...path].reverse().concat(favorites))].map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className="rules-search">
            <IconSearch size={16} />
            <input ref={search} type="search" aria-label="搜索当前文件夹" placeholder="搜索" value={query}
              onChange={event => { setQuery(event.target.value); focusRow(""); }} />
          </label>
        </header>
        <div className={"rules-browser" + (preview ? " is-preview" : "")}>
          <div className="rules-table">
            <div className="rules-head">
              {columns.map(([key, title]) => <button key={key} type="button"
                aria-label={`按${title}排序`} onClick={() => setSort({ key, direction: key === sort.key ? -sort.direction : 1 })}>
                {title}{sort.key === key && (sort.direction === 1 ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />)}
              </button>)}
            </div>
            <div ref={list} className="rules-rows" role="listbox" tabIndex={0} aria-label="项目规则文件" aria-multiselectable="true"
              aria-activedescendant={active ? "rule-row-" + rows.indexOf(active) : undefined}
              onClick={event => { if (event.target === event.currentTarget) { focusRow(""); setSelected([]); } }}>
              {rows.map((row, i) => {
                const disabled = !row.sample && !row.folder;
                const checked = row.sample ? selected.includes(row.name) : row === active;
                return <div key={row.name} id={"rule-row-" + i} className="rules-row" role="option"
                  aria-selected={checked} aria-disabled={disabled} aria-label={row.name} data-current={row === active || undefined}
                  onClick={event => {
                    if (disabled || event.detail > 1) return;
                    list.current.focus({ preventScroll: true });
                    choose(row, event);
                  }}
                  onDoubleClick={() => { if (!disabled) open(row); }}>
                  <span><FileIcon directory={row.folder} /><span className="rules-name">{row.name}</span>
                    {row.sample && <i className="rules-check" aria-hidden="true">{checked && <IconCheck size={11} stroke={3} />}</i>}
                  </span>
                  <span><span className="rules-date-full">{row.date.replace("/", "月").replace(" ", "日 ")}</span>
                    <span className="rules-date-short">{row.date}</span></span>
                  <span>{row.size}</span><span>{row.kind}</span>
                </div>;
              })}
              {!rows.length && <p>{query ? "未找到匹配的文件" : "此文件夹为空"}</p>}
            </div>
          </div>
          {preview && <div className="rules-preview" key={active?.name} aria-live="polite">
            {active?.sample ? <pre>{active.sample.content}</pre> : <span>{active?.name || "未选择文件"}</span>}
          </div>}
        </div>
        <footer className="rules-bottom">
          <div className="rules-path" aria-label="文件夹路径">
            {path.map((name, i) => <button type="button" key={name} onClick={() => visit(name)} className={name === location ? "is-location" : ""}>
              {i > 0 && <IconChevronRight size={12} />}<FileIcon directory /><span>{name}</span>
            </button>)}
          </div>
          <span className="rules-count" role="status">{selected.length ? `已选 ${selected.length} 项` : "可多选"}</span>
          <button type="button" className="rules-cancel" onClick={onCancel}>取消</button>
          <button type="button" className="rules-open" disabled={!active?.folder && !selected.length} onClick={() => open(active?.folder ? active : null)}>打开</button>
        </footer>
      </div>
    </dialog>, document.body,
  );
}
