'use client'
import { useState, useRef } from 'react'
import { Section, Link } from '@/types'
import { OpsBtn } from './AdminDashboard'
import IconCell from './IconCell'

type LinkDraft = Omit<Link, 'id'> & { id: string; _new?: boolean }
type SectionDraft = Section & { links: LinkDraft[] }

interface Props {
  initialSections: Section[]
  initialLinks: Link[]
  onSaved: () => void
}

export default function DraggableSectionsEditor({ initialSections, initialLinks, onSaved }: Props) {
  const [sections, setSections] = useState<SectionDraft[]>(
    initialSections.map(sec => ({
      ...sec,
      links: initialLinks.filter(l => l.section_id === sec.id),
    }))
  )
  const [saving, setSaving] = useState(false)
  const dragItem = useRef<{ si: number; li: number } | null>(null)
  const dragOver = useRef<{ si: number; li: number } | null>(null)

  const updateLink = (si: number, li: number, patch: Partial<LinkDraft>) =>
    setSections(prev => prev.map((s, i) => i !== si ? s : {
      ...s, links: s.links.map((l, j) => j !== li ? l : { ...l, ...patch })
    }))

  const updateSec = (si: number, patch: Partial<Section>) =>
    setSections(prev => prev.map((s, i) => i !== si ? s : { ...s, ...patch }))

  /* drag-and-drop handlers */
  const onDragStart = (si: number, li: number) => { dragItem.current = { si, li } }
  const onDragEnter = (si: number, li: number) => { dragOver.current = { si, li } }
  const onDrop = () => {
    if (!dragItem.current || !dragOver.current) return
    const { si: fsi, li: fli } = dragItem.current
    const { si: tsi, li: tli } = dragOver.current
    if (fsi !== tsi || fli === tli) { dragItem.current = null; dragOver.current = null; return }
    setSections(prev => prev.map((s, i) => {
      if (i !== fsi) return s
      const links = [...s.links]
      const [moved] = links.splice(fli, 1)
      links.splice(tli, 0, moved)
      return { ...s, links }
    }))
    dragItem.current = null; dragOver.current = null
  }

  const addSection = () => setSections(prev => [...prev, {
    id: `new-sec-${Date.now()}`, title: 'New Section', sort_order: prev.length, links: [],
  }])

  const addLink = (si: number) => setSections(prev => prev.map((s, i) => i !== si ? s : {
    ...s, links: [...s.links, {
      id: `new-${Date.now()}`, section_id: s.id, title: '', subtitle: null,
      url: '#', icon_text: '', icon_url: null, icon_mode: 'text' as const,
      sort_order: s.links.length, click_count: 0,
      visible: true, new_tab: true, _new: true,
    }]
  }))

  const save = async () => {
    setSaving(true)
    const secPayload = sections.map((s, i) => ({ id: s.id, title: s.title, sort_order: i }))
    await fetch('/api/sections', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(secPayload) })

    const linkPayload = sections.flatMap((s, si) =>
      s.links.map((l, li) => ({
        ...((l as any)._new ? {} : { id: l.id }),
        section_id: s.id, title: l.title, subtitle: l.subtitle || null,
        url: l.url, icon_text: l.icon_text, icon_url: l.icon_url, icon_mode: l.icon_mode,
        sort_order: li, click_count: l.click_count ?? 0,
        visible: l.visible,     // Phase 1
        new_tab: l.new_tab,     // Phase 1
      }))
    )
    await fetch('/api/links', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(linkPayload) })

    setSaving(false)
    onSaved()
  }

  const inp = (val: string, ph: string, flex: string, onChange: (v: string) => void) => (
    <div style={{ flex, minWidth: 0 }}>
      <input type="text" value={val} placeholder={ph}
        style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f4f1ff', fontFamily: 'var(--sans)', fontSize: 12, padding: '7px 9px', outline: 'none' }}
        onChange={e => onChange(e.target.value)} />
    </div>
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontFamily: 'var(--serif)', fontSize: 18, color: '#fff', letterSpacing: '-0.02em' }}>섹션 & 링크</span>
        <OpsBtn label="+ 섹션 추가" onClick={addSection} sm />
      </div>

      {sections.map((sec, si) => (
        <div key={sec.id} style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.08)', marginBottom: 14 }}>
          {/* 섹션 헤더 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(123,57,252,0.06)' }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)' }}>섹션</span>
            <input type="text" value={sec.title} placeholder="섹션 이름"
              style={{ flex: 1, background: 'transparent', border: 'none', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(210,185,255,0.9)', outline: 'none' }}
              onChange={e => updateSec(si, { title: e.target.value })} />
            <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
              {si > 0 && <OpsBtn label="↑" onClick={() => setSections(p => { const a=[...p];[a[si],a[si-1]]=[a[si-1],a[si]];return a })} sm />}
              {si < sections.length - 1 && <OpsBtn label="↓" onClick={() => setSections(p => { const a=[...p];[a[si],a[si+1]]=[a[si+1],a[si]];return a })} sm />}
              <OpsBtn label="삭제" onClick={() => setSections(p => p.filter((_, i) => i !== si))} sm />
            </div>
          </div>

          {/* 링크 목록 */}
          <div style={{ padding: '12px 16px' }}>
            {/* 컬럼 헤더 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingBottom: 6, borderBottom: '1px solid rgba(255,255,255,0.07)', marginBottom: 4 }}>
              {[['⠿','22px'],['👁','26px'],['↗','26px'],['아이콘','108px'],['타이틀','2'],['서브타이틀','2'],['URL','2'],['','80px']].map(([t, w]) => (
                <div key={t} style={{ fontFamily: 'var(--mono)', fontSize: 8, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', ...(w.includes('px') ? { width: w, flexShrink: 0 } : { flex: w }) }}>{t}</div>
              ))}
            </div>

            {sec.links.map((l, li) => (
              <div key={l.id}
                draggable
                onDragStart={() => onDragStart(si, li)}
                onDragEnter={() => onDragEnter(si, li)}
                onDragEnd={onDrop}
                onDragOver={e => e.preventDefault()}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 6, padding: '8px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  opacity: l.visible ? 1 : 0.5,
                  transition: 'opacity 80ms',
                }}
              >
                {/* 드래그 핸들 */}
                <div style={{ width: 22, flexShrink: 0, cursor: 'grab', color: 'rgba(255,255,255,0.2)', fontSize: 14, paddingTop: 7, userSelect: 'none' }}>⠿</div>

                {/* Phase 1: 표시/숨김 토글 */}
                <button
                  onClick={() => updateLink(si, li, { visible: !l.visible })}
                  title={l.visible ? '표시 중 (클릭하면 숨김)' : '숨김 (클릭하면 표시)'}
                  style={{
                    width: 26, height: 26, border: `1px solid ${l.visible ? 'rgba(255,255,255,0.1)' : 'rgba(255,80,80,0.25)'}`,
                    background: l.visible ? 'transparent' : 'rgba(255,50,50,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', flexShrink: 0, fontSize: 12,
                    color: l.visible ? 'rgba(255,255,255,0.35)' : 'rgba(255,80,80,0.6)',
                    marginTop: 1,
                  }}
                >
                  {l.visible ? '👁' : '⊘'}
                </button>

                {/* Phase 1: 새 탭 토글 */}
                <button
                  onClick={() => updateLink(si, li, { new_tab: !l.new_tab })}
                  title={l.new_tab ? '새 탭으로 열림' : '현재 탭에서 열림'}
                  style={{
                    width: 26, height: 26,
                    border: `1px solid ${l.new_tab ? 'rgba(123,57,252,0.4)' : 'rgba(255,255,255,0.1)'}`,
                    background: l.new_tab ? 'rgba(123,57,252,0.15)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', flexShrink: 0, fontSize: 10,
                    fontFamily: 'var(--mono)',
                    color: l.new_tab ? '#b48aff' : 'rgba(255,255,255,0.2)',
                    marginTop: 1,
                  }}
                >
                  ↗
                </button>

                <IconCell
                  iconText={l.icon_text} iconUrl={l.icon_url} iconMode={l.icon_mode}
                  onTextChange={v => updateLink(si, li, { icon_text: v })}
                  onImgChange={url => updateLink(si, li, { icon_url: url })}
                  onModeChange={m => updateLink(si, li, { icon_mode: m })}
                />
                {inp(l.title, '타이틀', '2', v => updateLink(si, li, { title: v }))}
                {inp(l.subtitle ?? '', '(선택)', '2', v => updateLink(si, li, { subtitle: v || null }))}
                {inp(l.url, 'https://', '2', v => updateLink(si, li, { url: v }))}
                <div style={{ display: 'flex', gap: 4, flexShrink: 0, width: 80, justifyContent: 'flex-end', paddingTop: 22 }}>
                  {li > 0 && <OpsBtn label="↑" onClick={() => setSections(p => p.map((s,i)=>i!==si?s:{...s,links:(()=>{const lk=[...s.links];[lk[li],lk[li-1]]=[lk[li-1],lk[li]];return lk})()}))} sm />}
                  {li < sec.links.length - 1 && <OpsBtn label="↓" onClick={() => setSections(p => p.map((s,i)=>i!==si?s:{...s,links:(()=>{const lk=[...s.links];[lk[li],lk[li+1]]=[lk[li+1],lk[li]];return lk})()}))} sm />}
                  <OpsBtn label="✕" onClick={() => setSections(p => p.map((s,i)=>i!==si?s:{...s,links:s.links.filter((_,j)=>j!==li)}))} sm />
                </div>
              </div>
            ))}

            <div style={{ marginTop: 10 }}>
              <OpsBtn label="+ 링크 추가" onClick={() => addLink(si)} sm />
            </div>
          </div>
        </div>
      ))}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
        <OpsBtn label={saving ? '저장 중...' : '모두 저장'} onClick={save} />
      </div>
    </div>
  )
}
