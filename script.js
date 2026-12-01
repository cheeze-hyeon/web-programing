(() => {
 const $ = selector => document.querySelector(selector);
 const intro = $('#intro'), workshop = $('#workshop'), key = 'comedygym-workshop-v1';
 let round = 0, stage = 0, choice = null;
 const notes = {
  offering:['헌금 봉투에 이름을 쓰는 건 신에게 알리려는 일이 아니었다. 처음부터 없는 모순을 붙잡고 있었다.','신과 회계팀의 대립을 버리고, 믿음과 연말정산의 거리로 옮겼다.'],
  temple:['기념품을 파는 일이 곧 무소유와 모순되는 건 아니다. 절보다 그곳에 간 사람이 더 재미있는 대상일 수 있다.','절을 놀리는 대신, 집착을 버리러 갔다가 자기 집착을 발견하는 사람을 썼다.'],
  attendance:['집에서 기도할 수 있다는 말과 공동체 예배에 참석하는 일은 같은 문제가 아니다. 결말도 쉽게 짐작된다.','대학생에게 익숙한 출석 인정의 말투로 바꿨다. 다만 결말은 여전히 예상할 수 있다.'],
  cctv:['보험회사가 갑자기 튀어나와서 웃기 전에 한 번 더 생각해야 한다.','CCTV가 필요한 이유를 생방송과 다시 보기의 차이로 줄였다.'],
  prayer:['시험을 망친 뒤 교수 탓을 하는 결말은 익숙하다. 한 번 더 뒤집을 일이 필요하다.','자기에게 유리하게 가져온 논리가 결국 자기에게 돌아오도록 했다.'],
  confession:['고해성사를 빼도 성립하는 평범한 회사 불평이었다. 두 세계의 연결이 약했다.','잘못을 밝히는 사람이 누구인지 뒤집었다. Git을 모르면 전달되지 않을 수 있다.'],
  accounting:['회계 감사를 받는 건 문제라기보다 책임 있는 행동이다. 풍자할 대상을 잘못 골랐다.','회계를 공개하지 않는 단체의 태도로 대상을 좁혔다. 웃음보다 비평에 가까울 수도 있다.'],
  war:['축구 비유의 끝이 신의 존재를 부정하는 말처럼 들린다. 겨냥한 건 신의 이름을 빌리는 사람들이다.','자기 이름이 참조에 들어간 이메일 싸움으로 크기를 줄였다.']
 };
 const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
 const getVotes = () => { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } };
 const card = (kind, label, body, extra = '') => `<article class="trail-card ${kind} ${extra}"><span class="trail-label">${label}</span><p>${escapeHtml(body)}</p></article>`;
 function show(element) { intro.hidden = element !== intro; workshop.hidden = element !== workshop; window.scrollTo({top:0,behavior:'smooth'}); }
 function render() {
  const joke = JOKES[round];
  $('#progress').textContent = `${round + 1} / ${JOKES.length} · ${joke.topic}`;
  $('#workshopTitle').textContent = ['처음엔 이렇게 썼다','다시 읽다 멈춘 곳','방향을 바꿔 썼다','그래서, 웃겼나요?'][stage];
  $('#trail').innerHTML = card('draft','처음 쓴 농담',joke.draft,stage === 0 ? 'active' : '')
   + (stage >= 1 ? card('critique','다시 읽고 걸린 지점',notes[joke.id][0],stage === 1 ? 'active' : '') : '<div class="trail-placeholder">다시 읽고 나서 발견한 문제</div>')
   + (stage >= 2 ? card('revision','고친 농담',joke.revision,stage === 2 ? 'active' : '') : '<div class="trail-placeholder">그다음에 쓴 농담</div>')
   + (stage >= 2 ? `<div class="change-note"><strong>어떻게 바꿨나</strong><p>${escapeHtml(notes[joke.id][1])}</p></div>` : '');
  const action = $('#workshopAction');
  if (stage < 2) { action.innerHTML = `<button class="button primary" id="advance">${stage === 0 ? '어디가 걸렸는지 보기' : '고친 농담 보기'}</button>`; $('#advance').addEventListener('click', () => { stage++; render(); }); }
  else if (stage === 2) { action.innerHTML = '<fieldset class="choice-field"><legend>당신은 어느 쪽이 더 웃겼나요?</legend><div class="choice-row"><button class="choice" data-choice="draft">처음 쓴 쪽</button><button class="choice" data-choice="revision">고친 쪽</button><button class="choice" data-choice="none">둘 다 별로</button></div></fieldset>'; action.querySelectorAll('.choice').forEach(button => button.addEventListener('click', () => vote(button.dataset.choice))); }
  else { const verdict = choice === 'draft' ? '처음 쓴 쪽이 더 웃겼군요.' : choice === 'revision' ? '고친 쪽이 더 웃겼군요.' : '둘 다 웃기지는 않았군요.'; action.innerHTML = `<div class="verdict"><p>${verdict}</p><span>AI가 고쳤다는 사실만으로 농담이 나아졌다고 할 수는 없겠죠.</span></div><div class="result-actions"><button class="button primary" id="next">${round < JOKES.length - 1 ? '다음 농담 보기' : '처음부터 다시 보기'}</button><button class="button secondary" id="export">내 선택 내려받기</button></div>`; $('#next').addEventListener('click', () => { round = (round + 1) % JOKES.length; stage = 0; choice = null; render(); show(workshop); }); $('#export').addEventListener('click', exportVotes); }
 }
 function vote(selected) { choice = selected; const joke = JOKES[round], votes = getVotes(); votes.push({jokeId:joke.id,topic:joke.topic,choice:selected,timestamp:new Date().toISOString()}); try { localStorage.setItem(key,JSON.stringify(votes)); } catch {} stage = 3; render(); }
 function exportVotes() { const blob = new Blob([JSON.stringify({votes:getVotes()},null,2)],{type:'application/json'}), link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'comedygym-my-choices.json'; link.click(); setTimeout(() => URL.revokeObjectURL(link.href),1000); }
 $('#start').addEventListener('click', () => { round = 0; stage = 0; choice = null; render(); show(workshop); });
 $('#back').addEventListener('click', () => show(intro));
})();
