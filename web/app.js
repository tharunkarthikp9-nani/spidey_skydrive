'use strict';
const $=id=>document.getElementById(id);
let contacts={}, activity=[], recognition=null, listening=false, armedUntil=0, lastSpeech='';
let youtubeKey='';
try{youtubeKey=sessionStorage.getItem('spidy-youtube-key')||'';}catch{}
if(youtubeKey)$('settings-message').textContent='A YouTube key is saved for this session.';
$('youtube-settings').onsubmit=e=>{
  e.preventDefault();youtubeKey=$('youtube-key').value.trim();
  try{sessionStorage.setItem('spidy-youtube-key',youtubeKey);}catch{}
  $('youtube-key').value='';$('settings-message').textContent=youtubeKey?'Key saved for this session.':'No key entered.';
};
$('remove-key').onclick=()=>{
  youtubeKey='';try{sessionStorage.removeItem('spidy-youtube-key');}catch{}
  $('youtube-key').value='';$('settings-message').textContent='Key removed.';
};
try { contacts=JSON.parse(localStorage.getItem('spidy-contacts')||'{}')||{}; } catch {}
function saveContacts(){try{localStorage.setItem('spidy-contacts',JSON.stringify(contacts));}catch{$('contact-message').textContent='Browser storage is unavailable.';}}
function page(name){
  document.querySelectorAll('.page').forEach(el=>el.hidden=el.id!==name);
  document.querySelectorAll('.nav').forEach(el=>{el.classList.toggle('active',el.dataset.page===name);el.setAttribute('aria-current',el.dataset.page===name?'page':'false');});
  $('page-title').textContent=name[0].toUpperCase()+name.slice(1);
}
document.querySelectorAll('.nav').forEach(el=>el.addEventListener('click',()=>page(el.dataset.page)));
function status(text,live=false){$('status').querySelector('span').textContent=text;$('status').classList.toggle('listening',live);}
function feedback(text){$('feedback').textContent=text;}
function log(command,result){
  activity.unshift({command,result,time:new Date().toLocaleTimeString()});
  activity=activity.slice(0,100);renderLog();
}
function renderLog(){
  $('log').replaceChildren();
  for(const item of activity){const li=document.createElement('li');li.textContent=item.time+' · '+item.command+' — '+item.result;$('log').append(li);}
}
$('clear').onclick=()=>{activity=[];renderLog();};
function openLink(url,label){
  feedback('Opening '+label+'. If your browser blocks it, use the link below.');
  const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=' Open '+label;
  $('feedback').append(a);
  window.open(url,'_blank','noopener,noreferrer');
}
function showVideo(id,title){
  $('player-panel').hidden=false;$('video-title').textContent=title;
  $('video-frame').replaceChildren();
  const frame=document.createElement('iframe');
  frame.src='https://www.youtube.com/embed/'+id+'?autoplay=1';
  frame.title='YouTube video player';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen=true;$('video-frame').append(frame);
  $('video-link').href='https://www.youtube.com/watch?v='+id;
  feedback('Video ready. Press Play in the player if autoplay is blocked.');
}
$('stop-video').onclick=()=>{$('video-frame').replaceChildren();$('player-panel').hidden=true;};
async function playSong(query){
  const id=SpidiCommands.videoId(query);
  if(id){showVideo(id,'YouTube video');return 'Video ready';}
  const search='https://www.youtube.com/results?search_query='+encodeURIComponent(query);
  if(!youtubeKey){
    feedback('To play by song name inside Tharun Karthik, add a YouTube Data API key in Settings. You can also choose a video from ');
    const a=document.createElement('a');a.href=search;a.target='_blank';a.rel='noopener noreferrer';a.textContent='YouTube search';$('feedback').append(a);
    return 'YouTube search ready';
  }
  feedback('Finding a video…');
  try{
    const params=new URLSearchParams({part:'snippet',type:'video',videoEmbeddable:'true',maxResults:'5',q:query,key:youtubeKey});
    const response=await fetch('https://www.googleapis.com/youtube/v3/search?'+params);
    if(!response.ok)throw new Error('Search failed');
    const data=await response.json();
    const item=data.items?.find(entry=>/^[a-zA-Z0-9_-]{11}$/.test(entry.id?.videoId||''));
    if(!item)throw new Error('No video');
    showVideo(item.id.videoId,item.snippet?.title||query);return 'Video ready';
  }catch{
    feedback('YouTube search could not connect. Check the key or try ');
    const a=document.createElement('a');a.href=search;a.target='_blank';a.rel='noopener noreferrer';a.textContent='YouTube search';$('feedback').append(a);
    return 'Video search unavailable';
  }
}
async function run(command){
  page('home');
  const result=SpidiCommands.parse(command);
  let summary='';
  switch(result.type){
    case 'link': summary='Opened '+result.label;openLink(result.url,result.label);break;
    case 'play': summary=await playSong(result.query);break;
    case 'time': summary=new Date().toLocaleTimeString();feedback('The time is '+summary);break;
    case 'date': summary=new Date().toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'});feedback(summary);break;
    case 'joke': summary='Why did the spider become a developer? It loved the web.';feedback(summary);break;
    case 'message': {
      const c=result.service==='mail'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.contact)
        ?{email:result.contact}:contacts[result.contact.toLowerCase()];
      const field=result.service==='mail'?'email':result.service==='whatsapp'?'phone':'ig';
      if(!c||!c[field]){summary='Add this contact and its '+field+' in Contacts first.';feedback(summary);break;}
      if(result.service==='mail'){
        openLink(SpidiCommands.gmailDraft(c.email,result.message),'Gmail draft');
        summary='Gmail draft prepared for review';
      } else if(result.service==='whatsapp'){
        openLink('https://wa.me/'+c.phone+'?text='+encodeURIComponent(result.message),'WhatsApp draft');
      } else {
        try{await navigator.clipboard.writeText(result.message);summary='Instagram text copied.';}catch{summary='Copy this message manually: '+result.message;}
        openLink('https://www.instagram.com/'+encodeURIComponent(c.ig)+'/','Instagram profile');
        $('feedback').append(document.createTextNode(' · '+summary));
      }
      summary=summary||'Message prepared for review';break;
    }
    case 'empty': summary='Enter a command.';feedback(summary);break;
    default: summary='Command not recognized. Open Help for examples.';feedback(summary);
  }
  if(result.type!=='empty') log(command,summary);
}
$('command-form').onsubmit=e=>{e.preventDefault();const command=$('command').value.trim();$('command').value='';if(command)run(command);};
document.querySelectorAll('[data-command]').forEach(el=>el.onclick=()=>run(el.dataset.command));
function renderContacts(){
  $('contact-list').replaceChildren();
  for(const [key,c] of Object.entries(contacts)){
    const li=document.createElement('li');li.textContent=c.name+' · '+[c.email,c.phone,c.ig?'@'+c.ig:''].filter(Boolean).join(' · ');
    const del=document.createElement('button');del.className='secondary';del.textContent='Remove';del.onclick=()=>{delete contacts[key];saveContacts();renderContacts();};li.append(del);$('contact-list').append(li);
  }
}
$('contact-form').onsubmit=e=>{
  e.preventDefault();
  const name=$('contact-name').value.trim(),email=$('contact-email').value.trim(),phone=$('contact-phone').value.replace(/[\s()+-]/g,''),ig=$('contact-ig').value.trim().replace(/^@/,'');
  if(!name||(!email&&!phone&&!ig)){$('contact-message').textContent='Enter a name and at least one contact detail.';return;}
  if(phone&&!/^\d{7,15}$/.test(phone)){$('contact-message').textContent='Enter a valid number with country code.';return;}
  if(ig&&!/^[a-zA-Z0-9._]{1,30}$/.test(ig)){$('contact-message').textContent='Enter a valid Instagram username.';return;}
  const key=name.toLowerCase();
  if(key==='__proto__'||key==='constructor'||key==='prototype'){$('contact-message').textContent='Choose another contact name.';return;}
  contacts[key]={name,email,phone,ig};saveContacts();renderContacts();e.target.reset();$('contact-message').textContent='Contact saved.';
};
renderContacts();
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
function micUI(){ $('mic').disabled=listening;$('stop').disabled=!listening;status(listening?'Listening':'Ready',listening); }
function stopMic(){listening=false;armedUntil=0;if(recognition){try{recognition.stop();}catch{}}micUI();}
$('stop').onclick=()=>{stopMic();feedback('Microphone stopped.');};
$('mic').onclick=()=>{
  if(window.spidyDesktop){
    window.spidyDesktop.openVoiceBrowser().then(()=>{
      feedback('Tharun Karthik opened in your browser. Click Start mic there and allow microphone access. Keep this desktop app open.');
    }).catch(()=>feedback('Could not open the browser. Try the browser version using the README instructions.'));
    return;
  }
  if(!SpeechRecognition){feedback('Voice recognition is unavailable in this browser. Try Chrome or Edge, or type a command.');return;}
  if(listening)return;
  recognition=new SpeechRecognition();recognition.lang='en-US';recognition.continuous=true;recognition.interimResults=false;
  recognition.onresult=e=>{
    for(let i=e.resultIndex;i<e.results.length;i++){
      if(!e.results[i].isFinal)continue;
      const heard=e.results[i][0].transcript.trim();lastSpeech=heard;
      const wake=heard.match(/\bhey\s+tharun(?:\s+karthik)?\b[\s,!.:]*/i);
      if(wake){const rest=heard.slice(wake.index+wake[0].length).trim();if(rest){armedUntil=0;run(rest);}else{armedUntil=Date.now()+10000;feedback('Listening for your command.');}}
      else if(Date.now()<armedUntil){armedUntil=0;run(heard);}
      else feedback('Heard speech. Say “Hey Tharun” to activate.');
    }
  };
  recognition.onerror=e=>{
    feedback(e.error==='network'?'Speech service could not connect. Check your internet connection and try Chrome or Edge.':
      'Microphone: '+e.error+'. Check browser microphone permissions or use typed commands.');
    stopMic();
  };
  recognition.onend=()=>{if(listening){try{recognition.start();}catch{stopMic();feedback('Microphone stopped. Start it again to continue.');}}};
  try{listening=true;recognition.start();micUI();feedback('Listening. Say “Hey Tharun, open YouTube”.');}
  catch{stopMic();feedback('Could not start the microphone.');}
};
if(window.spidyDesktop){
  $('mic').textContent='●  Open browser mic';
  $('stop').hidden=true;
  document.querySelector('.hero-copy p').textContent='Open Tharun Karthik in your browser for voice commands. Keep this app open while using the browser version.';
}
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
