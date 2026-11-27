import {useRef, useState} from 'react';

const CHAPTERS=[
 [0,'0:00','Purpose'],[18.24,'0:18','Discovery'],[46.16,'0:46','Provider journey'],
 [66.6,'1:07','Correction & review'],[94.72,'1:35','Operating care'],
 [108.08,'1:48','Family & provider'],[135.44,'2:15','Build & pilot']
];

export default function WalkthroughVideo(){
 const video=useRef(null);const [notice,setNotice]=useState('');
 async function seek(seconds){
  const player=video.current;if(!player)return;
  player.currentTime=seconds;player.focus();
  try{await player.play();setNotice('');}catch{setNotice('Press play to watch this chapter.');}
 }
 return <section id="watch" className="packet-video" aria-labelledby="video-heading">
  <div className="packet-video-intro"><div><p className="packet-kicker">THE COMPLETE WALKTHROUGH · 3 MIN 8 SEC</p><h2 id="video-heading">Watch the service come together.</h2><p>Real app interactions, from evidence to a provider’s application, Ministry review and a family’s next step.</p></div><a href="/walkthrough/submission-walkthrough.mp4" download>Download the video ↗</a></div>
  <video ref={video} controls playsInline preload="metadata" poster="/walkthrough/poster.png" aria-label="Zaid Soomro’s assessment walkthrough" aria-describedby="video-note">
   <source src="/walkthrough/submission-walkthrough.mp4" type="video/mp4"/>
   <track kind="captions" src="/walkthrough/captions.vtt" srcLang="en" label="English"/>
   <p><a href="/walkthrough/submission-walkthrough.mp4">Watch the video</a> or <a href="/walkthrough/Transcript.txt">read the transcript</a>.</p>
  </video>
  <nav className="packet-video-chapters" aria-label="Video chapters">{CHAPTERS.map(([seconds,time,label])=><button key={seconds} onClick={()=>seek(seconds)}><span>{time}</span>{label}</button>)}</nav>
  {notice&&<p role="status">{notice}</p>}
  <p id="video-note" className="packet-video-note">English captions available. Recorded with fictional data and edited for pacing. <a href="/walkthrough/Transcript.txt">Read the transcript</a>.</p>
 </section>;
}
