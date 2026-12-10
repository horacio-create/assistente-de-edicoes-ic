'use strict';
const $ = id => document.getElementById(id);
let job = null, active = null, selected = new Set(), dirty = false, busy = false, plan = null, exportIds = [], previewIndex = 0, previewTimer, previewSerial = 0, finalSerial = 0, info = {}, exportFolder = "", planTimer, planSerial = 0;
const defaults = {width:1280,height:720,mode:'contain',color:'#15191e',rotation:0,flipH:false,flipV:false,zoom:1,scaleX:1,scaleY:1,proportionLocked:true,x:0,y:0,safe:true,lockSize:false,lockX:false,lockY:false,lockOutput:false,logoId:null,logoScale:.12,logoX:.97,logoY:.03};
function mediaGeometry(m){
 const s=m.settings,angle=s.rotation*Math.PI/180,cos=Math.abs(Math.cos(angle)),sin=Math.abs(Math.sin(angle));
 let iw,ih;if(s.rotation%90===0){iw=s.rotation%180?m.height:m.width;ih=s.rotation%180?m.width:m.height;}
 else{const spanX=m.width*cos+m.height*sin,spanY=m.width*sin+m.height*cos;iw=Math.ceil((m.width+spanX)/2)-Math.floor((m.width-spanX)/2);ih=Math.ceil((m.height+spanY)/2)-Math.floor((m.height-spanY)/2);}
 const factor=s.lockSize?1:(s.mode==='cover'?Math.max(s.width/iw,s.height/ih):Math.min(s.width/iw,s.height/ih))*s.zoom;
 const drawW=Math.max(1,Math.round(m.width*factor*(s.scaleX??1))),drawH=Math.max(1,Math.round(m.height*factor*(s.scaleY??1)));
 let rw=Math.max(1,Math.round(iw*factor)),rh=Math.max(1,Math.round(ih*factor));
 if((s.scaleX??1)!==1||(s.scaleY??1)!==1){if(s.rotation%90===0){rw=s.rotation%180?drawH:drawW;rh=s.rotation%180?drawW:drawH;}else{const spanX=drawW*cos+drawH*sin,spanY=drawW*sin+drawH*cos;rw=Math.ceil((drawW+spanX)/2)-Math.floor((drawW-spanX)/2);rh=Math.ceil((drawH+spanY)/2)-Math.floor((drawH-spanY)/2);}}
 return {factor,rw,rh,x:Math.round((s.width-rw)/2+s.x*s.width),y:Math.round((s.height-rh)/2+s.y*s.height),drawW,drawH};
}

let reorderDrag=null, reorderFrame=0;
let selectionAnchor=null, rubber=null, suppressCardClick=false, liveFrame=0, screenPreset='1280x720', screenRatio=16/9, screenLocked=true;
const liveAssets=new Map(), historySelected=new Set();let historyUndo=[];
const thumbCache = new Map(), thumbKeys = new Map();
let thumbRun=0;
const editHistory=new EditHistory();let historyJob=null,undoGesture=null,undoGestureSerial=0,completionTimer;
function editSettings(items,mutate){
 if(historyJob!==job?.id){editHistory.clear();historyJob=job?.id;}
 const snapshot=()=>{const values=items.map(m=>({id:m.id,settings:structuredClone(m.settings)}));if(editorKind==='video'&&job?.meta?.composition)values.push({id:'@composition',settings:structuredClone(job.meta)});return values;};
 const before=snapshot();mutate();editHistory.record(before,snapshot(),undoGesture?`${undoGesture}:${items.map(m=>m.id).join(',')}`:null);
}
function undoEdit(redo=false){
 if(!job||busy||historyJob!==job.id)return;
 undoGesture=null;
 const snapshot=redo?editHistory.redo():editHistory.undo();if(!snapshot)return;
 for(const entry of snapshot){if(entry.id==='@composition'){job.meta=entry.settings;continue;}const m=job.media.find(m=>m.id===entry.id);if(m){m.settings=entry.settings;thumbCache.delete(m.id);thumbKeys.delete(m.id);}}
 document.activeElement?.blur();markDirty();activate(snapshot.some(entry=>entry.id===active)?active:(snapshot.find(entry=>entry.id!=='@composition')?.id||job.media[0]?.id));toast(redo?'Ajuste refeito.':'Ajuste desfeito.');
}
function showCompletion(){clearTimeout(completionTimer);$('export-complete').hidden=false;completionTimer=setTimeout(()=>$('export-complete').hidden=true,3000);}
function resetCompletion(){clearTimeout(completionTimer);$('export-complete').hidden=true;}

async function refreshThumbs(){const run=++thumbRun;for(const m of job?.media||[]){if(run!==thumbRun)return;const key=JSON.stringify(m.settings);if(thumbKeys.get(m.id)===key)continue;try{const result=await request('/api/preview',{id:m.id,settings:m.settings});if(run!==thumbRun)return;if(JSON.stringify(m.settings)!==key)continue;thumbCache.set(m.id,result.image);thumbKeys.set(m.id,key);const i=job.media.findIndex(x=>x.id===m.id);const card=$('grid').children[i];if(card)card.querySelector('.thumb').src=result.image;}catch(e){/* The individual editor displays decoding errors. */}}}
function toast(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(toast.timer); toast.timer = setTimeout(() => $('toast').hidden = true, 6500); }
// Pela rede o servidor não enxerga as pastas deste computador: ele exporta para uma pasta temporária (navegador:<token>)
// e o navegador grava os arquivos na pasta escolhida (Chrome/Edge em HTTPS) ou os baixa (qualquer navegador, inclusive HTTP).
const browserTargets=new Map();let planTarget=null;
async function request(path, body, method) {
  const target=body?.folder&&browserTargets.get(body.folder);
  if(target)body={...body,folder:'navegador:'+target.token};
  if(path==='/api/plan')planTarget=target||null;
  const data=await baseRequest(path,body,method);
  // exportação na fila: os arquivos só existem no fim; quem entrega é export-progress.js, depois do resultado
  const delivery=path==='/api/export'?(data.queued?null:planTarget):['/api/vector/export','/api/eap/export','/api/molduras/exportar','/api/estampas/exportar'].includes(path)?target:null;
  if(delivery){await deliver(delivery);if(data.path)data.path=delivery.label;}
  return data;
}
async function browserFolder(downloadOnly=false){
  let handle=null;
  if(!downloadOnly&&window.showDirectoryPicker){
    try{handle=await showDirectoryPicker({id:'indoor-export',mode:'readwrite',startIn:'downloads'});}
    catch(e){
      if(e.name==='AbortError')return null;
      if(['SecurityError','NotAllowedError'].includes(e.name))throw new Error('O navegador não permitiu usar esta pasta. Escolha uma pasta de trabalho ou use Baixar em Downloads.');
      throw e;
    }
  }
  const label=handle?handle.name+' (neste computador)':'Downloads deste computador';
  browserTargets.set(label,{token:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),handle,label});
  return label;
}
async function deliver(target){
  const kept=[];
  try{
    for(const name of await baseRequest('/api/entrega?token='+target.token)){
      const response=await fetch(`/entrega?token=${target.token}&name=${encodeURIComponent(name)}`);
      if(!response.ok)throw new Error(`Não foi possível baixar ${name}.`);
      const parts=name.split('/'),file=parts.pop();
      if(!target.handle){const a=document.createElement('a');a.href=URL.createObjectURL(await response.blob());a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);continue;}
      let dir=target.handle;for(const p of parts)dir=await dir.getDirectoryHandle(p,{create:true});
      const exists=await dir.getFileHandle(file).then(()=>true,()=>false);
      if(exists&&!confirm(`"${name}" já existe na pasta ${target.handle.name}. Substituir?`)){kept.push(name);await response.body.cancel();continue;}
      await response.body.pipeTo(await (await dir.getFileHandle(file,{create:true})).createWritable());
    }
  }finally{await baseRequest('/api/entrega-limpar',{token:target.token}).catch(()=>{});}
  if(kept.length)toast(`Mantido${kept.length>1?'s':''} sem substituir: ${kept.join(', ')}.`);
}
async function baseRequest(path, body, method) {
  const response = await fetch(path, {method:method || (body ? 'POST' : 'GET'),headers:body ? {'Content-Type':'application/json','X-Indoor':'1'} : {},body:body ? JSON.stringify(body) : undefined});
  if (response.status === 401) { location.replace('/login.html'); throw new Error('Sessão encerrada. Entre novamente.'); }
  const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a operação.'); return data;
}
function markDirty(){dirty = true; $('save-state').textContent='Alterações por salvar'; $('save').disabled = false; plan=null; $('confirm-export').disabled=true;}
function current(){return job?.media.find(m=>m.id===active);}
function dimensions(){return {width:Number($('width').value),height:Number($('height').value),screenPreset,aspectLocked:screenLocked,aspectRatio:screenRatio};}
function setBusy(state){busy=state;$('grid').inert=state;$('editor-controls').inert=state||!current();document.querySelector('.presetbar').inert=state;document.querySelector('.toolbar').inert=state;document.querySelector('.export-layout').inert=state;document.body.classList.toggle('busy',state);for(const id of ['new-job','add-files','save','open-export','confirm-export'])$(id).disabled=state; syncAudio();if(state)videoPlayer.pause();if(!state){updateCounts();syncLocks();}}
async function guard(fn){if(busy)return;setBusy(true);try{await fn();}catch(e){toast(e.message);}finally{setBusy(false);}}
function updateCounts(){const n=job?.media.length||0;document.body.classList.toggle('has-media',n>0);$('media-count').textContent=n;$('empty').hidden=n>0;$('editor').hidden=n===0;document.querySelector('.production').classList.toggle('no-media',n===0);$('selection-count').textContent=selected.size ? `${selected.size} mídia${selected.size>1?'s':''} selecionada${selected.size>1?'s':''}` : 'Nenhuma mídia selecionada';$('open-export').disabled=!selected.size||busy;$('save').disabled=!dirty||busy;$('confirm-export').disabled=!plan||busy;syncAudio();}
function renderGrid(){const grid=$('grid');grid.replaceChildren();for(const m of job?.media||[]){const card=document.createElement('article');card.dataset.id=m.id;card.onclick=e=>{if(!e.target.closest('img,button,input,label'))selectMedia(m.id,e);};card.className='card'+(m.id===active?' active':'')+(selected.has(m.id)?' selected':'');const label=document.createElement('label');label.className='select-card';const check=document.createElement('input');check.type='checkbox';check.checked=selected.has(m.id);check.setAttribute('aria-label',`Selecionar ${m.name}`);check.onchange=()=>{selectionAnchor=m.id;card.classList.toggle('selected',check.checked);check.checked?selected.add(m.id):selected.delete(m.id);updateCounts();};label.append(check);const img=document.createElement('img');img.className='thumb';img.alt=m.name;img.src=thumbCache.get(m.id)||`/media/${m.id}`;img.draggable=false;img.onclick=e=>selectMedia(m.id,e);const edit=document.createElement('button');edit.className='edit-card';edit.textContent='Ajustar';edit.onclick=e=>selectMedia(m.id,e);const body=document.createElement('div');body.className='card-body';const title=document.createElement('strong');title.textContent=m.name+(m.page?` · pág. ${m.page}`:'');title.title=title.textContent;const sub=document.createElement('small');sub.textContent=`${m.width} × ${m.height} → ${m.settings.width} × ${m.settings.height}${m.kind==='video'?' · '+seconds(videoLength(m)):''}`;body.append(title,sub);const ordinal=document.createElement('span');ordinal.className='media-ordinal';ordinal.textContent=job.media.indexOf(m)+1;card.title='Arraste para mudar a ordem de exportação';card.append(label,img,edit,ordinal,body);grid.append(card);}const add=document.createElement("button");add.className="add-card";add.innerHTML=`<span>${icon('plus')}</span><strong>Adicionar ${editorKind==='video'?'vídeos':'imagens'}</strong><small>Clique ou arraste aqui</small>`;add.onclick=()=>$("files").click();grid.append(add);updateCounts();syncAudio();refreshThumbs();requestAnimationFrame(syncStripArrows);}
function activate(id){const previous=job?.media.findIndex(m=>m.id===active)??-1;const next=job?.media.findIndex(m=>m.id===id)??-1;const switched=active!==id;if(switched)undoGesture=null;active=id;if(switched)animateImage(next>=previous?1:-1);const m=current();if(!m)return;const s=m.settings;$('editor-image').src=thumbCache.get(m.id)||`/media/${m.id}`;$('notes').replaceChildren();$('editor-controls').inert=false;$('editing-name').textContent=m.name+(m.page?` · página ${m.page}`:'');$('mode').value=s.mode;$('color').value=s.color;$('zoom').value=s.zoom;$('zoom-value').textContent=Math.round(s.zoom*100)+'%';$('pos-x').value=s.x;$('pos-y').value=s.y;$('safe').checked=s.safe;$('width').value=s.width;$('height').value=s.height;syncPreset();syncMode();syncLocks();syncLogo();syncVideo();renderGrid();queuePreview();$('media-position').textContent=`${job.media.findIndex(x=>x.id===id)+1} / ${job.media.length}`;const card=$('grid').children[job.media.findIndex(x=>x.id===id)];if(card){const strip=$('grid');if(card.offsetLeft<strip.scrollLeft||card.offsetLeft+card.offsetWidth>strip.scrollLeft+strip.clientWidth)strip.scrollTo({left:card.offsetLeft-strip.clientWidth/2+card.offsetWidth/2,behavior:'smooth'});}}
function syncPreset(){const s=current()?.settings;screenPreset=s?.screenPreset||(['1280x720','720x1280'].includes(`${$('width').value}x${$('height').value}`)?`${$('width').value}x${$('height').value}`:'custom');screenRatio=s?.aspectRatio||Number($('width').value)/Number($('height').value);screenLocked=s?.aspectLocked??true;$('preset').value=screenPreset;syncFormatButtons();}
function syncMode(){const mode=$('mode').value,blur=current()?.settings.blur??60;$('mode').querySelector('[value=blur]').hidden=editorKind!=='video';$('background-controls').hidden=!['background','blur'].includes(mode);$('blur-controls').hidden=mode!=='blur';$('color-label').textContent=mode==='blur'?'Cor do preenchimento (50%)':'Cor de fundo';if(document.activeElement!==$('blur'))$('blur').value=blur;$('blur-value').textContent=Math.round($('blur').value)+'%';$('mode-help').textContent={contain:'Preserva toda a arte e completa a tela com preto.',cover:'Ocupa toda a tela; as bordas da arte podem ser cortadas.',background:'Preserva a arte e usa a cor predominante ou a cor escolhida.',blur:'Preserva a arte sobre ela mesma ampliada, desfocada e coberta pela cor a 50%. A camada aparece na timeline.'}[mode];}
function change(patch){const m=current();if(!m||busy)return;editSettings([m],()=>{Object.assign(m.settings,patch);if(m.settings.lockX)m.settings.x=0;if(m.settings.lockY)m.settings.y=0;});markDirty();syncMode();syncLocks();syncLogo();syncVideo();queuePreview();}
function fitStage(){const m=current();if(!m)return;const shell=document.querySelector('.canvas-shell');if(!shell.clientWidth)return;const ratio=m.settings.width/m.settings.height;const w=Math.min(shell.clientWidth-100,(shell.clientHeight-44)*ratio);$('stage').style.width=Math.max(50,w)+'px';$('stage').style.height=Math.max(50,w/ratio)+'px';$('canvas-size').textContent=`${m.settings.width} × ${m.settings.height} px`;positionLogo();drawSoon();}
function syncLocks(){syncFormatButtons();const m=current();$('lock-output').checked=screenLocked;document.querySelector('.output-lock svg').innerHTML=ICON_BODIES[screenLocked?'lock':'lock-open'];$('lock-output').disabled=screenPreset!=='custom';for(const id of ['width','height','preset'])$(id).disabled=false;if(!m)return;const s=m.settings;for(const [id,key] of [['lock-size','lockSize'],['lock-x','lockX'],['lock-y','lockY']])$(id).checked=!!s[key];$('zoom').disabled=$('number-zoom').disabled=!!s.lockSize;$('zoom-value').textContent=s.lockSize?'Original · 1:1':Math.round(s.zoom*100)+'%';$('pos-x').disabled=$('number-pos-x').disabled=!!s.lockX;$('pos-y').disabled=$('number-pos-y').disabled=!!s.lockY;$('pos-x').value=s.x;$('pos-y').value=s.y;const cx=s.lockX||Math.abs(s.x)<.0001,cy=s.lockY||Math.abs(s.y)<.0001;$('center-cross').hidden=!(cx||cy);$('center-cross').classList.toggle('locked-x',cx);$('center-cross').classList.toggle('locked-y',cy);$('media-prev').disabled=job.media.findIndex(x=>x.id===active)===0;$('media-next').disabled=job.media.findIndex(x=>x.id===active)===job.media.length-1;syncNumbers();fitStage();}
new ResizeObserver(fitStage).observe(document.querySelector('.canvas-shell'));
function nextMedia(step){if(busy||!job)return;const i=job.media.findIndex(m=>m.id===active)+step;if(job.media[i])activate(job.media[i].id);}
$('media-prev').onclick=()=>nextMedia(-1);$('media-next').onclick=()=>nextMedia(1);

for(const [id,key] of [['lock-size','lockSize'],['lock-x','lockX'],['lock-y','lockY']])$(id).onchange=()=>change({[key]:$(id).checked});
$('fit-image').onclick=()=>{change({zoom:1,scaleX:1,scaleY:1,proportionLocked:true,x:0,y:0,lockSize:false});$('zoom').value=1;};

function queuePreview(){drawSoon();clearTimeout(previewTimer);previewSerial++;const ticket=previewSerial;previewTimer=setTimeout(()=>showPreview(ticket),180);}
async function showPreview(ticket){const m=current();if(!m)return;try{const result=await request('/api/preview',{id:m.id,settings:m.settings,time:m.kind==='video'?videoPlayer.currentTime:undefined});if(ticket!==previewSerial||active!==m.id)return;$('editor-image').src=result.image;fitStage();$('safe-guide').hidden=!m.settings.safe;$('notes').replaceChildren();for(const note of [...m.notes,...result.notes]){const p=document.createElement('p');p.textContent=note;p.insertAdjacentHTML('afterbegin',icon('alert','note-icon'));$('notes').append(p);}thumbCache.set(m.id,result.image);thumbKeys.set(m.id,JSON.stringify(m.settings));const cards=[...$('grid').children];const index=job.media.findIndex(x=>x.id===m.id);if(cards[index])cards[index].querySelector('.thumb').src=result.image;}catch(e){toast(e.message);}}
async function save(){if(!job||!dirty)return;job=await request('/api/save',{id:job.id,revision:job.revision,title:job.title,media:job.media,meta:job.meta});dirty=false;$('save-state').textContent='Edição salva neste PC';updateCounts();}
async function newJob(){await save();editHistory.clear();historyJob=null;undoGesture=null;job=await request('/api/jobs',{kind:editorKind});active=null;selected.clear();dirty=false;$('editing-name').textContent='Selecione uma mídia';$('editor-controls').inert=true;videoPlayer.pause();$('editor-image').removeAttribute('src');$('notes').replaceChildren();$('save-state').textContent='Nova edição';$('unsupported').hidden=true;renderGrid();syncVideo();showView('studio');}
async function upload(files){if(!files.length)return;await guard(async()=>{if(!job)job=await request('/api/jobs',{kind:editorKind});await save();const unsupported=[];const newIds=new Set();let imported=0,pdfPages=0;const target=dimensions();$('import-status').hidden=false;for(let i=0;i<files.length;i++){if(mediaImportSession?.cancelled)break;const f=files[i];const isVideo=/\.(mp4|mov|m4v|mkv|avi|webm|wmv|mpg|mpeg)$/i.test(f.name);if(isVideo!==(editorKind==='video')){unsupported.push(`${f.name}: use a seção ${isVideo?'Vídeos':'Imagens'} para importar este arquivo.`);continue;}$('import-status').textContent=$('import-modal-detail').textContent=`Adicionando ${i+1} de ${files.length}: ${f.name}`;const limiteMb=editorKind==='video'?200:100;if(f.size>limiteMb*1024*1024){unsupported.push(`${f.name}: acima de ${limiteMb} MB.`);continue;}try{const oldIds=new Set(job.media.map(m=>m.id));const data=await fetchImportFile(f);job=data.job;if(data.cancelled)break;if(!data.unsupported&&/\.pdf$/i.test(f.name))pdfPages+=job.media.filter(m=>!oldIds.has(m.id)).length;if(data.unsupported)unsupported.push(`${f.name}: formato não suportado.`);else for(const m of job.media){if(!oldIds.has(m.id)){Object.assign(m.settings,target);newIds.add(m.id);selected.add(m.id);imported++;}}}catch(e){unsupported.push(e.message);}}if(imported){for(const m of job.media)if(newIds.has(m.id))Object.assign(m.settings,target);markDirty();await save();activate(job.media.find(m=>selected.has(m.id)).id);}renderGrid();$('import-status').textContent=(mediaImportSession?.cancelled?'Importação cancelada. ':'')+`${imported} mídia${imported!==1?'s':''} adicionada${imported!==1?'s':''}.`+(pdfPages?` ${pdfPages} página${pdfPages!==1?'s':''} de PDF convertida${pdfPages!==1?'s':''} em imagens separadas.`:'');$('unsupported').hidden=!unsupported.length;$('unsupported').textContent=unsupported.join('\n');});$('files').value='';}
async function showView(view){if(view!=='studio'&&dirty){try{await save();}catch(e){toast(e.message);return;}}document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==view);document.querySelectorAll('.nav').forEach(el=>el.classList.toggle('active',el.dataset.view===view&&(view!=='studio'||(el.dataset.kind||'image')===editorKind)));$('category-badge').textContent={home:'Início',studio:editorKind==='video'?'Vídeos':'Imagens',vector:'Vetorização M6S',eap:'Logo EAP',molduras:'Molduras de TV',estampas:'Estampas de camisa',cartelas:'Cartelas de VT',ofertas:'Ofertas de supermercados',recent:'Edições recentes',history:'Histórico',admin:'Usuários',relatorios:'Relatórios',conta:'Minha conta'}[view];$('category-badge').classList.toggle('utility',!['studio','vector','eap','ofertas','molduras','estampas','cartelas'].includes(view));$('category-badge').classList.toggle('molduras',view==='molduras'||view==='estampas');$('category-badge').classList.toggle('ms6',view==='vector');$('category-badge').classList.toggle('eap',view==='eap');document.body.classList.toggle('secao-ofertas',view==='ofertas');document.body.classList.toggle('secao-home',view==='home');document.body.classList.toggle('secao-cartelas',view==='cartelas');$('new-job').hidden=['home','vector','eap','molduras','estampas','cartelas','admin','relatorios','conta'].includes(view)||(info.auth&&!info.modules.some(m=>['images','video'].includes(m.id)));$('page-title').textContent=$('category-badge').textContent||'Assistente de Edições';$('page-subtitle').textContent={home:'',studio:'Ajuste cada detalhe. Sua marca, pronta para a tela.',vector:'Logo do cliente pronta para gravar no microfone M6S.',eap:'Logo limpa em 1024 × 1024, nos fundos branco, preto e transparente.',molduras:'Moldura personalizada na identidade do cliente, com folha de impressão e faca de corte.',estampas:'A estampa do cliente pronta para o DTF em cada tamanho de camisa, dentro da área segura.',cartelas:'Do pedido do cliente às cartelas do VT aprovadas e aos PSDs em camadas.',ofertas:'Escolha um template. Preencha os produtos. O vídeo sai pronto para a tela.',recent:'Trabalhos salvos neste PC, disponíveis para toda a equipe.',history:'Confira o que foi feito e onde cada arquivo foi salvo.',admin:'Cargos, convites e quem acessa cada ferramenta.',relatorios:'Tempo da equipe registrado no Clockify. Exporte o mês em PDF ou Excel.',conta:'Seus dados, sua senha e os aparelhos conectados.'}[view];try{if(view==='home')await loadHome();if(view==='recent')await loadRecent();if(view==='history')await loadHistory();if(view==='admin')await loadAdmin();if(view==='relatorios')await loadRelatorios();if(view==='conta')await loadConta();if(view==='cartelas')abrirCartelas();}catch(e){toast(e.message);}}
async function loadRecent(){const jobs=await request('/api/jobs');$('recent-list').replaceChildren();if(!jobs.length)$('recent-list').textContent='Seus trabalhos aparecerão aqui após a primeira importação.';for(const item of jobs){const b=document.createElement('button');b.className='recent-card';b.dataset.jobId=item.id;const h=document.createElement('strong');h.textContent=item.title;const sub=document.createElement('small');sub.textContent=`${item.count} mídias · ${new Date(item.updated).toLocaleString('pt-BR')}`;b.append(h,sub);b.onclick=()=>guard(async()=>{await save();job=await request('/api/job?id='+item.id);editorKind=job.meta?.editorKind||(job.media[0]?.kind==='video'?'video':'image');syncEditorKind();editHistory.clear();historyJob=job.id;undoGesture=null;dirty=false;selected=new Set(job.media.map(m=>m.id));active=null;renderGrid();if(job.media.length)activate(job.media[0].id);else{$('editor-controls').inert=true;$('editing-name').textContent='Selecione uma mídia';}$('save-state').textContent='Edição recuperada';await showView('studio');});$('recent-list').append(b);}}
async function loadHistory(){historySelected.clear();$('delete-history').disabled=true;const events=await request('/api/history');$('history-list').replaceChildren();if(!events.length)$('history-list').textContent='Nenhum processamento registrado ainda.';for(const e of events){const row=document.createElement('article');row.className='event';const pick=document.createElement('input');pick.type='checkbox';pick.setAttribute('aria-label','Selecionar registro '+e.id);pick.onchange=()=>{pick.checked?historySelected.add(e.id):historySelected.delete(e.id);$('delete-history').disabled=!historySelected.size;};row.append(pick);const time=document.createElement('time');time.textContent=new Date(e.time).toLocaleString('pt-BR');const title=document.createElement('strong');title.textContent=e.action;const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent=e.detail.arquivo||e.title||'Trabalho';const text=document.createElement('pre');text.textContent=JSON.stringify(e.detail,null,2);details.append(summary,text);row.append(time,title,details);$('history-list').append(row);}}
function dateName(){return new Date().toLocaleDateString('pt-BR').replaceAll('/','.');}
async function chooseFolder(){
 if(info.nativePicker){toast('Escolha a pasta na janela do sistema.');const result=await request('/api/pick-folder',{});$('toast').hidden=true;return result.path;}
 return new Promise(resolve=>{
  const d=$('remote-folder-dialog'),canPick=typeof window.showDirectoryPicker==='function';
  $('use-browser-folder').textContent=canPick?'Escolher pasta neste computador':'Baixar em Downloads';
  $('use-download-folder').hidden=!canPick;
  const chooseBrowser=async downloadOnly=>{try{const label=await browserFolder(downloadOnly);if(!label)return;d.close();resolve(label);}catch(e){toast(e.message);}};
  $('use-browser-folder').onclick=()=>chooseBrowser(false);$('use-download-folder').onclick=()=>chooseBrowser(true);
  const cancel=()=>{d.close();resolve(null);};d.oncancel=e=>{e.preventDefault();cancel();};d.querySelector('.close').onclick=cancel;
  d.showModal();
 });
}
async function openExport(){const folder=await chooseFolder();if(!folder)return;await save();exportFolder=folder;exportIds=job.media.filter(m=>selected.has(m.id)).map(m=>m.id);previewIndex=0;const meta=job.meta||{};$('export-name').value=meta.template||('VT - '+(job.title==='Nova edição'?'Cliente - Campanha '+dateName():job.title)).slice(0,85);$('format').value=editorKind==='video'?'mp4':meta.format||'jpg';$('folder-label').textContent=folder;$('overwrite').checked=false;$('overwrite-label').hidden=true;$('export-result').hidden=true;resetCompletion();$('export-dialog').showModal();await Promise.all([finalPreview(),refreshPlan()]);}
async function finalPreview(){const serial=++finalSerial;const m=job.media.find(m=>m.id===exportIds[previewIndex]);if(!m)return;$('preview-index').textContent=`${previewIndex+1} / ${exportIds.length}`;const data=await request('/api/preview',{id:m.id,settings:m.settings});if(serial!==finalSerial)return;$('final-image').src=data.image;$('final-notes').textContent=`${m.settings.width} × ${m.settings.height} px. ${data.notes.join(' ')}`;}
function exportValues(){return {job:job.id,ids:exportIds,template:$('export-name').value,folder:exportFolder,format:$('format').value};}
function invalidatePlan(){plan=null;$('confirm-export').disabled=true;$('overwrite-label').hidden=true;$('overwrite').checked=false;}
function displayPlan(){const list=$('name-list');list.replaceChildren();for(const f of plan.files){const row=document.createElement('div');row.className='name-row';row.textContent=f.name;if(f.existing){const note=document.createElement('small');note.textContent='Exportação existente — será substituída somente com sua confirmação.';row.append(note);}list.append(row);}$('overwrite-label').hidden=!plan.files.some(f=>f.existing);$('plan-status').textContent=`${plan.files.length} arquivo(s) · nomes atualizados`;$('plan-status').className='';updateCounts();}
async function refreshPlan(){const serial=++planSerial;invalidatePlan();$('plan-status').textContent='Atualizando nomes…';$('plan-status').className='';try{const result=await request('/api/plan',exportValues());if(serial!==planSerial)return;plan=result;displayPlan();}catch(e){if(serial!==planSerial)return;$('name-list').replaceChildren();$('plan-status').textContent=e.message;$('plan-status').className='error';}}
function schedulePlan(){clearTimeout(planTimer);planSerial++;invalidatePlan();$('plan-status').textContent='Atualizando nomes…';planTimer=setTimeout(refreshPlan,300);}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{if(!busy)switchEditor(b.dataset.kind||editorKind,b.dataset.view).catch(e=>toast(e.message));});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{if(!busy)$(b.dataset.close).close();});
document.querySelectorAll('dialog:not(#remote-folder-dialog)').forEach(d=>d.addEventListener('cancel',e=>{if(busy)e.preventDefault();}));
$('new-job').onclick=()=>guard(newJob);$('add-files').onclick=()=>$('files').click();$('files').onchange=()=>upload([...$('files').files]);
for(const id of ['add-pdf-images','add-pdf-images-more'])$(id).onclick=e=>{e.stopPropagation();if(!busy&&editorKind==='image')$('pdf-images-files').click();};
$('pdf-images-files').onchange=async()=>{try{await upload([...$('pdf-images-files').files]);}finally{$('pdf-images-files').value='';}};
for(const zone of [$('empty'),$('filmstrip')]){
 let depth=0;
 zone.addEventListener('dragenter',e=>{if(!e.dataTransfer.types.includes('Files'))return;e.preventDefault();depth++;zone.classList.add('over');});
 zone.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
 zone.addEventListener('dragleave',()=>{if(--depth<=0){depth=0;zone.classList.remove('over');}});
 zone.addEventListener('drop',e=>{e.preventDefault();depth=0;zone.classList.remove('over');upload([...e.dataTransfer.files]);});
}
$('empty').onclick=e=>{if(e.target!==$('add-files'))$('files').click();};
$('empty').onkeydown=e=>{if(e.target===$('empty')&&['Enter',' '].includes(e.key)){e.preventDefault();$('files').click();}};
window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();});
window.addEventListener('drop',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();});
$('save').onclick=()=>guard(save);$('select-all').onclick=()=>{selected=new Set(job?.media.map(m=>m.id)||[]);renderGrid();};$('clear-selection').onclick=()=>{selected.clear();renderGrid();};
$('preset').onchange=()=>{screenPreset=$('preset').value;screenLocked=true;if(screenPreset==='original'){const m=current();if(!m){toast('Adicione uma imagem primeiro.');syncPreset();return;}$('width').value=m.width;$('height').value=m.height;}else if(screenPreset!=='custom'){const [w,h]=screenPreset.split('x');$('width').value=w;$('height').value=h;}screenRatio=Number($('width').value)/Number($('height').value);commitDimensions();syncLocks();};
function commitDimensions(){const d=dimensions();if(d.width<64||d.height<64||d.width>7680||d.height>7680||d.width*d.height>20000000){toast('Use dimensões de 64 a 7680 pixels, até 20 milhões de pixels.');if(current()){$('width').value=current().settings.width;$('height').value=current().settings.height;}return;}change({...d,lockOutput:false});renderGrid();}
for(const id of ['width','height'])$(id).oninput=$(id).onchange=()=>{if(!$(id).validity.valid||!$(id).value)return;if(screenLocked){if(id==='width')$('height').value=Math.round(Number($('width').value)/screenRatio);else $('width').value=Math.round(Number($('height').value)*screenRatio);}commitDimensions();};
$('lock-output').onchange=()=>{screenLocked=$('lock-output').checked;if(screenLocked)screenRatio=Number($('width').value)/Number($('height').value);change(dimensions());syncLocks();};
$('mode').onchange=()=>{const mode=$('mode').value,m=current();if(mode==='blur'&&m){$('color').value=m.color;change({mode,color:m.color,blur:m.settings.blur??60});}else change({mode});};$('blur').oninput=()=>{$('blur-value').textContent=$('blur').value+'%';change({blur:Number($('blur').value)});};$('color').oninput=()=>change({color:$('color').value});$('dominant').onclick=()=>{if(current()){$('color').value=current().color;change({color:current().color});}};
$('zoom').oninput=()=>{$('zoom-value').textContent=Math.round($('zoom').value*100)+'%';change({zoom:Number($('zoom').value)});};$('pos-x').oninput=()=>change({x:Number($('pos-x').value)});$('pos-y').oninput=()=>change({y:Number($('pos-y').value)});$('safe').onchange=()=>{change({safe:$('safe').checked});$('safe-guide').hidden=!$('safe').checked;};
document.querySelectorAll('[data-transform]').forEach(b=>b.onclick=()=>{const m=current();if(!m)return;const s=m.settings;const t=b.dataset.transform;change(t==='horizontal'?{flipH:!s.flipH}:t==='vertical'?{flipV:!s.flipV}:{rotation:(s.rotation+(t==='left'?270:90))%360});});
$('reset').onclick=()=>{const m=current();if(!m)return;editSettings([m],()=>{m.settings={...defaults,...(m.kind==='video'?Object.fromEntries(['trimStart','trimEnd','segments','previewVisible','speed','mute','targetMB'].filter(k=>k in m.settings).map(k=>[k,structuredClone(m.settings[k])])):{}),...dimensions(),color:m.color,logoId:m.settings.logoId,logoScale:m.settings.logoScale??.12,logoX:m.settings.logoX??.97,logoY:m.settings.logoY??.03};});markDirty();activate(m.id);};
function apply(all){const m=current();if(!m)return;const items=job.media.filter(item=>all||selected.has(item.id)),count=items.length;editSettings(items,()=>{for(const item of items){const original=item.settings;item.settings=structuredClone(m.settings);if(item.kind==='video'){for(const key of ['trimStart','trimEnd','segments','previewVisible']){if(key in original)item.settings[key]=structuredClone(original[key]);else delete item.settings[key];}}thumbCache.delete(item.id);thumbKeys.delete(item.id);}});markDirty();syncVideo();renderGrid();queuePreview();toast(`Ajustes aplicados a ${count} mídia${count!==1?'s':''}.`);}
$('apply-selected').onclick=()=>apply(false);$('apply-all').onclick=()=>apply(true);
let drag=null;$('stage').onpointerdown=e=>{if(!current()||busy)return;const r=$('stage').getBoundingClientRect();drag={px:e.clientX,py:e.clientY,x:current().settings.x,y:current().settings.y,w:r.width,h:r.height};$('stage').setPointerCapture(e.pointerId);};$('stage').onpointermove=e=>{if(!drag)return;const x=Math.max(-1,Math.min(1,drag.x+(e.clientX-drag.px)/drag.w)),y=Math.max(-1,Math.min(1,drag.y+(e.clientY-drag.py)/drag.h));change({x:current().settings.lockX?0:snap(x,0,8/drag.w),y:current().settings.lockY?0:snap(y,0,8/drag.h)});};$('stage').onpointerup=()=>{drag=null;};$('stage').onpointercancel=()=>{drag=null;};
$('open-export').onclick=()=>guard(openExport);
$('export-name').oninput=schedulePlan;$('format').onchange=schedulePlan;
$('change-folder').onclick=()=>guard(async()=>{const folder=await chooseFolder();if(folder){exportFolder=folder;$('folder-label').textContent=folder;await refreshPlan();}});
$('confirm-export').onclick=()=>guard(async()=>{
 if(!plan)throw new Error('Aguarde a atualização dos nomes.');
 const confirmedPlan=plan, overwrite=$('overwrite').checked;
 if(plan.files.some(f=>f.existing)&&!overwrite)throw new Error('Confirme a substituição das exportações existentes ou edite o nome.');
 const value=exportValues();job.meta={...job.meta,template:value.template,folder:value.folder,format:value.format,originalNames:!!value.originalNames};markDirty();await save();
 const fresh=await request('/api/plan',value);plan=fresh;
 if(JSON.stringify(fresh.files.map(f=>[f.path,f.existing]))!==JSON.stringify(confirmedPlan.files.map(f=>[f.path,f.existing]))){displayPlan();$('overwrite').checked=false;throw new Error('O destino mudou. Confira os nomes atualizados antes de exportar.');}
 $('export-result').hidden=false;$('export-result').textContent='Processando e salvando os arquivos…';
 const result=await request('/api/export',{token:plan.token,overwrite});plan=null;
 if(result.cancelled){$('export-result').textContent='Exportação cancelada.'+(result.results.length?'\n'+result.results.filter(r=>r.ok).map(r=>'✓ '+r.name).join('\n'):'');await refreshPlan();toast('Exportação cancelada.');return;}
 $('export-result').textContent=result.results.map(r=>r.ok?'✓ '+r.name:'Falha em '+r.name+': '+r.error).join('\n');
 if(result.results.length&&result.results.every(r=>r.ok))showCompletion();
 toast(`${result.results.filter(r=>r.ok).length} de ${result.results.length} arquivos exportados.`);
});
$('preview-prev').onclick=()=>{previewIndex=(previewIndex-1+exportIds.length)%exportIds.length;finalPreview().catch(e=>toast(e.message));};$('preview-next').onclick=()=>{previewIndex=(previewIndex+1)%exportIds.length;finalPreview().catch(e=>toast(e.message));};
$('refresh-history').onclick=()=>loadHistory().catch(e=>toast(e.message));window.onbeforeunload=e=>{if(dirty||busy||(info.portable&&job?.media?.length)){e.preventDefault();e.returnValue='';}};
// a resposta pode chegar antes dos últimos scripts da página (conta.js, home.js): espera o DOM terminar de carregar
const pageReady=new Promise(r=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',r,{once:true}):r());
Promise.all([request('/api/info'),pageReady]).then(([value])=>{info=value;$('system-version').textContent='v'+value.version;if(value.retencaoDias){$('recent-retencao').textContent=`Edições sem alteração há ${value.retencaoDias} dias são apagadas automaticamente, com as mídias. Exporte o que precisar guardar.`;$('of-retencao').textContent=`Vídeos gerados há mais de ${value.retencaoDias} dias são apagados automaticamente. Baixe ou exporte os que precisar guardar.`;$('recent-retencao').hidden=$('of-retencao').hidden=false;}if(value.auth)applyAccess(value);applyBrand(value.brand);return showView('home');}).catch(e=>toast(e.message));
// Login no servidor: some da barra o que o cargo não libera e aparece quem está logado
function applyAccess(value){
  const tools=new Set(value.modules.map(m=>m.id)),editor=tools.has('images')||tools.has('video');
  const need=b=>({image:'images',video:'video'}[b.dataset.kind]||{ofertas:'offers',vector:'ms6',eap:'eap',molduras:'molduras',estampas:'estampas',cartelas:'cartelas'}[b.dataset.view]);
  document.querySelectorAll('.sidebar .nav').forEach(b=>{const id=need(b);b.hidden=id?!tools.has(id):(b.dataset.view==='recent'&&!editor)||(['admin','relatorios'].includes(b.dataset.view)&&!value.user.superadmin);});
  $('new-job').hidden=!editor;
  // rótulo de grupo some quando o cargo não deixa nenhum item dele
  document.querySelectorAll('.sidebar nav .nav-group').forEach(g=>{let e=g.nextElementSibling,any=false;while(e&&!e.matches('.nav-group')){any||=!e.hidden;e=e.nextElementSibling;}g.hidden=!any;});
  setupUserMenu(value.user);
}
window.addEventListener('DOMContentLoaded',()=>{updateCounts();syncLocks();});

function logoGeometry(){const m=current();if(!m?.settings.logoId)return null;const a=job.logos?.find(a=>a.id===m.settings.logoId);if(!a)return null;const s=m.settings,k=Math.min(s.width*(s.logoScale??.12)/a.width,s.height*.8/a.height);return {w:a.width*k/s.width,h:a.height*k/s.height};}
function positionLogo(){const g=logoGeometry(),handle=$('logo-handle');handle.hidden=!g;if(!g)return;const s=current().settings;handle.style.width=(g.w*100)+'%';handle.style.height=(g.h*100)+'%';handle.style.left=((1-g.w)*(s.logoX??.97)*100)+'%';handle.style.top=((1-g.h)*(s.logoY??.03)*100)+'%';}
function syncLogo(){const s=current()?.settings||{};$('logo-controls').hidden=!s.logoId;$('add-logo').textContent=s.logoId?'Trocar logo…':'Adicionar logo…';$('logo-size').value=s.logoScale??.12;$('logo-x').value=s.logoX??.97;$('logo-y').value=s.logoY??.03;$('logo-size-value').textContent=Math.round((s.logoScale??.12)*100)+'%';positionLogo();}
$('add-logo').onclick=()=>$('logo-file').click();
$('logo-file').onchange=()=>{const file=$('logo-file').files[0];if(!file)return;guard(async()=>{if(file.size>100*1024*1024)throw new Error('Limite de 100 MB por arquivo.');await save();const response=await fetch(`/api/logo?job=${job.id}&revision=${job.revision}&name=${encodeURIComponent(file.name)}`,{method:'POST',headers:{'X-Indoor':'1','Content-Type':'application/octet-stream'},body:file});const result=await response.json();if(!response.ok)throw new Error(result.error);job=result.job;editSettings([current()],()=>Object.assign(current().settings,{logoId:result.logoId,logoScale:.12,logoX:.97,logoY:.03}));markDirty();await save();activate(active);toast('Logo adicionada. Arraste na prévia ou ajuste pelos controles.');}).finally(()=>{$('logo-file').value='';});};
for(const [id,key] of [['logo-size','logoScale'],['logo-x','logoX'],['logo-y','logoY']])$(id).oninput=()=>change({[key]:Number($(id).value)});
$('remove-logo').onclick=()=>change({logoId:null});$('logo-corner').onclick=()=>change({logoScale:.12,logoX:.97,logoY:.03});
let logoDrag=null;
$('logo-handle').onpointerdown=e=>{e.stopPropagation();if(busy)return;const g=logoGeometry(),r=$('stage').getBoundingClientRect(),s=current().settings;logoDrag={px:e.clientX,py:e.clientY,x:s.logoX??.97,y:s.logoY??.03,w:r.width*(1-g.w),h:r.height*(1-g.h)};$('logo-handle').setPointerCapture(e.pointerId);};
$('logo-handle').onpointermove=e=>{e.stopPropagation();if(!logoDrag)return;change({logoX:Math.max(0,Math.min(1,logoDrag.x+(e.clientX-logoDrag.px)/logoDrag.w)),logoY:Math.max(0,Math.min(1,logoDrag.y+(e.clientY-logoDrag.py)/logoDrag.h))});};
$('logo-handle').onpointerup=$('logo-handle').onpointercancel=e=>{e.stopPropagation();logoDrag=null;};
// a barra fica sempre recolhida e abre ao passar o mouse (o botão de fixar aberta saiu)
fitStage(); document.querySelector('.sidebar').addEventListener('click',e=>{if(e.detail)document.activeElement?.blur();}); // clique do mouse não deixa a barra presa aberta pelo :focus-within; teclado mantém
function animateImage(direction){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const el=$('stage');el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.45,transform:`translateX(${direction*22}px)`},{opacity:1,transform:'translateX(0)'}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'});}

function snap(value,center=0,tolerance=.025){return Math.abs(value-center)<tolerance?center:value;}
const valueBindings=[['zoom','zoom',10,500],['pos-x','x',-100,100],['pos-y','y',-100,100],['logo-size','logoScale',2,80],['logo-x','logoX',0,100],['logo-y','logoY',0,100]];
function syncNumbers(){const s=current()?.settings;if(!s)return;for(const [id,key] of [['zoom','zoom'],['pos-x','x'],['pos-y','y'],['logo-size','logoScale'],['logo-x','logoX'],['logo-y','logoY']]){const n=$('number-'+id);if(document.activeElement!==n)n.value=Math.round((s[key]??defaults[key])*100);$(id).value=s[key]??defaults[key];}}
for(const [id,key,min,max] of valueBindings){const range=$(id),number=$('number-'+id);let pointer=false;range.addEventListener('pointerdown',()=>pointer=true);range.addEventListener('pointerup',()=>pointer=false);range.addEventListener('pointercancel',()=>pointer=false);range.oninput=()=>{let v=Number(range.value);if(pointer&&['x','y','logoX','logoY'].includes(key))v=snap(v,key.startsWith('logo')?.5:0);change({[key]:v});};number.oninput=()=>{if(number.value===''||!number.validity.valid)return;change({[key]:Number(number.value)/100});};number.onchange=()=>{if(number.value===''||!number.validity.valid){number.value=Math.round((current()?.settings[key]??defaults[key])*100);toast(`Use um valor entre ${min}% e ${max}%.`);}};}
function asset(url){let im=liveAssets.get(url);if(!im){im=new Image();im.onload=drawSoon;im.onerror=()=>toast('Não foi possível carregar a imagem da prévia.');im.src=url;liveAssets.set(url,im);}return im.complete&&im.naturalWidth?im:null;}
function drawSoon(){if(!liveFrame)liveFrame=requestAnimationFrame(()=>{liveFrame=0;drawLive();});}
function drawLive(){const m=current();if(!m)return;const s=m.settings,c=$('live-preview'),scale=Math.min(1,1280/s.width,1280/s.height);const w=Math.round(s.width*scale),h=Math.round(s.height*scale);if(c.width!==w||c.height!==h){c.width=w;c.height=h;}const ctx=c.getContext('2d');ctx.setTransform(scale,0,0,scale,0,0);ctx.fillStyle=s.mode==='background'?s.color:'#000';ctx.fillRect(0,0,s.width,s.height);const im=m.kind==='video'?videoFrame(m):asset('/media/'+m.id);if(im){const {rw,rh,x,y,drawW:dw,drawH:dh}=mediaGeometry(m);ctx.save();ctx.translate(x+rw/2,y+rh/2);ctx.rotate(s.rotation*Math.PI/180);ctx.scale(s.flipH?-1:1,s.flipV?-1:1);ctx.drawImage(im,-dw/2,-dh/2,dw,dh);ctx.restore();}if(s.logoId){const logo=asset('/logo/'+s.logoId);if(logo){const k=Math.min(s.width*(s.logoScale??.12)/logo.naturalWidth,s.height*.8/logo.naturalHeight),lw=Math.max(1,Math.round(logo.naturalWidth*k)),lh=Math.max(1,Math.round(logo.naturalHeight*k));ctx.drawImage(logo,Math.round((s.width-lw)*(s.logoX??.97)),Math.round((s.height-lh)*(s.logoY??.03)),lw,lh);}}$('safe-guide').hidden=!s.safe;}
function selectMedia(id,e){if(suppressCardClick||busy)return;const ids=job.media.map(m=>m.id);if(e.shiftKey&&selectionAnchor&&ids.includes(selectionAnchor)){const a=ids.indexOf(selectionAnchor),b=ids.indexOf(id);if(!e.ctrlKey&&!e.metaKey)selected.clear();ids.slice(Math.min(a,b),Math.max(a,b)+1).forEach(id=>selected.add(id));}else if(e.ctrlKey||e.metaKey){selected.has(id)?selected.delete(id):selected.add(id);selectionAnchor=id;}else{selected=new Set([id]);selectionAnchor=id;}activate(id);}
function paintSelection(){for(const card of $('grid').querySelectorAll('.card')){const yes=selected.has(card.dataset.id);card.classList.toggle('selected',yes);card.querySelector('input').checked=yes;}updateCounts();}
$('grid').addEventListener('pointerdown',e=>{if(busy||e.button!==0||e.target.closest('button,input,label'))return;const grid=$('grid'),r=grid.getBoundingClientRect();const card=e.target.closest('.card');if(card){reorderDrag={id:card.dataset.id,ids:selected.has(card.dataset.id)?new Set(selected):new Set([card.dataset.id]),startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,started:false,index:0};return;}rubber={x:e.clientX-r.left+grid.scrollLeft,y:e.clientY-r.top,px:e.clientX,py:e.clientY,base:e.ctrlKey||e.metaKey?new Set(selected):new Set(),started:false};});
window.addEventListener('pointermove',e=>{if(!rubber)return;const grid=$('grid'),r=grid.getBoundingClientRect();if(!rubber.started&&Math.hypot(e.clientX-rubber.px,e.clientY-rubber.py)<5)return;if(!rubber.started){rubber.started=true;const box=document.createElement('div');box.id='selection-box';grid.append(box);suppressCardClick=true;}if(e.clientX>r.right-25)grid.scrollLeft+=12;else if(e.clientX<r.left+25)grid.scrollLeft-=12;const x=e.clientX-r.left+grid.scrollLeft,y=e.clientY-r.top,l=Math.min(x,rubber.x),t=Math.min(y,rubber.y),right=Math.max(x,rubber.x),bottom=Math.max(y,rubber.y);Object.assign($('selection-box').style,{left:l+'px',top:t+'px',width:(right-l)+'px',height:(bottom-t)+'px'});selected=new Set(rubber.base);for(const card of grid.querySelectorAll('.card')){if(card.offsetLeft<right&&card.offsetLeft+card.offsetWidth>l&&card.offsetTop<bottom&&card.offsetTop+card.offsetHeight>t)selected.add(card.dataset.id);}paintSelection();});
function endRubber(){if(!rubber)return;$('selection-box')?.remove();rubber=null;setTimeout(()=>suppressCardClick=false,0);}
window.addEventListener('pointerup',endRubber);window.addEventListener('pointercancel',endRubber);
$('grid').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'){e.preventDefault();selected=new Set(job?.media.map(m=>m.id)||[]);paintSelection();}if(e.key==='Escape'){selected.clear();paintSelection();}});
let deleteAll=false;
function askHistory(all){deleteAll=all;$('history-confirm').showModal();}
$('delete-history').onclick=()=>askHistory(false);$('delete-all-history').onclick=()=>askHistory(true);
$('confirm-history').onclick=()=>guard(async()=>{const result=await request('/api/history-delete',{all:deleteAll,ids:[...historySelected]});historyUndo=result.ids;$('history-confirm').close();$('undo-history').hidden=!historyUndo.length;await loadHistory();toast(`${result.count} registros removidos do histórico.`);});
$('undo-history').onclick=()=>guard(async()=>{await request('/api/history-restore',{ids:historyUndo});historyUndo=[];$('undo-history').hidden=true;await loadHistory();});

function syncFormatButtons(){for(const b of document.querySelectorAll('[data-preset]')){b.setAttribute('aria-pressed',String(b.dataset.preset===screenPreset));b.disabled=busy||(b.dataset.preset==='original'&&!current());b.title=b.dataset.preset==='original'&&!current()?'Adicione uma imagem para usar suas dimensões originais':'';}}
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{if(busy)return;$('preset').value=b.dataset.preset;$('preset').onchange();syncFormatButtons();});
syncFormatButtons();

function syncStripArrows(){const grid=$('grid');$('strip-prev').disabled=grid.scrollLeft<=1;$('strip-next').disabled=grid.scrollLeft+grid.clientWidth>=grid.scrollWidth-2;}
$('strip-prev').onclick=()=>$('grid').scrollBy({left:-Math.max(150,$('grid').clientWidth*.75),behavior:'smooth'});
$('strip-next').onclick=()=>$('grid').scrollBy({left:Math.max(150,$('grid').clientWidth*.75),behavior:'smooth'});
$('grid').addEventListener('scroll',syncStripArrows);new ResizeObserver(syncStripArrows).observe($('grid'));
function drawReorder(){const d=reorderDrag;if(!d?.started)return;const grid=$('grid'),r=grid.getBoundingClientRect();if(d.y>=r.top-20&&d.y<=r.bottom+20){const speed=d.x>r.right-40?14:d.x<r.left+40?-14:0;if(speed)grid.scrollLeft+=speed;}const rest=[...grid.querySelectorAll('.card')].filter(c=>!d.ids.has(c.dataset.id));d.index=rest.findIndex(c=>d.x<c.getBoundingClientRect().left+c.offsetWidth/2);if(d.index<0)d.index=rest.length;const next=rest[d.index],prev=rest[d.index-1];const left=next?next.offsetLeft-6:prev?prev.offsetLeft+prev.offsetWidth+6:5;$('reorder-marker').style.left=left+'px';const ghost=$('reorder-ghost');ghost.style.left=(d.x+12)+'px';ghost.style.top=(d.y+12)+'px';reorderFrame=requestAnimationFrame(drawReorder);}
window.addEventListener('pointermove',e=>{const d=reorderDrag;if(!d)return;d.x=e.clientX;d.y=e.clientY;if(!d.started&&Math.hypot(d.x-d.startX,d.y-d.startY)>6){d.started=true;suppressCardClick=true;selected=new Set(d.ids);paintSelection();document.body.classList.add('reordering');for(const c of $('grid').querySelectorAll('.card'))c.classList.toggle('being-moved',d.ids.has(c.dataset.id));const marker=document.createElement('div');marker.id='reorder-marker';$('grid').append(marker);const ghost=document.createElement('div');ghost.id='reorder-ghost';ghost.textContent=d.ids.size===1?'Mover imagem':`Mover ${d.ids.size} imagens`;document.body.append(ghost);drawReorder();}});
function finishReorder(cancel=false){const d=reorderDrag;if(!d)return;cancelAnimationFrame(reorderFrame);reorderDrag=null;document.body.classList.remove('reordering');$('reorder-marker')?.remove();$('reorder-ghost')?.remove();if(d.started){const r=$('grid').getBoundingClientRect();if(!cancel&&d.x>=r.left-20&&d.x<=r.right+20&&d.y>=r.top-20&&d.y<=r.bottom+20){const previous=job.media.map(m=>m.id).join(',');const moving=job.media.filter(m=>d.ids.has(m.id)),rest=job.media.filter(m=>!d.ids.has(m.id));rest.splice(d.index,0,...moving);job.media=rest;if(previous!==rest.map(m=>m.id).join(',')){markDirty();toast('Ordem atualizada. A exportação seguirá a sequência das miniaturas.');}}renderGrid();syncLocks();$('media-position').textContent=`${job.media.findIndex(m=>m.id===active)+1} / ${job.media.length}`;setTimeout(()=>suppressCardClick=false,0);}}
window.addEventListener('pointerup',()=>finishReorder());window.addEventListener('pointercancel',()=>finishReorder(true));
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&reorderDrag)finishReorder(true);});

// A drag or a focused numerical field is one undo step, not one per pixel/keystroke.
function isAdjustment(el){return el instanceof Element&&!!el.closest('#editor-controls,.presetbar');}
document.addEventListener('pointerdown',e=>{if(isAdjustment(e.target)&&e.target.closest('#stage,input[type=range],input[type=color]'))undoGesture=++undoGestureSerial;},true);
window.addEventListener('pointerup',()=>undoGesture=null);
window.addEventListener('pointercancel',()=>undoGesture=null);
document.addEventListener('focusin',e=>{if(isAdjustment(e.target)&&e.target.matches('input[type=number],input[type=color]'))undoGesture=++undoGestureSerial;});
document.addEventListener('focusout',e=>{if(isAdjustment(e.target))undoGesture=null;});
window.addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||e.altKey||busy||document.querySelector('dialog[open]')||$('studio').hidden)return;
 const key=e.key.toLowerCase();if(key!=='z'&&key!=='y')return;
 const target=e.target,typing=target instanceof Element&&!!target.closest('input,textarea,[contenteditable=true]');
 if(typing&&!isAdjustment(target))return;
 e.preventDefault();undoEdit(key==='y'||e.shiftKey);
});

// Keep the workspace beside the transient menu, including keyboard navigation.
const toolSidebar=document.querySelector('.sidebar');
function syncSidebarPreview(){document.body.classList.toggle('sidebar-preview-open',toolSidebar.matches(':hover')||toolSidebar.contains(document.activeElement));}
for(const event of ['mouseenter','mouseleave','focusin'])toolSidebar.addEventListener(event,syncSidebarPreview);
toolSidebar.addEventListener('focusout',()=>requestAnimationFrame(syncSidebarPreview));
