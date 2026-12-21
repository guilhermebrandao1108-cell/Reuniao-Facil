'use client'
import {useEffect,useRef} from 'react'
import {start} from './room.mjs'
export default function Page(){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(ref.current)return start(ref.current)},[])
 return <main><div ref={ref} id="pauta01"><div role="status" aria-atomic="true" className="notice" data-notice=""></div><div role="alert" className="notice bad" data-error=""></div><div data-app="">Abrindo sala…</div></div></main>
}

