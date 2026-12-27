/* Rendering translations; dictionaries belong to content/. Geometry and scene ids stay unchanged. */
(function () {
  const G=window.G, $=G.$, dict=window.DAVIS_TEXT || {};
  const lang=['en','es','fa'].includes(G.S.lang)?G.S.lang:'en';
  document.documentElement.lang=lang;
  document.body.classList.toggle('rtl-text',lang==='fa');
  const entries=Object.entries(dict).filter(([en])=>en.trim()).sort((a,b)=>b[0].length-a[0].length);
  const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=new RegExp(entries.map(([en])=>(/^[A-Za-z0-9]/.test(en)?'(?<![A-Za-z0-9_])':'')+escape(en)+(/[A-Za-z0-9]$/.test(en)?'(?![A-Za-z0-9_])':'')).join('|'),'g');
  // Guard: a line with no Spanish/Dari entry is listed once in G.untranslated and the console (run tools/check-text.js before shipping).
  const EN=/\b(the|and|is|are|to|of|you|your|with|then|will|this|that|from|what|who)\b.*\b(the|and|is|are|to|of|you|your|with|then|will|this|that|from|what|who)\b/i;
  G.untranslated=new Set();
  const src=/(\b(?:src|class|id|style|type)="[^"]*"|\bdata-[a-z]+="[^"]*"|url\([^)]*\))/; // class names (class="on" became "en" in Spanish and the quiz bars never turned green) and file names are never translated (the folder itself is called Davis…)
  G.tr=text=>{if(lang==='en')return String(text);const out=String(text).split(src).map((part,i)=>i%2?part:part.replace(pattern,en=>(lang==='fa'?dict[en].fa.replace(/▶/g,'◀'):dict[en][lang]))).join('');const plain=out.replace(/<[^>]*>/g,' ');if(EN.test(plain)&&!G.untranslated.has(text)){G.untranslated.add(text);console.warn('Davis: no '+lang+' text for:',String(text).slice(0,120));}return out;};
  // User-initiated switching reloads the saved checkpoint so active conversations use one language throughout.
  const languages=document.createElement('div');languages.id='languages';languages.setAttribute('aria-label','Language');
  [['en','EN'],['es','ES'],['fa','دری']].forEach(([id,label])=>{const b=document.createElement('button');b.textContent=label;b.lang=id;b.setAttribute('aria-pressed',String(id===lang));b.onclick=()=>{if(id===lang)return;try{const left=!G.titleLive&&G.talkLeft&&G.talkLeft();if(left){sessionStorage.setItem('davisTalk',JSON.stringify(left));G.finishTalk();}}catch(e){}G.S.lang=id;G.save();try{if(!G.titleLive)sessionStorage.setItem('davisStay','1');}catch(e){}location.reload();};languages.appendChild(b);});
  $('stage').appendChild(languages);
  // Static labels and newly created buttons keep their normal event handlers.
  if(lang!=='en'){
    const walk=node=>{
      if(node.parentElement?.closest('[data-user-text]'))return;
      if(node.nodeType===3){const translated=G.tr(node.data);if(translated!==node.data)node.data=translated;return;}
      if(node.nodeType!==1||['SCRIPT','STYLE','TEXTAREA','CANVAS'].includes(node.tagName)||node.id==='languages'||node.hasAttribute('data-user-text'))return;
      for(const attr of ['title','aria-label'])if(node.hasAttribute(attr)){const v=node.getAttribute(attr),t=G.tr(v);if(t!==v)node.setAttribute(attr,t);}
      [...node.childNodes].forEach(walk);
    };
    walk($('stage'));
    const observer=new MutationObserver(records=>{observer.disconnect();records.forEach(r=>{if(r.type==='characterData')walk(r.target);else r.addedNodes.forEach(walk);});observer.observe($('stage'),{subtree:true,childList:true,characterData:true});});
    observer.observe($('stage'),{subtree:true,childList:true,characterData:true});
    for(const method of ['fillText','strokeText']){const original=CanvasRenderingContext2D.prototype[method];CanvasRenderingContext2D.prototype[method]=function(text,...args){return original.call(this,G.tr(text),...args);};}
  }
  const exportText=G.exportText;G.exportText=pending=>G.workExport(exportText,pending,G.tr);
})();
