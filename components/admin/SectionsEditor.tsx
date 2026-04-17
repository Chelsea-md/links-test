'use client'
import { useState } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { Section, Link } from '@/types'
import { useLocale } from '@/lib/locale-context'
import { OpsBtn } from './AdminDashboard'
import IconCell from './IconCell'

type LinkDraft = Link & { _new?: boolean }
type SectionDraft = Section & { links: LinkDraft[] }

interface Props {
  initialSections: Section[]
  initialLinks: Link[]
  onSaved: () => void
  onStateChange?: (sections: SectionDraft[]) => void
}

export default function SectionsEditor({ initialSections, initialLinks, onSaved, onStateChange }: Props) {
  const { t } = useLocale()
  const [sections, setSections] = useState<SectionDraft[]>(
    initialSections.map(sec => ({
      ...sec,
      links: initialLinks.filter(l => l.section_id === sec.id),
    }))
  )
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  // All updates use functional setState to avoid stale closures
  // (critical for atomic multi-call patterns like upload → onImgChange + onModeChange)
  function applyUpdate(updater: (prev: SectionDraft[]) => SectionDraft[]) {
    setSections(prev => {
      const next = updater(prev)
      onStateChange?.(next)
      return next
    })
  }

  const updateSec = (si: number, patch: Partial<Section>) => {
    applyUpdate(prev => prev.map((s, i) => i === si ? { ...s, ...patch } : s))
  }

  const updateLink = (si: number, li: number, patch: Partial<LinkDraft>) => {
    applyUpdate(prev => prev.map((s, i) => i !== si ? s : {
      ...s, links: s.links.map((l, j) => j === li ? { ...l, ...patch } : l)
    }))
  }

  const addSection = () => {
    applyUpdate(prev => [...prev, { id: `new-sec-${Date.now()}`, title: 'New Section', sort_order: prev.length, links: [] }])
  }

  const removeSection = (si: number) => applyUpdate(prev => prev.filter((_, i) => i !== si))

  const addLink = (si: number) => {
    applyUpdate(prev => prev.map((s, i) => i !== si ? s : {
      ...s, links: [...s.links, {
        id: `new-link-${Date.now()}`, section_id: s.id, title: '', subtitle: null, url: '#',
        icon_text: '', icon_url: null, icon_mode: 'text' as const,
        sort_order: s.links.length, click_count: 0,
        visible: true, new_tab: true, _new: true,
      }]
    }))
  }

  const removeLink = (si: number, li: number) => {
    applyUpdate(prev => prev.map((s, i) => i !== si ? s : { ...s, links: s.links.filter((_, j) => j !== li) }))
  }

  // ── Drag and Drop ──────────────────────────────
  const onDragEnd = (result: DropResult) => {
    const { source, destination, type } = result
    if (!destination) return

    if (type === 'SECTION') {
      applyUpdate(prev => {
        const next = Array.from(prev)
        const [moved] = next.splice(source.index, 1)
        next.splice(destination.index, 0, moved)
        return next
      })
      return
    }

    applyUpdate(prev => {
      const si = prev.findIndex(s => `LINK:${s.id}` === type)
      if (si === -1) return prev
      return prev.map((s, i) => {
        if (i !== si) return s
        const links = Array.from(s.links)
        const [moved] = links.splice(source.index, 1)
        links.splice(destination.index, 0, moved)
        return { ...s, links }
      })
    })
  }

  const save = async () => {
    setSaving(true)
    setSaveError('')

    try {
      // 1) 섹션 저장
      const secPayload = sections.map((s, i) => ({ id: s.id, title: s.title, sort_order: i }))
      const secRes = await fetch('/api/sections', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(secPayload) })
      if (!secRes.ok) {
        const d = await secRes.json().catch(() => ({}))
        setSaveError(d.error || `Sections save failed (${secRes.status})`)
        setSaving(false)
        return
      }
      const secData = await secRes.json().catch(() => ({}))
      const idMap: Record<string, string> = secData.idMap ?? {}

      // 2) 링크 저장
      const linkPayload = sections.flatMap((s) =>
        s.links.map((l, li) => {
          const realSectionId = idMap[s.id] || s.id
          return {
            ...((l as any)._new || String(l.id).startsWith('new-') ? {} : { id: l.id }),
            section_id: realSectionId, title: l.title, subtitle: l.subtitle || null,
            url: l.url, icon_text: l.icon_text, icon_url: l.icon_url, icon_mode: l.icon_mode,
            sort_order: li, click_count: l.click_count ?? 0,
            is_visible: (l as any).is_visible ?? true,
            open_in_new_tab: (l as any).open_in_new_tab ?? true,
          }
        })
      )
      if (linkPayload.length) {
        const linkRes = await fetch('/api/links', { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(linkPayload) })
        if (!linkRes.ok) {
          const d = await linkRes.json().catch(() => ({}))
          setSaveError(d.error || `Links save failed (${linkRes.status})`)
          setSaving(false)
          return
        }
      }

      setSaving(false)
      onSaved()
      window.location.reload()
    } catch (e) {
      setSaveError('Network error')
      setSaving(false)
    }
  }

  const inp = (val: string, ph: string, flex: string, onChange: (v: string) => void) => (
    <div style={{ flex, minWidth: 0 }}>
      <input type="text" value={val} placeholder={ph}
        style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f4f1ff', fontSize: 15, padding: '10px 12px', outline: 'none' }}
        onChange={e => onChange(e.target.value)} />
    </div>
  )

  const mono = { fontFamily: "'JetBrains Mono', monospace" } as const

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 28, color: '#fff', letterSpacing: '-0.02em' }}>{t('sections.title')}</span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ ...mono, fontSize: 14, color: 'rgba(123,57,252,0.6)', letterSpacing: '0.08em' }}>{t('sections.dragHint')}</span>
          <OpsBtn label={t('sections.addSection')} onClick={addSection} sm />
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="sections" type="SECTION">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps}>
              {sections.map((sec, si) => (
                <Draggable key={sec.id} draggableId={`sec-${sec.id}`} index={si}>
                  {(drag, snapshot) => (
                    <div
                      ref={drag.innerRef}
                      {...drag.draggableProps}
                      style={{
                        ...drag.draggableProps.style,
                        background: snapshot.isDragging ? '#251f41' : '#181528',
                        border: `1px solid ${snapshot.isDragging ? 'rgba(123,57,252,0.5)' : 'rgba(255,255,255,0.08)'}`,
                        marginBottom: 14,
                      }}
                    >
                      {/* Section header */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(123,57,252,0.06)' }}>
                        {/* drag handle */}
                        <div {...drag.dragHandleProps} style={{ cursor: 'grab', color: 'rgba(123,57,252,0.5)', fontSize: 14, padding: '0 4px' }}>⠿</div>
                        <input
                          type="text" value={sec.title} placeholder="섹션 이름"
                          style={{ flex: 1, background: 'transparent', border: 'none', ...mono, fontSize: 16, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(210,185,255,0.9)', outline: 'none' }}
                          onChange={e => updateSec(si, { title: e.target.value })}
                        />
                        <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
                          <OpsBtn label={t('sections.deleteSection')} onClick={() => removeSection(si)} sm />
                        </div>
                      </div>

                      {/* Links */}
                      <div style={{ padding: '12px 16px' }}>
                        {/* Col headers */}
                        <div style={{ display: 'flex', gap: 6, paddingBottom: 6, borderBottom: '1px solid rgba(255,255,255,0.07)', marginBottom: 4 }}>
                          <div style={{ width: 24 }} />
                          {[[t('sections.icon'), '108px'], [t('sections.titleCol'), '2'], [t('sections.subtitle'), '1.5'], ['URL', '2'], [t('sections.newTab'), '44px'], [t('sections.visible'), '44px'], ['', '72px']].map(([label, w]) => (
                            <div key={label} style={{ ...mono, fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', ...(w.includes('px') ? { width: w, flexShrink: 0 } : { flex: w }) }}>{label}</div>
                          ))}
                        </div>

                        <Droppable droppableId={`links-${sec.id}`} type={`LINK:${sec.id}`}>
                          {(lp) => (
                            <div ref={lp.innerRef} {...lp.droppableProps} style={{ minHeight: 8 }}>
                              {sec.links.map((l, li) => (
                                <Draggable key={l.id} draggableId={`link-${l.id}`} index={li}>
                                  {(ld, ls) => (
                                    <div
                                      ref={ld.innerRef}
                                      {...ld.draggableProps}
                                      style={{
                                        ...ld.draggableProps.style,
                                        display: 'flex', alignItems: 'flex-start', gap: 6,
                                        padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)',
                                        background: ls.isDragging ? '#251f41' : 'transparent',
                                        opacity: (l as any).is_visible === false ? 0.45 : 1,
                                      }}
                                    >
                                      {/* link drag handle */}
                                      <div {...ld.dragHandleProps} style={{ cursor: 'grab', color: 'rgba(255,255,255,0.2)', fontSize: 13, paddingTop: 8, width: 18, flexShrink: 0 }}>⠿</div>

                                      <IconCell
                                        iconText={l.icon_text} iconUrl={l.icon_url} iconMode={l.icon_mode}
                                        onTextChange={v => updateLink(si, li, { icon_text: v })}
                                        onImgChange={url => updateLink(si, li, { icon_url: url })}
                                        onModeChange={m => updateLink(si, li, { icon_mode: m })}
                                        onImageSet={url => updateLink(si, li, { icon_url: url, icon_mode: 'img' })}
                                      />

                                      {inp(l.title, '타이틀', '2', v => updateLink(si, li, { title: v }))}
                                      {inp(l.subtitle ?? '', '(선택)', '1.5', v => updateLink(si, li, { subtitle: v || null }))}
                                      {inp(l.url, 'https://', '2', v => updateLink(si, li, { url: v }))}

                                      {/* 새 탭 토글 */}
                                      <div style={{ width: 44, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 26 }}>
                                        <ToggleBtn
                                          on={(l as any).open_in_new_tab ?? true}
                                          onChange={v => updateLink(si, li, { open_in_new_tab: v } as any)}
                                        />
                                      </div>

                                      {/* 표시 토글 */}
                                      <div style={{ width: 44, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 26 }}>
                                        <ToggleBtn
                                          on={(l as any).is_visible ?? true}
                                          onChange={v => updateLink(si, li, { is_visible: v } as any)}
                                          activeColor="#5dcaa5"
                                          inactiveColor="#444"
                                        />
                                      </div>

                                      {/* delete */}
                                      <div style={{ display: 'flex', flexShrink: 0, width: 72, justifyContent: 'flex-end', paddingTop: 22 }}>
                                        <OpsBtn label="✕" onClick={() => removeLink(si, li)} sm />
                                      </div>
                                    </div>
                                  )}
                                </Draggable>
                              ))}
                              {lp.placeholder}
                            </div>
                          )}
                        </Droppable>

                        <div style={{ marginTop: 10 }}>
                          <OpsBtn label={t('sections.addLink')} onClick={() => addLink(si)} sm />
                        </div>
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {saveError && <div style={{ color: 'rgba(255,100,100,0.8)', fontSize: 14, marginTop: 8 }}>{saveError}</div>}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
        <OpsBtn label={saving ? t('common.saving') : t('sections.saveAll')} onClick={save} />
      </div>
    </div>
  )
}

// 작은 토글 버튼
function ToggleBtn({ on, onChange, activeColor = '#7b39fc', inactiveColor = '#251f41' }: {
  on: boolean; onChange: (v: boolean) => void; activeColor?: string; inactiveColor?: string
}) {
  return (
    <div
      onClick={() => onChange(!on)}
      style={{
        width: 28, height: 16, cursor: 'pointer', position: 'relative',
        background: on ? activeColor : inactiveColor,
        border: `1px solid ${on ? activeColor : 'rgba(255,255,255,0.15)'}`,
        transition: 'all 80ms',
      }}
    >
      <div style={{
        position: 'absolute', top: 2,
        left: on ? 13 : 2,
        width: 10, height: 10,
        background: '#fff',
        transition: 'left 80ms',
      }} />
    </div>
  )
}
