(function(root){
  'use strict';
  const sites = Object.freeze({
    youtube:'https://www.youtube.com/', google:'https://www.google.com/',
    gmail:'https://mail.google.com/', whatsapp:'https://web.whatsapp.com/',
    instagram:'https://www.instagram.com/', github:'https://github.com/',
    maps:'https://maps.google.com/'
  });
  function parse(input) {
    const raw=String(input||'').trim().replace(/^hey\s+tharun(?:\s+karthik)?[\s,!.:]*/i,'').trim();
    const lower=raw.toLowerCase();
    let m;
    if(!raw) return {type:'empty'};
    if((m=raw.match(/^open\s+(?:the\s+)?(.+?)[.!?]*$/i))){
      const name=m[1].toLowerCase().replace(/\s+/g,'');
      if(sites[name]) return {type:'link',url:sites[name],label:name};
    }
    if((m=raw.match(/^play\s+(.+)$/i)))
      return {type:'play',query:m[1].trim()};
    if((m=raw.match(/^find (?:a )?videos? (?:on youtube )?(?:for )?(.+)$/i)))
      return {type:'link',url:'https://www.youtube.com/results?search_query='+encodeURIComponent(m[1]),label:'YouTube search'};
    if((m=raw.match(/^search(?:\s+google)?(?:\s+for)?\s+(.+)$/i)))
      return {type:'link',url:'https://www.google.com/search?q='+encodeURIComponent(m[1]),label:'Google search'};
    if((m=raw.match(/^send\s+(mail|email|gmail|whatsapp|instagram(?:\s+message)?)\s+to\s+(.+?)\s+(?:saying|with message)\s+(.+)$/i))){
      const service=m[1].toLowerCase();
      return {type:'message',service:service.startsWith('instagram')?'instagram':service==='whatsapp'?'whatsapp':'mail',contact:m[2].trim(),message:m[3].trim()};
    }
    if(/\btime\b/.test(lower) && /^(what|tell|time)/.test(lower)) return {type:'time'};
    if(/\bdate\b|\bday is it\b/.test(lower) && /^(what|tell|date)/.test(lower)) return {type:'date'};
    if(/joke/.test(lower)) return {type:'joke'};
    return {type:'unknown'};
  }
  function videoId(input){
    try{
      const url=new URL(input);
      if(!['https:','http:'].includes(url.protocol))return null;
      const host=url.hostname.toLowerCase().replace(/^www\./,'');
      let id=null;
      if(host==='youtu.be')id=url.pathname.split('/')[1];
      if(host==='youtube.com'||host==='m.youtube.com'){
        id=url.pathname==='/watch'?url.searchParams.get('v'):url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
      }
      return /^[a-zA-Z0-9_-]{11}$/.test(id||'')?id:null;
    }catch{return null;}
  }
  function gmailDraft(to,body){
    const params=new URLSearchParams({view:'cm',fs:'1',to, su:'Message',body});
    return 'https://mail.google.com/mail/?'+params.toString();
  }
  const api={parse,sites,videoId,gmailDraft};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.SpidiCommands=api;
})(typeof globalThis!=='undefined'?globalThis:this);
