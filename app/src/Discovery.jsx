import {useEffect} from 'react';
import './submission.css';

// Preserve the original research workspace, including filters, sources, sharing and exports.
export default function Discovery(){
 useEffect(()=>{document.title='Problem discovery · Government employee workspace';},[]);
 const params=new URLSearchParams(typeof location==='undefined'?'':location.search);
 const focus=params.get('focus')==='childcare'?'?focus=childcare':'';
 const hash=typeof location==='undefined'?'':location.hash;
 return <main id="discovery" className="discovery-original" aria-label="Government employee problem discovery workspace">
  <iframe src={`/problem-discovery/index.html${focus}${hash}`} title="Government employee workspace — complaints, filters and source evidence"/>
 </main>;
}
