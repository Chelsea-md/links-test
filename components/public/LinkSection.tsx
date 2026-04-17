'use client'
import { Section, Link, ElementStyle } from '@/types'
import { useState } from 'react'

interface LinkCardProps {
  link: Link
  linkTitleStyle?: ElementStyle
  linkSubtitleStyle?: ElementStyle
  linkHeight?: number
}

function LinkCard({ link, linkTitleStyle, linkSubtitleStyle, linkHeight }: LinkCardProps) {
  const [hovered, setHovered] = useState(false)
  if (!link.visible) return null

  const handleClick = () => {
    // Legacy click counter (keeps links.click_count working)
    fetch('/api/clicks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ link_id: link.id }),
    }).catch(() => {})
    // Unified analytics event (grouped by URL, 30-day rolling)
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'link_click', url: link.url, title: link.title }),
    }).catch(() => {})
    if (link.url && link.url !== '#') {
      if (link.new_tab) window.open(link.url, '_blank', 'noopener,noreferrer')
      else window.location.href = link.url
    }
  }

  const showIcon = link.icon_mode === 'img' ? !!link.icon_url : !!link.icon_text

  return (
    <div onClick={handleClick}
      style={{
        display:'flex',alignItems:'center',gap:18,padding:'0 22px',height:linkHeight??80,
        background:hovered?'#1e1838':'#161228',
        border:`1px solid ${hovered?'rgba(123,57,252,0.5)':'rgba(255,255,255,0.09)'}`,
        borderTop:'none',color:'#f4f1ff',cursor:'pointer',position:'relative',
        transition:'background 90ms,border-color 90ms',overflow:'hidden',
      }}
      onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}>
      <div style={{position:'absolute',left:0,top:0,bottom:0,width:3,background:'linear-gradient(180deg,#b48aff,#7b39fc)',opacity:hovered?1:0,transition:'opacity 90ms'}}/>
      {showIcon&&(
        <div style={{width:44,height:44,border:`1px solid ${hovered?'#7b39fc':'rgba(255,255,255,0.14)'}`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'var(--mono)',fontSize:14,fontWeight:500,color:hovered?'#b48aff':'rgba(255,255,255,0.38)',flexShrink:0,background:hovered?'rgba(123,57,252,0.12)':'rgba(255,255,255,0.04)',transition:'all 90ms',overflow:'hidden'}}>
          {link.icon_mode==='img'&&link.icon_url?<img src={link.icon_url} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}/>:link.icon_text}
        </div>
      )}
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontFamily:linkTitleStyle?`'${linkTitleStyle.fontFamily}', sans-serif`:'var(--sans)',fontWeight:600,fontSize:linkTitleStyle?.fontSize??22,letterSpacing:'-0.01em',color:hovered?'#fff':'rgba(244,241,255,0.92)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',transition:'color 90ms'}}>
          {link.title}
          {!link.new_tab&&<span style={{fontSize:16,color:'rgba(255,255,255,0.3)',marginLeft:8}}>↩</span>}
        </div>
        {link.subtitle&&<div style={{fontFamily:linkSubtitleStyle?`'${linkSubtitleStyle.fontFamily}', sans-serif`:'var(--mono)',fontSize:linkSubtitleStyle?.fontSize??15,color:'rgba(244,241,255,0.45)',marginTop:4,letterSpacing:'0.04em'}}>{link.subtitle}</div>}
      </div>
      <span style={{fontSize:20,color:'#b48aff',opacity:hovered?1:0,transform:hovered?'translateX(0)':'translateX(-5px)',transition:'all 90ms',flexShrink:0}}>→</span>
    </div>
  )
}

interface LinkSectionProps {
  section: Section & { links: Link[] }
  sectionTitleStyle?: ElementStyle
  linkTitleStyle?: ElementStyle
  linkSubtitleStyle?: ElementStyle
  sectionGap?: number
  linkHeight?: number
}

export default function LinkSection({ section, sectionTitleStyle, linkTitleStyle, linkSubtitleStyle, sectionGap, linkHeight }: LinkSectionProps) {
  const visible = section.links?.filter(l => l.visible) ?? []
  if (!visible.length) return null
  const firstVisIdx = section.links.findIndex(l => l.visible)
  return (
    <div style={{marginBottom:sectionGap??30}}>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
        <span style={{fontFamily:sectionTitleStyle?`'${sectionTitleStyle.fontFamily}', sans-serif`:'var(--mono)',fontSize:sectionTitleStyle?.fontSize??16,letterSpacing:'0.16em',textTransform:'uppercase',color:'rgba(210,185,255,0.9)',whiteSpace:'nowrap'}}>{section.title}</span>
        <div style={{flex:1,height:1,background:'linear-gradient(90deg,rgba(123,57,252,0.45),transparent)'}}/>
      </div>
      <div>
        {section.links.map((link,i)=>link.visible?(
          <div key={link.id} style={i===firstVisIdx?{borderTop:'1px solid rgba(255,255,255,0.09)'}:{}}>
            <LinkCard link={link} linkTitleStyle={linkTitleStyle} linkSubtitleStyle={linkSubtitleStyle} linkHeight={linkHeight}/>
          </div>
        ):null)}
      </div>
    </div>
  )
}
