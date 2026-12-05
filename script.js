(() => {
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = 'vision-into-reality-v1';
  const quotes = [
    ['The future depends on what you do today.','— Mahatma Gandhi'],
    ['Great things are done by a series of small things brought together.','— Vincent van Gogh'],
    ['It always seems impossible until it’s done.','— Nelson Mandela'],
    ['The secret of getting ahead is getting started.','— Mark Twain'],
    ['Your life does not get better by chance, it gets better by change.','— Jim Rohn']
  ];
  let state = loadState();
  let quoteIndex = new Date().getDate() % quotes.length;

  function loadState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { visions: [], goals: [] }; }
    catch { return { visions: [], goals: [] }; }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { toast('Storage is full. Try removing a large media file.'); }
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function escapeHTML(value='') {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function toast(message) {
    const el = $('toast'); el.textContent = message; el.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function showView(name) {
    const valid = ['dashboard','visions','goals','timeline','coach','execution'].includes(name) ? name : 'dashboard';
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    $(valid + 'View').classList.add('active');
    document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.view === valid));
    $('breadcrumbName').textContent = ({dashboard:'Overview',visions:'Vision board',goals:'Goals & milestones',timeline:'Future timeline',coach:'AI vision coach',execution:'Execution studio'})[valid];
    $('sidebar').classList.remove('open');
    if (location.hash !== '#' + valid) history.replaceState(null, '', '#' + valid);
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function mediaMarkup(v, className='vision-media') {
    if (!v.media) return '<div class="' + className + '">✧</div>';
    const type = v.mediaType || '';
    if (type.startsWith('video/')) return '<div class="' + className + '"><video src="' + v.media + '" muted playsinline></video></div>';
    return '<div class="' + className + '"><img src="' + v.media + '" alt="' + escapeHTML(v.title) + ' inspiration"></div>';
  }
  function updateDashboard() {
    const total = state.goals.length, completed = state.goals.filter(g => g.done).length;
    const percent = total ? Math.round(completed / total * 100) : 0;
    $('visionCount').textContent = state.visions.length;
    $('goalCount').textContent = total;
    $('completedCount').textContent = completed;
    $('progressPercent').textContent = percent + '%';
    $('activeGoals').textContent = total - completed;
    $('ringPercent').textContent = percent + '%';
    $('progressRing').style.background = 'conic-gradient(#2868d7 ' + percent + '%, #eef2f8 0)';
    const featured = [...state.visions].slice(0, 4);
    $('featuredVisions').innerHTML = featured.length ? featured.map(v => '<article class="featured-card">' + mediaMarkup(v,'featured-cover') + '<div class="featured-info"><strong>' + escapeHTML(v.title) + '</strong><small>' + escapeHTML(v.category) + '</small></div></article>').join('') : '<div class="empty-state" style="grid-column:1/-1">Your vision board is waiting for its first idea.<br>Choose “New vision” to begin.</div>';
    const recent = [...state.goals].slice(0, 4);
    $('recentGoals').innerHTML = recent.length ? recent.map(g => '<div class="recent-item"><button class="task-check ' + (g.done?'done':'') + '" data-toggle-goal="' + g.id + '" aria-label="Toggle goal completion">✓</button><div><strong>' + escapeHTML(g.title) + '</strong><small>' + escapeHTML(visionName(g.visionId) || 'Personal goal') + '</small></div><span class="date">' + (g.done?'Completed':g.date ? formatDate(g.date) : 'No target date') + '</span></div>').join('') : '<div class="empty-state">Your goals will appear here once you add them.</div>';
  }
  function visionName(id) { return state.visions.find(v => v.id === id)?.title || ''; }
  function formatDate(date) { if (!date) return 'No date'; return new Date(date + 'T00:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}); }
  function renderVisions() {
    const query = $('visionSearch').value.trim().toLowerCase(), filter = $('visionFilter').value;
    const items = state.visions.filter(v => (filter === 'all' || v.category === filter) && (v.title.toLowerCase().includes(query) || (v.description||'').toLowerCase().includes(query)));
    $('visionsGrid').innerHTML = items.length ? items.map(v => '<article class="vision-card" data-card="' + v.id + '">' + mediaMarkup(v) + '<div class="vision-body"><span class="category-tag">' + escapeHTML(v.category) + '</span><h3>' + escapeHTML(v.title) + '</h3><p>' + escapeHTML(v.description || 'A vision taking shape.') + '</p><div class="card-actions"><button class="small-button" data-edit-vision="' + v.id + '">Edit</button><button class="small-button danger" data-delete-vision="' + v.id + '">Delete</button></div></div></article>').join('') : '<div class="empty-state" style="grid-column:1/-1">No visions found. Add an ambition that inspires you.</div>';
    updateGoalVisionOptions();
  }
  function updateGoalVisionOptions() {
    const selected = $('goalVision').value;
    $('goalVision').innerHTML = '<option value="">No linked vision</option>' + state.visions.map(v => '<option value="' + v.id + '">' + escapeHTML(v.title) + '</option>').join('');
    $('goalVision').value = selected;
  }
  function renderGoals() {
    const filter = $('goalFilter').value;
    const list = state.goals.filter(g => filter === 'all' || (filter === 'completed' ? g.done : !g.done));
    const completed = state.goals.filter(g=>g.done).length;
    $('goalSummary').innerHTML = '<div class="summary-tile"><span>Total goals</span><strong>' + state.goals.length + '</strong></div><div class="summary-tile"><span>In progress</span><strong>' + (state.goals.length-completed) + '</strong></div><div class="summary-tile"><span>Completed</span><strong>' + completed + '</strong></div>';
    $('goalsList').innerHTML = list.length ? list.map(g => {
      const milestones = (g.milestones||[]), doneCount = milestones.filter(m=>m.done).length;
      const percent = g.done ? 100 : milestones.length ? Math.round(doneCount/milestones.length*100) : 0;
      return '<article class="goal-row"><div class="goal-main"><div class="goal-status">' + (g.done?'✓':'◎') + '</div><div class="goal-details"><h4>' + escapeHTML(g.title) + '</h4><div class="goal-meta">' + escapeHTML(visionName(g.visionId)||'Personal goal') + ' · Target: ' + formatDate(g.date) + '</div></div><div class="goal-tools"><button class="small-button" data-edit-goal="' + g.id + '">Edit</button><button class="small-button danger" data-delete-goal="' + g.id + '">Delete</button></div></div><div class="goal-progress"><span style="width:' + percent + '%"></span></div><div class="goal-foot"><span>' + (g.done?'Completed':milestones.length ? doneCount + ' of ' + milestones.length + ' milestones' : 'Not started') + '</span><strong>' + percent + '%</strong></div>' + (milestones.length ? '<div class="milestones">' + milestones.map((m,i)=>'<button class="milestone-chip ' + (m.done?'done':'') + '" data-milestone="' + g.id + ':' + i + '">' + (m.done?'✓ ':'＋ ') + escapeHTML(m.title) + '</button>').join('') + '</div>' : '') + '</article>';
    }).join('') : '<div class="empty-state">No goals in this view. Add a goal and give your vision a next step.</div>';
  }
  function renderTimeline() {
    const items = state.goals.filter(g=>g.date).sort((a,b)=>a.date.localeCompare(b.date));
    $('timelineList').innerHTML = items.length ? items.map(g=>'<article class="timeline-item"><div class="timeline-date">' + formatDate(g.date) + '</div><h4>' + escapeHTML(g.title) + '</h4><p>' + escapeHTML(visionName(g.visionId)||'Personal goal') + (g.done?' · Completed':'') + '</p></article>').join('') : '<div class="empty-state">Add target dates to your goals to build your future timeline.</div>';
  }
  function renderAll() { updateDashboard(); renderVisions(); renderGoals(); renderTimeline(); }
  function openDialog(dialog) { dialog.showModal(); }
  function closeDialogs() { document.querySelectorAll('dialog[open]').forEach(d=>d.close()); }
  function resetVisionForm() { $('visionForm').reset(); $('visionId').value=''; $('visionDialogTitle').textContent='Add a new vision'; }
  function resetGoalForm() { $('goalForm').reset(); $('goalId').value=''; $('goalDialogTitle').textContent='Add a new goal'; updateGoalVisionOptions(); }
  function openVision(id) {
    resetVisionForm();
    if (id) {
      const v=state.visions.find(x=>x.id===id); if(!v) return;
      $('visionId').value=v.id; $('visionTitle').value=v.title; $('visionCategory').value=v.category; $('visionDescription').value=v.description||'';
      $('visionDialogTitle').textContent='Edit your vision';
    }
    openDialog($('visionDialog'));
  }
  function openGoal(id) {
    resetGoalForm();
    if (id) {
      const g=state.goals.find(x=>x.id===id); if(!g) return;
      $('goalId').value=g.id; $('goalTitle').value=g.title; $('goalVision').value=g.visionId||''; $('goalDate').value=g.date||'';
      $('goalMilestones').value=(g.milestones||[]).map(m=>m.title).join('\n'); $('goalDialogTitle').textContent='Edit your goal';
    }
    openDialog($('goalDialog'));
  }
  async function readMedia(file) {
    if (!file) return null;
    if (file.size > 2_000_000) throw new Error('Please choose a file under 2 MB for browser storage.');
    return await new Promise((resolve,reject)=>{ const reader=new FileReader(); reader.onload=()=>resolve({data:reader.result,type:file.type}); reader.onerror=()=>reject(new Error('Could not read that file.')); reader.readAsDataURL(file); });
  }
  $('visionForm').addEventListener('submit', async e => {
    e.preventDefault();
    const id=$('visionId').value, existing=state.visions.find(v=>v.id===id), file=$('visionMedia').files[0];
    try {
      const media = await readMedia(file);
      const item={id:id||uid(),title:$('visionTitle').value.trim(),category:$('visionCategory').value,description:$('visionDescription').value.trim(),media:media?media.data:(existing?.media||''),mediaType:media?media.type:(existing?.mediaType||'')};
      if(existing) state.visions=state.visions.map(v=>v.id===id?item:v); else state.visions.unshift(item);
      saveState(); closeDialogs(); renderAll(); toast(existing?'Vision updated':'Your vision has been saved');
    } catch(err) { toast(err.message); }
  });
  $('goalForm').addEventListener('submit', e => {
    e.preventDefault();
    const id=$('goalId').value, existing=state.goals.find(g=>g.id===id);
    const goal={id:id||uid(),title:$('goalTitle').value.trim(),visionId:$('goalVision').value,date:$('goalDate').value,milestones:$('goalMilestones').value.split('\n').map(s=>s.trim()).filter(Boolean).map((title,i)=>({title,done:existing?.milestones?.find(m=>m.title===title)?.done||false})),done:existing?.done||false};
    if(existing) state.goals=state.goals.map(g=>g.id===id?goal:g); else state.goals.unshift(goal);
    saveState(); closeDialogs(); renderAll(); toast(existing?'Goal updated':'Goal added — keep going!');
  });
  document.addEventListener('click', e => {
    const viewLink=e.target.closest('[data-view-link]'); if(viewLink) showView(viewLink.dataset.viewLink);
    const nav=e.target.closest('[data-view]'); if(nav) { e.preventDefault(); showView(nav.dataset.view); }
    if(e.target.closest('[data-open-vision]')) openVision();
    if(e.target.closest('[data-open-goal]')) openGoal();
    if(e.target.closest('[data-close-dialog]')) closeDialogs();
    const editV=e.target.closest('[data-edit-vision]'); if(editV) openVision(editV.dataset.editVision);
    const deleteV=e.target.closest('[data-delete-vision]'); if(deleteV && confirm('Delete this vision? Linked goals will remain.')) { state.visions=state.visions.filter(v=>v.id!==deleteV.dataset.deleteVision); saveState(); renderAll(); toast('Vision deleted'); }
    const editG=e.target.closest('[data-edit-goal]'); if(editG) openGoal(editG.dataset.editGoal);
    const deleteG=e.target.closest('[data-delete-goal]'); if(deleteG && confirm('Delete this goal?')) { state.goals=state.goals.filter(g=>g.id!==deleteG.dataset.deleteGoal); saveState(); renderAll(); toast('Goal deleted'); }
    const toggle=e.target.closest('[data-toggle-goal]'); if(toggle) { const g=state.goals.find(x=>x.id===toggle.dataset.toggleGoal); if(g){g.done=!g.done;saveState();renderAll();} }
    const milestone=e.target.closest('[data-milestone]'); if(milestone){const [gid,index]=milestone.dataset.milestone.split(':');const g=state.goals.find(x=>x.id===gid);if(g&&g.milestones[index]){g.milestones[index].done=!g.milestones[index].done;saveState();renderAll();}}
    if(e.target.closest('.prompt-chip')) { $('coachInput').value=e.target.textContent; $('coachForm').requestSubmit(); }
  });
  $('visionSearch').addEventListener('input',renderVisions);
  $('visionFilter').addEventListener('change',renderVisions);
  $('goalFilter').addEventListener('change',renderGoals);
  $('newQuote').addEventListener('click',()=>{quoteIndex=(quoteIndex+1)%quotes.length;$('dailyQuote').textContent=quotes[quoteIndex][0];$('quoteAuthor').textContent=quotes[quoteIndex][1];});
  $('menuToggle').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
  $('importButton').addEventListener('click',()=>$('importFile').click());
  $('importFile').addEventListener('change',async event=>{
    const file=event.target.files?.[0]; if(!file) return;
    try {
      const backup=JSON.parse(await file.text());
      if(!backup || !Array.isArray(backup.visions) || !Array.isArray(backup.goals)) throw new Error('This file is not a valid Vision Into Reality backup.');
      const validVisions=backup.visions.every(v=>v && typeof v.id==='string' && typeof v.title==='string');
      const validGoals=backup.goals.every(g=>g && typeof g.id==='string' && typeof g.title==='string');
      if(!validVisions || !validGoals) throw new Error('The backup structure is invalid.');
      if(!confirm('Import '+backup.visions.length+' visions and '+backup.goals.length+' goals? This replaces the data currently stored in this browser.')) return;
      state={visions:backup.visions,goals:backup.goals}; saveState(); renderAll(); toast('Backup imported successfully');
    } catch(error) { toast(error.message || 'Could not import this backup.'); }
    finally { event.target.value=''; }
  });
  $('exportButton').addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='vision-into-reality-backup.json';a.click();URL.revokeObjectURL(url);toast('Your backup has been downloaded');
  });
  $('coachForm').addEventListener('submit',e=>{
    e.preventDefault();const prompt=$('coachInput').value.trim();if(!prompt)return;
    addMessage(prompt,'user-message');$('coachInput').value='';
    const lower=prompt.toLowerCase();let response;
    if(lower.includes('clarify')) response='Try describing your vision in one sentence: “I want to ___ because ___.” Then write what success would look like in everyday life. What is the most important reason this matters to you?';
    else if(lower.includes('milestone')||lower.includes('break a goal')) response='Break it into three layers: (1) research and prepare, (2) complete a small first version, (3) review and improve. Add each as a milestone under Goals & milestones, and give the goal a realistic target date.';
    else if(lower.includes('7 days')||lower.includes('week')) response='A practical 7-day rhythm: Day 1 define one outcome; Day 2 gather what you need; Days 3–4 do the first focused work; Day 5 ask for feedback; Day 6 improve; Day 7 review and choose the next step. Keep the daily action small enough to finish.';
    else if(lower.includes('blocker')||lower.includes('stuck')) response='Name the obstacle clearly, then separate what you can control from what you cannot. Choose one action that takes 20 minutes or less. What is the smallest useful move you could make today?';
    else response='Let’s make this concrete. Define the outcome you want, why it matters, and one visible sign that tells you you are making progress. Then choose a first action you can complete this week. You can save the idea on your Vision board and turn the action into a goal. What would your first milestone be?';
    setTimeout(()=>addMessage(response,'coach-message'),350);
  });
  function addMessage(text,cls){const el=document.createElement('div');el.className='message '+cls;el.textContent=text;$('chatMessages').appendChild(el);$('chatMessages').scrollTop=$('chatMessages').scrollHeight;}
  $('todayLabel').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
  $('dailyQuote').textContent=quotes[quoteIndex][0];$('quoteAuthor').textContent=quotes[quoteIndex][1];
  renderAll();showView(location.hash.slice(1)||'dashboard');

  // Execution Studio: calls the authenticated Supabase Edge Function. Secrets never live here.
  const agentConfig = window.VISION_CONFIG || {};
  const agentForm = $('executionForm');
  if (agentForm) {
    const configured = Boolean(agentConfig.supabaseUrl && agentConfig.supabaseAnonKey);
    const setup = $('agentSetup');
    if (configured) {
      setup.innerHTML = '<span class="setup-icon">✓</span><div><strong>Supabase project configured</strong><p>Sign-in is still required. Add the authentication UI before enabling requests.</p></div>';
    }
    agentForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const prompt = $('executionPrompt').value.trim();
      const mode = $('executionMode').value;
      if (!configured) {
        toast('Backend is not configured yet. Follow BACKEND_SETUP.md.');
        return;
      }
      const accessToken = window.visionAuth?.accessToken?.();
      if (!accessToken) {
        toast('Please sign in before running the private vision agent.');
        return;
      }
      const button = $('runAgentButton');
      button.disabled = true;
      button.textContent = 'Working…';
      $('agentStatus').textContent = 'Agent is researching and preparing your result';
      $('agentStatusPill').textContent = 'RUNNING';
      $('agentResult').innerHTML = '<div class="agent-loading"><span></span><span></span><span></span><p>Researching your request…</p></div>';
      try {
        const response = await fetch(agentConfig.supabaseUrl.replace(/\/$/, '') + '/functions/v1/vision-agent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': agentConfig.supabaseAnonKey,
            'Authorization': 'Bearer ' + accessToken
          },
          body: JSON.stringify({ mode, prompt })
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || 'The agent request failed.');
        const result = document.createElement('div');
        result.className = 'agent-answer';
        const answer = document.createElement('div');
        answer.className = 'agent-answer-text';
        answer.textContent = payload.answer || 'The agent returned no text.';
        result.appendChild(answer);
        if (Array.isArray(payload.citations) && payload.citations.length) {
          const sources = document.createElement('div');
          sources.className = 'agent-sources';
          const heading = document.createElement('strong');
          heading.textContent = 'Research sources';
          sources.appendChild(heading);
          payload.citations.forEach((citation) => {
            try {
              const url = new URL(citation.url);
              if (!['http:', 'https:'].includes(url.protocol)) return;
              const link = document.createElement('a');
              link.href = url.href;
              link.target = '_blank';
              link.rel = 'noopener noreferrer';
              link.textContent = citation.title || url.hostname;
              sources.appendChild(link);
            } catch { /* Ignore invalid citation URLs. */ }
          });
          result.appendChild(sources);
        }
        $('agentResult').replaceChildren(result);
        $('agentStatus').textContent = 'Completed · ' + new Date().toLocaleTimeString();
        $('agentStatusPill').textContent = 'COMPLETE';
      } catch (error) {
        $('agentResult').textContent = error.message;
        $('agentStatus').textContent = 'Could not complete this request';
        $('agentStatusPill').textContent = 'ERROR';
      } finally {
        button.disabled = false;
        button.textContent = 'Run vision agent ↗';
      }
    });
  }
})();