(() => {
 const data = window.JOKE_PROJECTS.projects;
 const $ = selector => document.querySelector(selector);
 const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let topicIndex = 0, activeId = data[0].nodes[0].id;
 const current = () => data[topicIndex];
 const byId = id => current().nodes.find(node => node.id === id);
 const typeLabels = {joke:'농담 원고',feedback:'자기 피드백',decision:'비교와 선택'};
 const relations = {critique:'피드백',rewrite:'다시 쓴 원고',compare:'비교 판단'};
 function nodeLink(id,label) {return `<button class="node-link" data-node="${id}">${esc(label || byId(id).label)} <small>${esc(id)}</small></button>`;}
 function layout(item) {
  const ranks = new Map(), pending = new Set(item.nodes.map(n => n.id));
  while(pending.size) {
   let progress = false;
   for(const id of pending) {
    const parents = item.edges.filter(e => e.to === id).map(e => e.from);
    if(parents.every(p => ranks.has(p))) {ranks.set(id,parents.length ? Math.max(...parents.map(p => ranks.get(p)))+1 : 0);pending.delete(id);progress=true;}
   }
   if(!progress) throw new Error('Graph contains a cycle or missing node');
  }
  const positions = new Map(), maxRank = Math.max(...ranks.values());
  for(let rank=0;rank<=maxRank;rank++) {
   const group=item.nodes.filter(n=>ranks.get(n.id)===rank);
   group.sort((a,b)=> Number(item.edges.some(e=>e.from===a.id&&e.relation!=='compare'))-Number(item.edges.some(e=>e.from===b.id&&e.relation!=='compare')));
   group.forEach((node,index)=>positions.set(node.id,{x:65+rank*125,y:group.length===1?(node.type==='decision'?47:156):47+index*109}));
  }
  return {positions,width:130+maxRank*125};
 }
 function renderTabs() {
  $('#topicTabs').innerHTML=data.map((item,index)=>`<button class="topic-tab ${index===topicIndex?'active':''}" data-topic="${index}" aria-pressed="${index===topicIndex}">${esc(item.topic)}</button>`).join('');
  $('#topicTabs').querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{topicIndex=Number(button.dataset.topic);activeId=current().nodes[0].id;render();revealNode();}));
 }
 const captions = {
  temple:['옆자리 칭찬','뻔한 반응','저린 다리','과한 설명','혼자 퇴장','친구의 손','거절을 남기기','대사 빼기','합장','무대용 선택'],
  confession:['친구 뒷담화','변명 보여주기','카톡 증거','아는 사이?','카톡 선택','중복 줄이기','화면 가리기','동작의 한계','내 잘못 발견'],
  prayer:['시험 범위','약한 질문','항의 메일','기도 정정','메일 선택','짜증만 남음','풀이 첨부','반전 노출','노트 한 쪽','기도로 복귀'],
  church_cctv:['초코파이','착한 척','뒷걸음질','휴지 줍기','휴지 선택','추격 빼기','다급한 한마디']
 };
 function renderGraph() {
  const item=current(),{positions,width}=layout(item), graph=$('#graph');
  graph.style.minWidth=`${width}px`;
  const paths=item.edges.map(edge=>{
   const a=positions.get(edge.from),b=positions.get(edge.to),long=b.x-a.x>150;
   const d=long?`M${a.x+15},${a.y} C${a.x+45},15 ${b.x-45},15 ${b.x-17},${b.y}`:`M${a.x+15},${a.y} C${a.x+80},${a.y} ${b.x-80},${b.y} ${b.x-17},${b.y}`;
   return `<path d="${d}" class="edge ${edge.relation==='compare'?'comparison':''} ${edge.from===activeId||edge.to===activeId?'related':''}" marker-end="url(#arrow)"/>`;
  }).join('');
  graph.innerHTML=`<svg viewBox="0 0 ${width} 230" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#929994"/></marker></defs>${paths}</svg>`+item.nodes.map((node,i)=>{
   const p=positions.get(node.id);
   return `<button class="graph-node ${node.type} ${node.id===item.recommendedNodeId?'featured':''} ${node.status==='dropped'?'dropped':''} ${node.id===activeId?'active':''}" data-node="${node.id}" style="left:${100*p.x/width}%;top:${p.y}px" aria-label="${esc(node.id)} ${esc(node.label)}" aria-pressed="${node.id===activeId}" title="${esc(node.label)}">${node.id}<span class="node-label">${captions[item.id][i]}</span></button>`;
  }).join('');
  bindNodeLinks(graph);
 }
 function renderCard() {
  const item=current(),node=byId(activeId),recommended=node.id===item.recommendedNodeId;
  let body='';
  if(node.type==='joke') body=`<p class="focus-text">${esc(node.text)}</p>`;
  if(node.type==='feedback') body=`<div class="feedback-block"><h4>왜 안 웃겼나</h4><p>${esc(node.problem)}</p><h4>다음 원고에서 바꿀 것</h4><p>${esc(node.change)}</p></div>`;
  if(node.type==='decision') body=`<div class="feedback-block"><p>${esc(node.reason)}</p><h4>선택한 후보</h4>${nodeLink(node.selectedId)}<h4>함께 비교한 후보</h4><div class="candidate-links">${node.candidateIds.filter(id=>id!==node.selectedId).map(id=>nodeLink(id)).join('')}</div></div>`;
  const source=node.type==='feedback'?`<p class="source-note">이 원고에 대한 피드백</p>${nodeLink(node.targetId)}`:'';
  const remaining=recommended?`<details class="remaining"><summary>아직 남은 문제</summary><p>${esc(item.remainingIssue)}</p></details>`:'';
  $('#focusCard').className=`focus-card ${node.type==='feedback'?'is-feedback':''}`;
  $('#focusCard').innerHTML=`<div class="focus-meta"><span>${esc(node.id)} · ${recommended?'추천 후보':typeLabels[node.type]}</span><h3>${esc(node.label)}</h3>${node.status==='dropped'?'<p class="status-note">이 가지는 중단했습니다.</p>':''}${source}</div><div class="focus-body">${body}${remaining}</div>`;
  const outgoing=item.edges.filter(e=>e.from===activeId),incoming=item.edges.filter(e=>e.to===activeId);
  $('#connections').innerHTML=`${incoming.length?`<div><span>앞 기록</span>${incoming.map(e=>nodeLink(e.from)).join('')}</div>`:''}${outgoing.length?`<div><span>이어서 보기</span>${outgoing.map(e=>nodeLink(e.to,`${relations[e.relation]} · ${byId(e.to).label}`)).join('')}</div>`:''}`;
  bindNodeLinks($('#focusCard'));bindNodeLinks($('#connections'));
 }
 function bindNodeLinks(element) {element.querySelectorAll('[data-node]').forEach(button=>button.addEventListener('click',()=>select(button.dataset.node)));}
 function revealNode() {
  const scroll=$('.graph-scroll'),{positions,width}=layout(current()),p=positions.get(activeId); p.x*=$('#graph').clientWidth/width;
  if(p.x<scroll.scrollLeft+80||p.x>scroll.scrollLeft+scroll.clientWidth-80) scroll.scrollTo({left:Math.max(0,p.x-scroll.clientWidth/2),behavior:'smooth'});
 }
 function select(id) {
  if ($('#graph').getBoundingClientRect().bottom < 0) $('.board').scrollIntoView();
  activeId=id;renderGraph();renderCard();revealNode();$('#graph [aria-pressed=true]').focus({preventScroll:true});}
 function render() {const item=current();renderTabs();renderGraph();renderCard();}
 $('#showStart').addEventListener('click',()=>select(current().nodes[0].id));
 $('#showRecommended').addEventListener('click',()=>select(current().recommendedNodeId));
 render();revealNode();
})();
