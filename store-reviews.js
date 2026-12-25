export function storeReviewLink(key,value){
 if(!value)return '';
 try{
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password||url.port)return '';
  if(key==='appStore'&&url.hostname==='apps.apple.com'&&/^\/(?:[a-z]{2}\/)?app\/(?:[^/]+\/)?id[0-9]+\/?$/.test(url.pathname)){
   url.search='action=write-review';url.hash='';
   return url.href;
  }
  if(key==='googlePlay'&&url.hostname==='play.google.com'&&url.pathname==='/store/apps/details'){
   const id=url.searchParams.get('id');
   if(!/^[a-z][\w]*(?:\.[a-z][\w]*)+$/i.test(id??''))return '';
   url.search=new URLSearchParams({id});url.hash='';
   return url.href;
  }
 }catch{}
 return '';
}

export function preferredStore({userAgent='',platform='',maxTouchPoints=0}){
 if(/Android/i.test(userAgent))return 'googlePlay';
 if(/iPad|iPhone|iPod/i.test(userAgent)||platform==='MacIntel'&&maxTouchPoints>1)return 'appStore';
 return '';
}
