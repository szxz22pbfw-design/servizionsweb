// ─── Use-Environment Blueprint tool ───

(function(){
  var $ = function(id){ return document.getElementById(id); };
  // Analytics (Umami, cookieless). Sends only event names and the product type — never what users type.
  function track(name, data){ try { if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, data); } catch(e){} }
  var startedSent = false;
  var KEY = 'servizions-ueb-v2', ACCESS = 'servizions-uem-access';
  var uem = $('uem') || document.body;

  var LEVELS = ['Simple', 'Complicated', 'Complex'];
  var EVID = ['Mostly assumed', 'Told by staff or users', 'Observed on site'];
  var TYPES = {med:'MedTech device', rob:'Medical robotics', rehab:'Rehabilitation robotics', dig:'Digital health', other:'Other'};
  var AREAS = [
    {id:'users', name:'People', short:'People', lens:'HCD: users and context of use · SEIPS: person · NASSS: adopters',
      q:'Who uses, touches, moves, cleans, monitors or is affected by the product? Note their goals, skills and limits — physical, cognitive, sensory, language, stress.',
      rq:[['How many different groups interact with it?', ['One main group','2–3 groups','4 or more groups']], ['How varied are their abilities and needs?', ['Similar','Some differences','Very varied']]],
      chips:{base:['Patients:','Clinicians:','Nurses:','Carers:','Technicians:','Relatives:'], med:['Patients:','Nurses:','Physicians:','Biomedical engineers:','Cleaners:','Relatives:'], rob:['Surgeons:','Theatre nurses:','Anaesthetists:','Porters:','Sterile services:','Technicians:'], rehab:['Patients:','Therapists:','Nurses:','Carers:','Relatives:','Technicians:'], dig:['Patients at home:','Clinicians:','Carers:','IT team:','Admin staff:','Relatives:']},
      notes:{dig:'For digital health, include people who never open the app but act on its data — clinicians reviewing alerts, admin staff, IT support.', rob:'For robotics, include everyone around the system: the operator, the assisting team, porters, cleaning and sterile services.'},
      checks:['List everyone who touches or relies on the product in a full day, night shift included','Watch care being given: note fatigue, pain, confusion, stress','Ask the least visible groups (cleaners, porters, admin) what they would need','Note languages, glasses, gloves, hearing and digital skills']},
    {id:'needs', name:'Needs and experience', short:'Needs', lens:'HCD: whole user experience · users involved', crit:false,
      q:'What does each group need, value and fear? Think dignity, privacy, independence, comfort, motivation and how it feels to use — and how far users have shaped the product so far.',
      rq:[['How well do you know what each group needs?', ['Well understood','Partly understood','Not yet understood']], ['How involved have users been in shaping it?', ['Co-designed with users','Consulted','Not yet involved']]],
      chips:{base:['Patient need:','Staff need:','Dignity and privacy:','Independence:','Motivation:','What users said:'], dig:['Patient need:','Staff need:','Privacy:','Digital confidence:','Accessibility:','What users said:'], rehab:['Patient goal:','Therapist need:','Motivation:','Dignity:','Independence at home:','What users said:']},
      notes:{rehab:'For rehabilitation, look at motivation and progress over weeks, not only a single session — and at life after discharge.', dig:'For digital health, check accessibility, digital confidence and what happens when someone cannot or will not use it.'},
      checks:['Interview at least one person from each user group','Observe one real session from the patient’s point of view','Show a prototype or mock-up and record reactions','Ask what would make them feel unsafe, embarrassed or ignored']},
    {id:'workflow', name:'Tasks and workflow', short:'Tasks', lens:'HCD: tasks · SEIPS: tasks and processes',
      q:'How does care really run here? Schedules, peaks, nights and weekends; handovers and who owns the product; emergencies; how much time staff really have.',
      rq:[['How much does it change existing routines?', ['Fits today’s routine','Small changes','New routine needed']], ['How predictable is the work?', ['Predictable','Partly predictable','Unpredictable']]],
      chips:{base:['Peak times:','Nights and weekends:','Handover:','Owner:','Emergency:','Time per patient:'], rob:['Theatre schedule:','Set-up and docking:','Turnover between cases:','Emergency conversion:','Team roles:','Sterile workflow:'], rehab:['Session schedule:','Set-up time:','Weekend gaps:','Device owner:','Emergency release:','Therapy goals:'], dig:['When it is used:','Who reviews data:','Alerts and follow-up:','Handover:','Time per patient:','Out of hours:']},
      notes:{dig:'For digital health, follow the data: who looks at it, when, and what they are expected to do next.', rob:'For surgical robotics, include set-up, docking, turnover between cases and what happens if the team must switch to a manual procedure.'},
      checks:['Shadow one full session or shift from start to end','Note peaks, handovers and who owns the product','Ask what happens in an emergency','Time how long staff really have per patient']},
    {id:'spaces', name:'Physical environment', short:'Environment', lens:'HCD: environment · SEIPS: physical environment',
      q:'Where does it work, move and wait? Rooms, doorways, corridors, lifts and floors; light, noise, crowding and hygiene; storage and charging — or the home.',
      rq:[['How much do the spaces vary?', ['One known space','A few spaces','Many or changing spaces']], ['How constrained are space, access and hygiene?', ['Few constraints','Some constraints','Strong constraints']]],
      chips:{base:['Rooms:','Doorways:','Storage:','Charging:','Light and noise:','Hygiene zones:'], rob:['Operating room size:','Cables and floor space:','Sterile field:','Storage:','Moving between rooms:','Lifts:'], rehab:['Therapy gym:','Corridors:','Doorways:','Home setting:','Storage and charging:','Floor surfaces:'], dig:['Ward computers:','Shared tablets:','Phones at home:','Home environment:','Noise and privacy:','Screen size:']},
      notes:{dig:'For digital health, the “environment” is also the screen and the place of use — a ward PC, a shared tablet or a patient’s phone at home.', rob:'For robotics, measure the room with the full team and equipment in place, not empty.'},
      checks:['Measure doorways, corridors, lifts and working space','Find where it will be stored and charged','Note light, glare and noise at different times','Check hygiene zones and the cleaning routine']},
    {id:'infra', name:'Technology and infrastructure', short:'Technology', lens:'SEIPS: tools and technology · NASSS: technology',
      q:'What does the product depend on? Power, Wi-Fi and networks; IT systems and data; consumables, maintenance and spare parts. Who fixes it at 3 a.m.?',
      rq:[['How many systems must it work with?', ['Works standalone','One or two systems','Several systems']], ['Who supports it on site?', ['Clear support','Partly clear','No one yet']]],
      chips:{base:['Power:','Wi-Fi:','IT systems:','Data:','Maintenance:','Out-of-hours support:'], rob:['Power:','Imaging and OR systems:','Data and video:','Instruments:','Service contract:','Out-of-hours support:'], rehab:['Power and charging:','Wi-Fi:','Data:','Spare parts:','Maintenance:','Out-of-hours support:'], dig:['Hospital records system:','Login and access:','Home internet:','Devices and OS:','Data flows:','Helpdesk:']},
      notes:{dig:'For digital health, think records systems, logins, home internet, device types and who answers the helpdesk.'},
      checks:['Test connectivity exactly where the product will be used','Check power, charging and consumables','Ask IT about network, security and data rules','Find out who fixes faults out of hours']},
    {id:'critical', name:'Critical moments', short:'Critical', crit:true, lens:'HCD: user-centred evaluation · SEIPS: processes and outcomes',
      q:'Where could things go wrong? Tasks that must be right every time, use errors, delays and interruptions — and what happens if it stops or goes offline mid-task.',
      rq:[['What happens if a task goes wrong?', ['Minor inconvenience','Delay or discomfort','Possible harm']], ['How many tasks must be right every time?', ['Few','Some','Many']]],
      chips:{base:['Must be right every time:','Possible use error:','Interruption:','If it stops mid-task:','Workaround seen:'], rob:['Must be right every time:','Possible use error:','Emergency conversion:','If it stops mid-task:','Workaround seen:'], dig:['Missed alert:','Wrong patient or data:','Interruption:','If it goes offline:','Workaround seen:']},
      notes:{dig:'For digital health, the critical moments are often missed or misread information: an alert nobody sees, data on the wrong patient.'},
      checks:['List tasks that must be right every time','Watch for workarounds and shortcuts','Ask: “What went wrong the last time something new arrived?”','Note what happens if the product stops mid-task']},
    {id:'adoption', name:'Adoption and acceptance', short:'Adoption', lens:'NASSS: adopters · acceptance factors',
      q:'Will people want to use it? Usefulness and effort for each group, extra workload, trust and fears, training, and who champions it.',
      rq:[['How does it change staff workload?', ['Saves work','About the same','Adds work']], ['How do staff feel about it?', ['Mostly positive','Mixed','Sceptical or unknown']]],
      chips:{base:['Usefulness:','Effort:','Extra workload:','Trust and fears:','Training:','Champion:']},
      notes:{},
      checks:['Ask staff what worries them about new technology','Find a possible clinical champion','Check how new staff and rotations are trained','Ask what would make them stop using it']},
    {id:'org', name:'Organisation and value', short:'Organisation', lens:'SEIPS: organisation · NASSS: value, organisation, wider system',
      q:'Who decides, pays and owns it — and who gains? Decision makers, budget, IT and procurement approval, the benefit for each group, and how success will be measured.',
      rq:[['Is it clear who decides, pays and owns it?', ['Clear','Partly clear','Unclear']], ['Is the benefit clear to users and buyers?', ['Clear for both','Clear for some','Unclear']]],
      chips:{base:['Decision maker:','Budget:','IT and procurement:','Benefit for patients:','Benefit for staff:','Success measure:'], dig:['Decision maker:','Budget:','Data and IT approval:','Benefit for patients:','Benefit for staff:','Success measure:']},
      notes:{},
      checks:['Identify who decides to buy, who pays and who owns it','Ask what IT and procurement approval involve','Ask each user group what they gain — and what they lose','Agree how success will be measured']}
  ];
  var NCHK = AREAS.length * 4;
  var TEAM = ['design','eng','clin','users','ops','biz'];
  var FIELDS = ['product','setting','stage','mappedby','iter','assumptions'].concat(AREAS.map(function(a){ return a.id; }));

  // ---------- Build area steps ----------
  var card = $('card'), risksStep = card.querySelector('[data-key="risks"]'), n = 0;
  AREAS.forEach(function(a, idx){
    a.g = idx;
    var s = document.createElement('section');
    s.className = 'step'; s.setAttribute('data-key', a.id); s.setAttribute('data-title', a.short);
    var seg = function(name, opts, ev){ return '<div class="seg' + (ev ? ' ev' : '') + '">' + opts.map(function(o, v){ return '<label><input type="radio" name="' + name + '" value="' + v + '"><span></span></label>'; }).join('') + '</div>'; };
    var rate = '<div class="rate"><h3>Rate this area <span class="req">*</span></h3>' +
      a.rq.map(function(r, qi){ return '<fieldset class="rq"><legend></legend>' + seg('rt-' + a.id + '-' + qi, r[1]) + '</fieldset>'; }).join('') +
      '<fieldset class="rq"><legend>How do you know?</legend>' + seg('ev-' + a.id, ['x','x','x'], true) + '</fieldset></div>';
    var checks = a.checks.map(function(){ n++; return '<label><input type="checkbox" id="c' + n + '"><span></span></label>'; }).join('');
    s.innerHTML =
      '<div class="kick' + (a.crit ? ' crit' : '') + '">Step ' + (idx + 2) + ' · Area 0' + (idx + 1) + ' <span class="lens"></span></div>' +
      '<h2></h2><p class="q"></p><p class="tnote"></p>' +
      '<div class="cols"><div class="leftcol"><label class="sr" for="' + a.id + '"></label><textarea id="' + a.id + '" placeholder="One observation per line — at least one is needed to continue…"></textarea>' + rate + '</div>' +
      '<div class="side"><div class="look"><h3>Quick start — click to add</h3><div class="chips"></div></div>' +
      '<div class="onsite"><h3>On site, check</h3>' + checks + '</div></div></div>';
    s.querySelector('.lens').textContent = a.lens;
    s.querySelector('h2').textContent = a.name;
    s.querySelector('.q').textContent = a.q;
    s.querySelector('label.sr').textContent = a.name;
    var legends = s.querySelectorAll('.rq legend'); a.rq.forEach(function(r, qi){ legends[qi].textContent = r[0]; });
    var segs = s.querySelectorAll('.seg');
    a.rq.forEach(function(r, qi){ var sp = segs[qi].querySelectorAll('span'); r[1].forEach(function(o, v){ sp[v].textContent = o; }); });
    var evs = segs[segs.length - 1].querySelectorAll('span'); [EVID[2], EVID[1], EVID[0]].forEach(function(o, i){ evs[i].textContent = o; });
    // evidence radios: order observed, told, assumed -> values 2,1,0
    var evIn = segs[segs.length - 1].querySelectorAll('input'); evIn[0].value = '2'; evIn[1].value = '1'; evIn[2].value = '0';
    var spans = s.querySelectorAll('.onsite span'); a.checks.forEach(function(c, i){ spans[i].textContent = c; });
    a.el = s;
    card.insertBefore(s, risksStep);
  });
  $('areaSteps').remove();
  function curType(){ var r = document.querySelector('input[name="ptype"]:checked'); return r ? r.value : ''; }
  function renderTypeBits(){
    var t = curType();
    AREAS.forEach(function(a){
      a.el.querySelector('.tnote').textContent = (a.notes && a.notes[t]) || '';
      var box = a.el.querySelector('.chips'); box.innerHTML = '';
      ((a.chips && a.chips[t]) || a.chips.base).forEach(function(c){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'chip-add'; b.textContent = c.replace(':','');
        b.addEventListener('click', function(){ var x = $(a.id); x.value = (x.value && !/\n$/.test(x.value) ? x.value + '\n' : x.value) + '• ' + c + ' '; x.focus(); x.setSelectionRange(x.value.length, x.value.length); queueSave(); });
        box.appendChild(b);
      });
    });
    var lp = $('l-ptype'); if (lp && t) lp.value = t;
  }
  document.addEventListener('change', function(e){ if (e.target.name === 'ptype'){ renderTypeBits(); track('product-type', {type: TYPES[e.target.value] || e.target.value}); } });
  $('chkCount').textContent = NCHK;
  $('chkNum').textContent = 'Step ' + (AREAS.length + 3);
  $('resNum').textContent = 'Step ' + (AREAS.length + 4);
  $('riskNum').textContent = 'Step ' + (AREAS.length + 2);

  for (var k = 1; k <= 5; k++){
    var row = document.createElement('div'); row.className = 'risk';
    row.innerHTML = '<span class="i">' + k + '</span>' +
      '<label class="sr" for="r' + k + '">Risk ' + k + '</label><textarea id="r' + k + '" placeholder="Risk"></textarea>' +
      '<label class="sr" for="i' + k + '">Impact of risk ' + k + '</label><select id="i' + k + '"><option value="">Impact</option><option>High</option><option>Medium</option><option>Low</option></select>' +
      '<label class="sr" for="t' + k + '">Test for risk ' + k + '</label><textarea class="t2" id="t' + k + '" placeholder="Test next"></textarea>';
    $('risks').appendChild(row);
  }
  var cl = $('checklist'); n = 0;
  AREAS.forEach(function(a, gi){
    var d = document.createElement('div'); d.className = 'cgroup' + (a.crit ? ' crit' : '');
    var h = document.createElement('h3'); h.textContent = '0' + (gi + 1) + ' · ' + a.name; d.appendChild(h);
    a.checks.forEach(function(c){
      n++; var l = document.createElement('label'); var x = document.createElement('input'); x.type = 'checkbox'; x.setAttribute('data-mirror', 'c' + n);
      var s = document.createElement('span'); s.textContent = c; l.appendChild(x); l.appendChild(s); d.appendChild(l);
    });
    cl.appendChild(d);
  });
  function syncMirrors(){ Array.prototype.forEach.call(document.querySelectorAll('[data-mirror]'), function(m){ m.checked = $(m.getAttribute('data-mirror')).checked; }); }
  document.addEventListener('change', function(e){ var m = e.target.getAttribute && e.target.getAttribute('data-mirror'); if (m) $(m).checked = e.target.checked; });

  // ---------- Steps ----------
  var steps = Array.prototype.slice.call(card.querySelectorAll('.step')), stepper = $('stepper'), cur = 0;
  steps.forEach(function(s, i){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sdot' + (s.getAttribute('data-key') === 'results' ? ' res' : '');
    b.innerHTML = '<span class="bar"></span><span class="t"><b>' + (i + 1) + '</b></span>';
    b.querySelector('.t').appendChild(document.createTextNode(s.getAttribute('data-title')));
    b.addEventListener('click', function(){ go(i); });
    stepper.appendChild(b);
  });
  function show(i, focus){
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach(function(s, j){ s.classList.toggle('on', j === cur); });
    Array.prototype.forEach.call(stepper.children, function(b, j){ b.classList.toggle('cur', j === cur); b.classList.toggle('done', j < cur); if (j === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    var last = cur === steps.length - 1;
    $('prevBtn').disabled = $('prevArrow').disabled = cur === 0;
    $('nextArrow').disabled = last;
    $('nextBtn').style.visibility = last ? 'hidden' : 'visible';
    $('nextBtn').textContent = cur === steps.length - 2 ? 'See my blueprint →' : 'Next →';
    $('pos').textContent = 'Step ' + (cur + 1) + ' of ' + steps.length;
    var key = steps[cur].getAttribute('data-key');
    if (focus) track('step-view', {step: (cur + 1) + ' ' + steps[cur].getAttribute('data-title')});
    if (key === 'results' && focus) track(hasAccess() ? 'results-viewed' : 'results-locked-view');
    if (key === 'check') syncMirrors();
    if (key === 'results') analyse();
    try { localStorage.setItem(KEY + '-step', String(cur)); } catch(e){}
    if (focus){ var h = steps[cur].querySelector('h2'); if (h){ h.setAttribute('tabindex', '-1'); h.focus({preventScroll:true}); } try { (uem.querySelector('.top') || stepper).scrollIntoView({behavior:'smooth', block:'start'}); } catch(e){} }
    allTextareas().forEach(autosize);
  }
  $('prevBtn').addEventListener('click', function(){ show(cur - 1, true); });
  $('prevArrow').addEventListener('click', function(){ show(cur - 1, true); });
  $('nextBtn').addEventListener('click', function(){ go(cur + 1); });
  $('nextArrow').addEventListener('click', function(){ go(cur + 1); });

  // ---------- Validation ----------
  function missing(i){
    var key = steps[i].getAttribute('data-key'), m = [];
    if (key === 'start'){
      if (!curType()) m.push({t:'Choose what you are building', el:document.querySelector('.ptypes')});
      if (!$('product').value.trim()) m.push({t:'Name your product', el:$('product')});
      if (!$('setting').value.trim()) m.push({t:'Name the setting (for example a ward, clinic or home)', el:$('setting')});
    }
    AREAS.forEach(function(a){
      if (a.id !== key) return;
      if (!entries($(a.id).value).length) m.push({t:'Add at least one observation', el:$(a.id)});
      a.rq.forEach(function(r, qi){ if (radio('rt-' + a.id + '-' + qi) === null) m.push({t:'Answer: ' + r[0], el:document.querySelector('input[name="rt-' + a.id + '-' + qi + '"]').closest('.seg')}); });
      if (radio('ev-' + a.id) === null) m.push({t:'Answer: How do you know?', el:document.querySelector('input[name="ev-' + a.id + '"]').closest('.seg')});
    });
    if (key === 'risks'){
      var named = 0;
      for (var k = 1; k <= 5; k++){
        if ($('r' + k).value.trim()){ named++; if (!$('i' + k).value) m.push({t:'Rate the impact of risk ' + k, el:$('i' + k)}); }
      }
      if (!named) m.push({t:'Name at least one top risk', el:$('r1')});
    }
    return m;
  }
  function clearMarks(){ $('vmsg').style.borderColor = ''; $('vmsg').style.background = ''; $('vmsg').style.color = ''; Array.prototype.forEach.call(document.querySelectorAll('#card .invalid'), function(el){ el.classList.remove('invalid'); }); $('vmsg').classList.remove('on'); $('vmsg').innerHTML = ''; }
  function showMissing(m){
    clearMarks();
    m.forEach(function(x){ if (x.el) x.el.classList.add('invalid'); });
    $('vmsg').innerHTML = '<b>Please complete this step to continue:</b><ul>' + m.map(function(x){ return '<li>' + esc(x.t) + '</li>'; }).join('') + '</ul>';
    $('vmsg').classList.add('on');
    var f = m[0] && m[0].el; if (f){ var t = f.matches && f.matches('input,textarea,select') ? f : f.querySelector('input,textarea,select'); if (t) try { t.focus({preventScroll:false}); } catch(e){} }
    track('step-blocked', {step: (cur + 1) + ' ' + steps[cur].getAttribute('data-title')});
  }
  function go(target){
    if (target <= cur){ clearMarks(); show(target, true); return; }
    for (var j = cur; j < target; j++){
      var m = missing(j);
      if (m.length){ if (j !== cur) show(j, true); showMissing(m); return; }
    }
    clearMarks(); show(target, true);
  }
  // clear a mark as soon as the field is fixed
  document.addEventListener('input', function(e){ if (e.target.classList && e.target.classList.contains('invalid')) e.target.classList.remove('invalid'); });
  document.addEventListener('change', function(e){ var sg = e.target.closest && e.target.closest('.seg,.ptypes'); if (sg) sg.classList.remove('invalid'); if (e.target.classList) e.target.classList.remove('invalid'); refreshMsg(); });
  document.addEventListener('input', function(){ refreshMsg(); });
  var rTimer;
  function refreshMsg(){ if (!$('vmsg').classList.contains('on')) return; clearTimeout(rTimer); rTimer = setTimeout(function(){ var m = missing(cur); if (!m.length){ $('vmsg').innerHTML = '<b>All set — continue with Next.</b>'; $('vmsg').style.borderColor = '#5A2BD6'; $('vmsg').style.background = '#F0EBFC'; $('vmsg').style.color = '#3F1DA6'; } else { $('vmsg').innerHTML = '<b>Please complete this step to continue:</b><ul>' + m.map(function(x){ return '<li>' + esc(x.t) + '</li>'; }).join('') + '</ul>'; } }, 350); }

  // ---------- Data ----------
  function autosize(el){ if (el.tagName === 'TEXTAREA' && el.offsetParent !== null){ var min = parseInt(getComputedStyle(el).minHeight) || 0; el.style.height = 'auto'; el.style.height = Math.max(min, el.scrollHeight + 2) + 'px'; } }
  function allTextareas(){ return Array.prototype.slice.call(document.querySelectorAll('textarea')); }
  function radio(name){ var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? parseInt(r.value, 10) : null; }
  function setRadio(name, v){ Array.prototype.forEach.call(document.querySelectorAll('input[name="' + name + '"]'), function(r){ r.checked = (v !== null && v !== undefined && parseInt(r.value, 10) === v); }); }
  function collect(){
    var d = {}; FIELDS.forEach(function(f){ d[f] = $(f).value; });
    d.ptype = curType(); d.team = TEAM.filter(function(t){ return $('team-' + t).checked; });
    d.ratings = {}; d.evidence = {};
    AREAS.forEach(function(a){ d.ratings[a.id] = a.rq.map(function(r, qi){ return radio('rt-' + a.id + '-' + qi); }); d.evidence[a.id] = radio('ev-' + a.id); });
    d.risks = []; for (var k = 1; k <= 5; k++) d.risks.push({r:$('r'+k).value, i:$('i'+k).value, t:$('t'+k).value});
    d.checks = []; for (var c = 1; c <= NCHK; c++) if ($('c'+c).checked) d.checks.push(c);
    return d;
  }
  function apply(d){
    FIELDS.forEach(function(f){ $(f).value = d[f] || ''; });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="ptype"]'), function(r){ r.checked = r.value === d.ptype; });
    TEAM.forEach(function(t){ $('team-' + t).checked = !!(d.team && d.team.indexOf(t) > -1); });
    renderTypeBits();
    AREAS.forEach(function(a){ var rr = (d.ratings && d.ratings[a.id]) || []; a.rq.forEach(function(r, qi){ setRadio('rt-' + a.id + '-' + qi, rr[qi]); }); setRadio('ev-' + a.id, d.evidence ? d.evidence[a.id] : null); });
    for (var k = 1; k <= 5; k++){ var r = (d.risks && d.risks[k-1]) || {}; $('r'+k).value = r.r || ''; $('i'+k).value = r.i || ''; $('t'+k).value = r.t || ''; }
    for (var c = 1; c <= NCHK; c++) $('c'+c).checked = !!(d.checks && d.checks.indexOf(c) > -1);
    syncMirrors(); allTextareas().forEach(autosize);
  }
  var timer;
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(collect())); $('saved').textContent = 'Saved'; } catch(e){ $('saved').textContent = ''; } }
  function queueSave(){ clearTimeout(timer); timer = setTimeout(save, 400); }
  document.addEventListener('input', function(e){ autosize(e.target); queueSave(); if (!startedSent){ startedSent = true; track('tool-started'); } });
  document.addEventListener('change', function(){ queueSave(); });

  var EXAMPLE = {
    product:'StrideAssist (fictional) — gait-training robot', setting:'Inpatient neuro-rehab ward', stage:'Preparing a pilot', mappedby:'Servizions', iter:'1',
    ptype:'rehab', team:['design','eng','clin'],
    users:'• Patients after stroke: fatigue, one-sided weakness, some with aphasia\n• Physiotherapists: run sessions in tight slots, set up and fit the device\n• Nurses: move patients to the gym, not trained on the device\n• Cleaners: disinfect between patients\n• Technicians: maintenance and faults\n• Relatives: watch sessions, ask questions',
    needs:'• Patients want to walk without fear of falling — and without feeling watched\n• Motivation drops after week two when progress slows\n• Therapists need set-up to be fast so the session is therapy, not fitting\n• Relatives want to understand progress in plain words\n• Patients were shown a prototype once; no co-design session yet',
    workflow:'• Sessions cluster in the morning: everyone wants the device at once\n• Fitting the harness takes a large part of a short session\n• No therapy at weekends: device idle, battery drains\n• Between shifts, nobody owns the device\n• If a patient feels unwell mid-session, staff must release the harness fast',
    spaces:'• Therapy gym shared with other activities at the same time\n• Ward corridor used for longer walks; beds and trolleys pass through\n• Doorways to patient rooms narrower than the device\n• No storage near the gym; charging in the corridor blocks the route\n• Afternoon sun causes screen glare',
    infra:'• Weak Wi-Fi in one corner of the gym: session data fails to upload\n• Hospital IT blocks cloud connections without a security review\n• Few power sockets in the gym, already in use\n• Spare harness sizes not stocked on the ward\n• No technician on site in the evening',
    critical:'• Harness fitting: wrong size or loose strap → fall risk\n• Emergency stop: must be reachable from both sides\n• Aphasia: patient can\'t report pain; therapist must watch for signs\n• Low battery: device stops mid-walk\n• Cleaning: disinfectant may damage sensors or screen',
    adoption:'• Only one physio is trained; others avoid the device\n• Set-up feels slower than manual therapy\n• Staff fear blame if a patient gets hurt\n• Training isn\'t repeated for new staff and rotations\n• No clinical champion once the pilot lead leaves',
    org:'• Decision: head of therapy together with hospital procurement\n• Budget: innovation fund covers the pilot, nothing agreed after it\n• IT approval needed before any data leaves the ward\n• Benefit for patients: more walking practice; benefit for staff still unclear\n• Success measure not agreed yet',
    assumptions:'Is the corridor wide enough at shift change? Do night nurses ever move the device? Which disinfectant is used?',
    ratings:{users:[2,2], needs:[1,1], workflow:[1,2], spaces:[1,2], infra:[1,2], critical:[2,1], adoption:[2,1], org:[1,2]},
    evidence:{users:2, needs:1, workflow:1, spaces:2, infra:1, critical:2, adoption:1, org:0},
    risks:[
      {r:'Harness fitted wrongly or loosely', i:'High', t:'Formative test: several physios fit patients of different sizes'},
      {r:'Emergency release too slow', i:'High', t:'Simulated emergency on the ward, timed, with nurses'},
      {r:'Set-up eats therapy time', i:'Medium', t:'Time real set-ups for one week; redesign the fitting steps'},
      {r:'Hospital Wi-Fi and IT block data', i:'Medium', t:'IT and network check with the site before the pilot contract'},
      {r:'Know-how stuck with one person', i:'Medium', t:'Train-the-trainer plan and a quick guide on the device'}
    ],
    checksBy:{users:[1,2], needs:[1,3], workflow:[1,2], spaces:[1,2], infra:[1,3], critical:[1,2], adoption:[1,2], org:[1]}
  };
  EXAMPLE.checks = [];
  AREAS.forEach(function(a, gi){ (EXAMPLE.checksBy[a.id] || []).forEach(function(k){ EXAMPLE.checks.push(gi * 4 + k); }); });

  // ---------- Gate ----------
  function hasAccess(){ try { return localStorage.getItem(ACCESS) === '1'; } catch(e){ return false; } }
  function setLock(){ uem.classList.toggle('locked', !hasAccess()); ['printBtn','downloadBtn'].forEach(function(id){ $(id).classList.toggle('lockd', !hasAccess()); }); }
  setLock();
  function requireAccess(){ if (hasAccess()) return true; go(steps.length - 1); if (cur !== steps.length - 1) return false; setTimeout(function(){ var e = $('l-email'); if (e) e.focus({preventScroll:true}); }, 400); return false; }
  $('lockForm').addEventListener('submit', function(e){
    e.preventDefault();
    var f = e.target, b = $('lockBtn'); $('lockErr').style.display = 'none'; b.disabled = true; b.style.opacity = '.6';
    fetch(f.action, {method:'POST', body:new FormData(f), headers:{'Accept':'application/json'}})
      .then(function(r){ if (!r.ok) throw new Error('fail'); try { localStorage.setItem(ACCESS, '1'); } catch(x){} setLock(); analyse(); track('email-submitted', {type: TYPES[curType()] || 'not set'}); })
      .catch(function(){ $('lockErr').style.display = 'block'; })
      .then(function(){ b.disabled = false; b.style.opacity = ''; });
  });

  // ---------- Toolbar ----------
  $('exampleBtn').addEventListener('click', function(){
    var c0 = collect(), has = FIELDS.some(function(f){ return c0[f]; });
    if (has && !confirm('Replace your entries with the example?')) return;
    apply(EXAMPLE); save(); track('example-loaded'); clearMarks(); show(1, true);
  });
  $('clearBtn').addEventListener('click', function(){
    if (!confirm('Clear all entries?')) return;
    apply({}); clearMarks(); try { localStorage.removeItem(KEY); } catch(e){} $('saved').textContent = 'Cleared'; show(0, true);
  });
  $('printBtn').addEventListener('click', function(){ if (!requireAccess()) return; track('print-pdf'); analyse(); window.print(); });
  window.addEventListener('beforeprint', function(){ analyse(); steps.forEach(function(s){ s.classList.add('on'); }); setTimeout(function(){ allTextareas().forEach(autosize); }, 0); });
  window.addEventListener('afterprint', function(){ show(cur, false); });
  $('downloadBtn').addEventListener('click', function(){
    if (!requireAccess()) return;
    track('download-text');
    var d = collect(), L = [], A = analyse();
    L.push('USE-ENVIRONMENT BLUEPRINT — Servizions', '', 'Type: ' + (TYPES[d.ptype] || '-'), 'Product: ' + d.product, 'Setting: ' + d.setting, 'Stage: ' + d.stage, 'Mapped by: ' + d.mappedby, '');
    L.push.apply(L, ['Blueprint readiness: ' + A.score + '/100 (' + A.level + ')', 'Environment complexity: ' + A.cx + ' — position: ' + A.quad, 'Human-centred design: ' + A.hcd + '/12', '', 'HUMAN-CENTRED DESIGN CHECK (ISO 9241-210 principles)'].concat(A.hcdRows, ['', A.summary, '']));
    AREAS.forEach(function(a, i){
      var p = A.profile[i];
      L.push('0' + (i+1) + ' ' + a.name.toUpperCase() + ' — ' + p.level + ', evidence: ' + p.ev, 'What you found:', d[a.id] || '-', 'What this means: ' + (p.lvlN === null ? 'Not rated.' : INS[a.id][p.lvlN]) + (p.evN !== null ? ' ' + EVTXT[p.evN] : ''), 'Next steps: ' + (p.lvlN === null ? 'Rate this area.' : REC[a.id][p.lvlN].join(' ')), '');
    });
    L.push('TOP 5 RISKS AND WHAT TO TEST NEXT');
    d.risks.forEach(function(r, i){ if (r.r || r.t) L.push((i+1) + '. ' + r.r + (r.i ? ' [' + r.i + ']' : '') + ' — Test: ' + r.t); });
    L.push('', 'Assumptions to check: ' + (d.assumptions || '-'), '', 'Site checklist: ' + d.checks.length + ' of ' + NCHK + ' done', '', 'ACTION PLAN');
    A.next.forEach(function(x, i){ L.push((i+1) + '. ' + x.replace(/<[^>]+>/g, '')); });
    L.push('', 'Method: human-centred design principles (ISO 9241-210), SEIPS work-system model (Holden et al. 2013) and NASSS framework (Greenhalgh et al. 2017). Scoring is a Servizions heuristic.', 'servizions.com');
    var blob = new Blob([L.join('\n')], {type:'text/plain'});
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'use-environment-blueprint.txt';
    document.body.appendChild(a); a.click(); a.remove();
  });

  // ---------- Analysis ----------
  var THEMES = [
    {n:'Connectivity and IT', k:['wi-fi','wifi','network','cloud','upload','server','hospital it','it approval','it department','security','data']},
    {n:'Power and charging', k:['battery','charg','socket','power']},
    {n:'Space and access', k:['door','corridor','lift','elevator','storage','narrow','space','room','floor','turning']},
    {n:'Hygiene and cleaning', k:['clean','disinfect','hygien','infection']},
    {n:'Staff time and workflow', k:['time','slot','peak','shift','handover','weekend','night','workload','busy']},
    {n:'Training and ownership', k:['train','owner','owns','champion','rotation','know-how','knowledge']},
    {n:'Safety and emergencies', k:['emergency','fall','stop','harm','pain','injur','release','unwell']},
    {n:'Trust and acceptance', k:['fear','trust','blame','avoid','worry','worries','reluct','resist']},
    {n:'Budget and decision-making', k:['budget','procure','decision','decide','fund','cost','pays','reimburs']},
    {n:'Patient abilities', k:['fatigue','weakness','aphasia','cognitive','confus','hearing','vision','language','mobility']}
  ];
  function entries(txt){ return (txt || '').split(/\n|•/).map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 2 && !/^[^:]{1,30}:$/.test(s); }); }
  function countIn(txt, words){ var t = ' ' + (txt || '').toLowerCase() + ' ', c = 0; words.forEach(function(w){ var i = 0; while ((i = t.indexOf(w, i)) > -1){ c++; i += w.length; } }); return c; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function trim(x, n){ x = String(x); return x.length > n ? x.slice(0, n - 1) + '…' : x; }


  // ---------- Infographic ----------
  var C = {met:'#5A2BD6', part:'#B9A9FF', no:'#140D4F', na:'#D3D6E0', ink:'#140D4F', ink2:'#3A365F', mute:'#5B6070', rule:'#E1E3E8', soft:'#F1F3F8', tint:'#F0EBFC', dot:'#140D4F'};
  var LVC = ['#B9A9FF', '#5A2BD6', '#140D4F'];
  function xe(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function pol(cx, cy, r, a){ var t = a * Math.PI / 180; return [cx + r * Math.sin(t), cy - r * Math.cos(t)]; }
  function arcPath(cx, cy, r, a0, a1){ var p0 = pol(cx, cy, r, a0), p1 = pol(cx, cy, r, a1); return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1); }
  function seg(cx, cy, r0, r1, a0, a1){ var a = pol(cx, cy, r1, a0), b = pol(cx, cy, r1, a1), c = pol(cx, cy, r0, a1), e = pol(cx, cy, r0, a0), L = a1 - a0 > 180 ? 1 : 0;
    return 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' A' + r1 + ' ' + r1 + ' 0 ' + L + ' 1 ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' L' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ' A' + r0 + ' ' + r0 + ' 0 ' + L + ' 0 ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + ' Z'; }
  function wrap(t, n){ var w = t.split(' '), out = [], line = ''; w.forEach(function(x){ if ((line + ' ' + x).trim().length > n && line){ out.push(line); line = x; } else line = (line + ' ' + x).trim(); }); if (line) out.push(line); return out; }
  function txt(x, y, t, o){ o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 14) + '" font-weight="' + (o.w || 400) + '" fill="' + (o.c || C.ink) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + '>' + xe(t) + '</text>'; }

  function drawInfo(I){
    var W = 1200, H = 730, o = [];
    o.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" font-family="Helvetica, Arial, sans-serif">');
    o.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    // header
    o.push(txt(40, 44, 'USE-ENVIRONMENT BLUEPRINT', {s:13, c:C.mute, ls:1.5, w:700}));
    o.push(txt(40, 80, I.title, {s:28, w:700}));
    o.push(txt(40, 106, I.meta, {s:15, c:C.mute}));
    o.push('<line x1="40" y1="124" x2="1160" y2="124" stroke="' + C.rule + '"/>');

    // panel 1: readiness ring
    o.push(txt(40, 156, 'Blueprint readiness', {s:15, w:700}));
    var rcx = 170, rcy = 280, rr = 92;
    o.push('<circle cx="' + rcx + '" cy="' + rcy + '" r="' + rr + '" fill="none" stroke="' + C.soft + '" stroke-width="22"/>');
    if (I.score > 0) o.push('<path d="' + arcPath(rcx, rcy, rr, 0, Math.min(359.9, I.score * 3.6)) + '" fill="none" stroke="' + C.met + '" stroke-width="22" stroke-linecap="round"><title>Blueprint readiness: ' + I.score + ' of 100</title></path>');
    o.push(txt(rcx, rcy + 14, String(I.score), {s:54, w:700, a:'middle'}));
    o.push(txt(rcx, rcy + 40, 'of 100', {s:14, c:C.mute, a:'middle'}));
    o.push(txt(rcx, rcy + 132, I.level, {s:16, w:700, a:'middle'}));

    // panel 2: complexity + position
    var qx = 380, qy = 176, qw = 340, qh = 200, gp = 4;
    o.push(txt(qx, 156, 'Environment complexity: ' + I.cx, {s:15, w:700}));
    var Q = [['tl', 'Ready to test', 0, 0], ['tr', 'Test step by step', 1, 0], ['bl', 'Do more fieldwork', 0, 1], ['br', 'Research before you pilot', 1, 1]];
    Q.forEach(function(q){
      var x = qx + q[2] * (qw / 2 + gp / 2), y = qy + q[3] * (qh / 2 + gp / 2), on = q[0] === I.qk;
      o.push('<rect x="' + x + '" y="' + y + '" width="' + (qw / 2 - gp / 2) + '" height="' + (qh / 2 - gp / 2) + '" rx="8" fill="' + (on ? C.tint : C.soft) + '"' + (on ? ' stroke="' + C.met + '" stroke-width="1.5"' : '') + '/>');
      o.push(txt(x + 12, y + 24, q[1], {s:13, w:on ? 700 : 400, c:on ? C.ink : C.mute}));
    });
    if (I.cxAvg !== null){
      var dx = qx + 10 + (I.cxAvg / 2) * (qw - 20), dy = qy + qh - 10 - Math.min(I.score, 100) / 100 * (qh - 20);
      o.push('<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="10" fill="' + C.dot + '" stroke="#FFFFFF" stroke-width="3"><title>Your position: ' + xe(I.qname) + '</title></circle>');
    }
    o.push(txt(qx, qy + qh + 22, 'Lower complexity', {s:12, c:C.mute}));
    o.push(txt(qx + qw, qy + qh + 22, 'Higher complexity', {s:12, c:C.mute, a:'end'}));
    o.push('<text x="' + (qx - 10) + '" y="' + (qy + qh / 2) + '" font-size="12" fill="' + C.mute + '" text-anchor="middle" transform="rotate(-90 ' + (qx - 10) + ' ' + (qy + qh / 2) + ')">Readiness →</text>');

    // panel 3: HCD wheel
    var hx = 860, hy = 280, r0 = 64, r1 = 100;
    o.push(txt(770, 156, 'Human-centred design', {s:15, w:700}));
    var SHORT = ['Understand context', 'Involve users', 'Evaluate with users', 'Iterate', 'Whole experience', 'Multidisciplinary team'];
    var SL = {met:'Met', part:'Partly', no:'Not yet', na:'Not rated'};
    I.hcd.forEach(function(stt, i){
      var a0 = i * 60 + 1.5, a1 = (i + 1) * 60 - 1.5;
      o.push('<path d="' + seg(hx, hy, r0, r1, a0, a1) + '" fill="' + C[stt] + '"><title>' + (i + 1) + '. ' + SHORT[i] + ': ' + SL[stt] + '</title></path>');
      var m = pol(hx, hy, (r0 + r1) / 2, (a0 + a1) / 2);
      o.push(txt(m[0].toFixed(1), (m[1] + 5).toFixed(1), String(i + 1), {s:14, w:700, c:(stt === 'na' || stt === 'part') ? C.ink : '#FFFFFF', a:'middle'}));
    });
    o.push(txt(hx, hy + 6, I.hcdPts + '/12', {s:26, w:700, a:'middle'}));
    o.push(txt(hx, hy + 26, 'principles score', {s:11, c:C.mute, a:'middle'}));
    SHORT.forEach(function(n, i){
      var y = 194 + i * 34, stt = I.hcd[i];
      o.push('<rect x="984" y="' + (y - 11) + '" width="12" height="12" rx="3" fill="' + C[stt] + '"/>');
      o.push(txt(1004, y, (i + 1) + '  ' + n, {s:13}));
      o.push(txt(1004, y + 15, SL[stt], {s:11.5, c:C.mute}));
    });

    // row 2: eight areas
    o.push('<line x1="40" y1="430" x2="1160" y2="430" stroke="' + C.rule + '"/>');
    o.push('<rect x="40" y="447" width="4" height="20" rx="2" fill="#140D4F"/>'); o.push(txt(52, 462, 'Eight areas — complexity (bars) and strength of evidence (purple dots)', {s:15, w:700}));
    var n = I.areas.length, gap = 12, tw = (1120 - gap * (n - 1)) / n, ty = 480, th = 196;
    var EVS = ['Assumed', 'Told', 'Observed'];
    I.areas.forEach(function(a, i){
      var x = 40 + i * (tw + gap);
      o.push('<g><title>' + xe(a.name) + ': ' + (a.lvl === null ? 'not rated' : LEVELS[a.lvl]) + ', evidence ' + (a.ev === null ? 'not rated' : EVID[a.ev].toLowerCase()) + '</title>');
      o.push('<rect x="' + x.toFixed(1) + '" y="' + ty + '" width="' + tw.toFixed(1) + '" height="' + th + '" rx="10" fill="#FFFFFF" stroke="' + (a.crit ? C.dot : C.rule) + '" stroke-width="' + (a.crit ? 1.5 : 1) + '"/>');
      wrap(a.name, 14).slice(0, 2).forEach(function(l, li){ o.push(txt((x + 12).toFixed(1), ty + 26 + li * 17, l, {s:13, w:700})); });
      // signal bars
      for (var b = 0; b < 3; b++){
        var bh = 16 + b * 12, bx = x + 12 + b * 18, by = ty + 110 - bh, fill = (a.lvl !== null && b <= a.lvl) ? LVC[a.lvl] : C.soft;
        o.push('<rect x="' + bx.toFixed(1) + '" y="' + by + '" width="12" height="' + bh + '" rx="3" fill="' + fill + '"/>');
      }
      o.push(txt((x + 12).toFixed(1), ty + 132, a.lvl === null ? 'Not rated' : LEVELS[a.lvl], {s:12.5, w:700, c:C.ink2}));
      o.push('<line x1="' + (x + 12).toFixed(1) + '" y1="' + (ty + 146) + '" x2="' + (x + tw - 12).toFixed(1) + '" y2="' + (ty + 146) + '" stroke="' + C.rule + '"/>');
      for (var q = 0; q < 3; q++){ var on2 = a.ev !== null && q <= a.ev; o.push('<circle cx="' + (x + 18 + q * 16).toFixed(1) + '" cy="' + (ty + 163) + '" r="5.5" fill="' + (on2 ? '#140D4F' : '#FFFFFF') + '" stroke="#140D4F" stroke-width="1.5"/>'); }
      o.push(txt((x + 12).toFixed(1), ty + 182, 'Evidence: ' + (a.ev === null ? '–' : EVS[a.ev]), {s:11.5, c:C.mute}));
      o.push('</g>');
    });
    // legend + footer
    var ly = 700;
    [['Simple', LVC[0]], ['Complicated', LVC[1]], ['Complex', LVC[2]]].forEach(function(L, i){ var x = 40 + i * 130; o.push('<rect x="' + x + '" y="' + (ly - 11) + '" width="12" height="12" rx="3" fill="' + L[1] + '"/>'); o.push(txt(x + 18, ly, L[0], {s:12, c:C.ink2})); });
    o.push(txt(1160, ly, 'servizions.com · Human-centred design (ISO 9241-210 principles), SEIPS and NASSS', {s:12, c:C.mute, a:'end'}));
    o.push('</svg>');
    $('infoSvg').innerHTML = o.join('');
  }
  $('infoPng').addEventListener('click', function(){
    var svg = $('infoSvg').querySelector('svg'); if (!svg) return; track('download-infographic');
    var data = new XMLSerializer().serializeToString(svg);
    var img = new Image(), url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
    img.onload = function(){
      var cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1460;
      var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, 2400, 1460);
      cv.toBlob(function(b){ var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'use-environment-blueprint.png'; document.body.appendChild(a); a.click(); a.remove(); }, 'image/png');
    };
    img.src = url;
  });


  var INS = {
    users:['A small, consistent user group. You can design closely around their skills and limits — but check that no secondary group (cleaners, porters, relatives) has been overlooked.',
      'Several groups with some differences in ability. Design for the most constrained user in each critical task, and make roles clear: who sets up, who operates, who monitors.',
      'Many groups with very varied abilities and needs — a major source of use errors and non-adoption. Prioritise the groups involved in critical tasks and design for the widest range of ability, not the average user.'],
    needs:['Needs are well understood and users have shaped the product. Keep this up: revisit needs whenever the product moves into a new setting.',
      'Needs are partly understood or users have mainly been consulted. The risk is a product that works but is not wanted: confirm what each group values and fears before the design is fixed.',
      'Needs are not yet understood and users have not shaped the product — the strongest early warning sign for non-adoption. Observe and talk to users before investing further in features.'],
    workflow:['The product fits today’s routine and the work is predictable. Integration risk is low — protect it by keeping set-up and handover simple.',
      'The product changes routines or the work is only partly predictable. Expect friction at peaks, handovers and nights. Design for the busiest moment, not the quiet one.',
      'A new routine is needed in unpredictable work, so workflow fit is likely to decide adoption. Map the real workflow step by step and shape the product around it — not the other way round.'],
    spaces:['One known space with few constraints. Physical fit is unlikely to block you — confirm storage, charging and cleaning.',
      'Some variety or constraints in space, access or hygiene. Measure everywhere the product goes, including corridors, lifts and storage, with people and equipment in place.',
      'Many or changing spaces with strong constraints — the environment itself may block use. Design for the most constrained space and test in it early.'],
    infra:['The product is largely standalone with clear support. Keep dependencies low as features grow.',
      'The product depends on one or two systems, or support is only partly clear. Check connectivity, IT rules and out-of-hours support before the pilot is agreed.',
      'Several system dependencies and no clear support — integration and support are likely to stall the pilot. Agree responsibilities with IT and the service team early.'],
    critical:['Few critical tasks and limited consequences. Still list the tasks that must be right every time and check them with users.',
      'Some critical tasks with moderate consequences. Focus user testing on these tasks and on realistic interruptions.',
      'Many critical tasks or possible harm. These moments need the most careful design and testing: name each critical task, the possible use errors, and how the design prevents or catches them.'],
    adoption:['The product saves work and staff are positive — a strong basis. Find a champion who can carry this into the pilot.',
      'Workload or attitudes are mixed. Adoption will depend on a visible benefit for staff, good training and a champion.',
      'The product adds work or staff are sceptical, so people may stop using it after the pilot. Reduce effort, make the benefit visible to staff, and address fears openly.'],
    org:['Decision-making, ownership and value are clear. Keep the success measure visible to buyers and users.',
      'Ownership or value is only partly clear, so a good pilot can still end without a purchase. Clarify who decides, who pays and how success will be measured.',
      'Ownership and value are unclear — a common reason why successful pilots never scale. Agree the decision maker, the budget after the pilot and the success measures before you start.']
  };
  var REC = {
    users:[['Confirm the user list with a night-shift visit.','Write one short profile per group: goals, limits, environment.'],
      ['Map who does what with the product, step by step, per group.','Test the critical tasks with the least experienced group.'],
      ['Write a profile for each group, including limits and stress points.','Run formative tests with at least the two most different groups.','Design training and interfaces per role, not one for all.']],
    needs:[['Re-check needs in each new setting.','Keep a log of what users told you and what you changed.'],
      ['Run a co-design session on the riskiest tasks.','Ask each group what would make them feel unsafe, embarrassed or ignored.'],
      ['Interview and observe at least one person from every user group.','Show a rough prototype early and record reactions.','Pause feature work until the core needs are clear.']],
    workflow:[['Time set-up and handover once more on a busy day.'],
      ['Shadow a peak period and a night shift.','Define who owns the product at each handover.'],
      ['Draw the current and the future workflow together with staff.','Introduce one workflow change at a time.','Plan the emergency procedure step by step.']],
    spaces:[['Confirm storage, charging and the cleaning routine.'],
      ['Measure doorways, corridors and working space with equipment in place.','Check light, noise and hygiene at different times of day.'],
      ['List every space the product enters and rank them by constraint.','Test in the most constrained space first.','Agree with cleaning and infection-control staff how the product is cleaned.']],
    infra:[['Write down who supports the product, day and night.'],
      ['Test connectivity exactly where the product is used.','Ask IT what approval involves and how long it takes.'],
      ['Map every system the product touches and who owns it.','Agree a support and escalation plan with IT and the service team.','Plan an offline or fallback mode.']],
    critical:[['List the tasks that must be right every time.'],
      ['Test the critical tasks with real users under realistic interruptions.','Check what happens when the product is paused or restarted.'],
      ['List every critical task and its possible use errors.','Run formative tests on each critical task with representative users.','Design a safe response for “it stops mid-task”.']],
    adoption:[['Name a clinical champion.','Plan refresher training for new staff.'],
      ['Ask each group what they gain and what it costs them.','Name a champion and plan training for rotations.'],
      ['Remove one source of extra work before the pilot.','Discuss fears — blame, replacement, safety — openly with staff.','Measure workload before and during the pilot.']],
    org:[['Share early results with the decision maker.'],
      ['Identify the decision maker and the budget owner.','Agree one or two success measures.'],
      ['Map who decides, who pays, who owns and who gains.','Agree budget and success measures for after the pilot — before it starts.','Clarify IT and procurement steps and timelines.']]
  };
  var EVTXT = ['Mostly assumed — treat this reading as a hypothesis and observe on site before you rely on it.',
    'Based on what staff or users told you — confirm the most important points by observing on site.',
    'Based on direct observation — a strong basis for decisions.'];

  function analyse(){
    var d = collect();
    var prod = d.product.trim(), set = d.setting.trim();
    $('rTitle').textContent = prod || 'Your product';
    $('rMeta').textContent = [TYPES[d.ptype] || '', set, d.stage, d.mappedby.trim() ? 'Mapped by ' + d.mappedby.trim() : ''].filter(Boolean).join(' · ');

    // per area
    var covPts = 0, evSum = 0, evN = 0, weak = [], missing = [], tiles = '', prof = '', profile = [], cxVals = [], unknownComplex = [];
    AREAS.forEach(function(a){
      var ents = entries(d[a.id]), nE = ents.length, ticks = 0;
      for (var c = a.g*4+1; c <= a.g*4+4; c++) if (d.checks.indexOf(c) > -1) ticks++;
      covPts += Math.min(1, nE / 4);
      var st = nE >= 3 ? 'good' : (nE >= 1 ? 'thin' : 'missing');
      if (st === 'thin') weak.push(a.name); if (st === 'missing') missing.push(a.name);
      var rr = d.ratings[a.id].filter(function(v){ return v !== null; });
      var cxv = rr.length ? rr.reduce(function(x, y){ return x + y; }, 0) / rr.length : null;
      var lvl = cxv === null ? null : (cxv < 0.75 ? 0 : cxv < 1.75 ? 1 : 2);
      if (cxv !== null) cxVals.push(cxv);
      var ev = d.evidence[a.id];
      if (ev !== null){ evSum += ev; evN++; }
      if (lvl === 2 && (ev === null || ev === 0)) unknownComplex.push(a.name);
      profile.push({name:a.name, level: lvl === null ? 'Not rated' : LEVELS[lvl], ev: ev === null ? 'Not rated' : EVID[ev], lvlN:lvl, evN:ev});
      prof += '<div class="prow"><span class="nm">' + a.name + '<small>' + a.lens + '</small></span><span class="lv">' +
        LEVELS.map(function(L, li){ return '<span class="s' + li + (lvl === li ? ' on' : '') + '">' + L + '</span>'; }).join('') + '</span>' +
        '<span class="evb ' + (ev === null ? 'en' : 'e' + ev) + '">' + (ev === null ? 'Evidence not rated' : EVID[ev]) + '</span></div>';
      var ansHtml = a.rq.map(function(r, qi){ var v = d.ratings[a.id][qi]; return '<div class="rt"><span>' + esc(r[0]) + '</span><b>' + (v === null ? '–' : esc(r[1][v])) + '</b></div>'; }).join('');
      var ckHtml = a.checks.map(function(c, ci2){ var done = d.checks.indexOf(a.g * 4 + ci2 + 1) > -1; return '<li><span class="' + (done ? 'y' : 'o') + '">' + (done ? '✓' : '○') + '</span><span>' + esc(c) + '</span></li>'; }).join('');
      var tnote = (a.notes && a.notes[d.ptype]) || '';
      tiles += '<article class="ad">' +
        '<div class="ad-h"><div><div class="t"><span class="n">AREA 0' + (a.g + 1) + '</span><b>' + a.name + '</b></div><small>' + a.lens + '</small></div>' +
        '<div class="tags"><span class="tag">' + (lvl === null ? 'Not rated' : LEVELS[lvl]) + '</span><span class="tag">' + (ev === null ? 'Evidence not rated' : EVID[ev]) + '</span><span class="tag">' + nE + ' observation' + (nE === 1 ? '' : 's') + ' · ' + ticks + '/4 checks</span></div></div>' +
        '<div class="ad-b"><div class="ad-c"><h6>What you found</h6>' +
          (nE ? '<ul>' + ents.map(function(e){ return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>' : '<p class="empty">Nothing mapped yet — this area is a blind spot.</p>') +
          '<h6>Your ratings</h6>' + ansHtml +
          '<h6>Site checks</h6><ul class="ck">' + ckHtml + '</ul></div>' +
        '<div class="ad-c"><h6>What this means</h6><p class="mean">' + (lvl === null ? 'Not rated yet — rate this area to get a reading.' : INS[a.id][lvl]) + '</p>' +
          (ev !== null ? '<p class="evs">' + EVTXT[ev] + '</p>' : '') +
          (tnote ? '<p class="tn">' + esc(tnote) + '</p>' : '') +
          '<h6>Recommended next steps</h6><ol>' + (lvl === null ? '<li>Rate the two questions for this area.</li>' : REC[a.id][lvl].map(function(r){ return '<li>' + esc(r) + '</li>'; }).join('')) +
          (ev === 0 ? '<li>Observe this area on site to replace assumptions with evidence.</li>' : '') +
          (nE < 3 ? '<li>Add at least ' + (3 - nE) + ' more observed fact' + (3 - nE === 1 ? '' : 's') + '.</li>' : '') + '</ol></div></div>' +
        '</article>';
    });
    $('rProfile').innerHTML = prof; $('rAreas').innerHTML = tiles;

    // complexity
    var complexN = profile.filter(function(p){ return p.lvlN === 2; }).length;
    var cxAvg = cxVals.length ? cxVals.reduce(function(x, y){ return x + y; }, 0) / cxVals.length : null;
    var cx = cxAvg === null ? 'Not rated' : (complexN >= 3 ? 'High' : (complexN === 0 && cxAvg < 0.8 ? 'Low' : 'Moderate'));
    $('cxLevel').textContent = cx; $('cxLevel').className = 'big ' + cx.replace(' ', '');

    // risks
    var risks = d.risks.filter(function(r){ return r.r.trim(); }), hi = 0, untested = [];
    var order = {High:0, Medium:1, Low:2, '':3};
    var sorted = risks.slice().sort(function(x, y){ return order[x.i] - order[y.i]; });
    sorted.forEach(function(r){ if (r.i === 'High') hi++; if (!r.t.trim()) untested.push(r.r.trim()); });
    $('rRisks').innerHTML = sorted.length ? sorted.map(function(r){
      return '<div class="rk"><span class="imp ' + (r.i || 'None') + '">' + (r.i || 'Not rated') + '</span><span>' + esc(r.r.trim()) +
        (r.t.trim() ? '<span class="t">Test: ' + esc(r.t.trim()) + '</span>' : '<span class="t miss">No test planned yet</span>') + '</span></div>';
    }).join('') : '<div class="bl">No top risks named yet. Go back and pick the five that matter most.</div>';

    // themes, blind spots
    var mapText = AREAS.map(function(a){ return d[a.id]; }).join('\n') + '\n' + d.assumptions;
    var riskText = d.risks.map(function(r){ return r.r + ' ' + r.t; }).join('\n');
    var found = THEMES.map(function(t){ return {n:t.n, m:countIn(mapText, t.k), r:countIn(riskText, t.k)}; }).filter(function(t){ return t.m > 0; }).sort(function(a, b){ return b.m - a.m; });
    var blind = found.filter(function(t){ return t.m >= 2 && t.r === 0; }).slice(0, 2);
    var open = [], ci = 0;
    AREAS.forEach(function(a){ a.checks.forEach(function(c){ ci++; if (d.checks.indexOf(ci) < 0) open.push({a:a.name, c:c}); }); });
    var bl = [];
    unknownComplex.forEach(function(nm){ bl.push('<div class="bl hot"><b>' + nm + '</b> is rated complex but rests mainly on assumptions.<small>High uncertainty: observe this on site before you rely on it.</small></div>'); });
    blind.forEach(function(t){ bl.push('<div class="bl"><b>' + t.n + '</b> comes up ' + t.m + ' times in your blueprint but is not in your top risks.<small>Check whether it belongs in your top 5.</small></div>'); });
    missing.concat(weak).slice(0, 2).forEach(function(nm){ bl.push('<div class="bl"><b>' + nm + '</b> is ' + (missing.indexOf(nm) > -1 ? 'still empty' : 'thinly mapped') + '.<small>Aim for at least three observed facts.</small></div>'); });
    var unrated = profile.filter(function(p){ return p.lvlN === null; }).map(function(p){ return p.name; });
    if (unrated.length) bl.push('<div class="bl"><b>' + unrated.length + ' area' + (unrated.length === 1 ? '' : 's') + ' not rated</b><small>' + unrated.join(', ') + '</small></div>');
    if (open.length) bl.push('<div class="bl"><b>' + open.length + ' site checks still open</b>, for example:<small>' + open.slice(0, 3).map(function(o){ return esc(o.c) + ' (' + o.a + ')'; }).join('<br>') + '</small></div>');
    $('rBlind').innerHTML = bl.length ? bl.join('') : '<div class="bl">No obvious blind spots. Keep re-mapping after each pilot week.</div>';

    var tested = risks.filter(function(r){ return r.t.trim(); }).length;
    // human-centred design check (ISO 9241-210 principles)
    var P = function(id){ return profile[AREAS.map(function(a){ return a.id; }).indexOf(id)]; };
    var cnt = function(id){ return entries(d[id]).length; };
    var st = function(x){ return x === 2 ? 'met' : x === 1 ? 'part' : x === 0 ? 'no' : 'na'; };
    var lab = {met:'Met', part:'Partly', no:'Not yet', na:'Not rated'};
    var ctx = ['users','workflow','spaces'];
    var ctxGood = ctx.every(function(id){ return cnt(id) >= 3 && P(id).evN !== null && P(id).evN >= 1; });
    var ctxAny = ctx.some(function(id){ return cnt(id) > 0; });
    var inv = d.ratings.needs[1];
    var needU = d.ratings.needs[0];
    var it = d.iter === '' ? null : parseInt(d.iter, 10);
    var hasClin = d.team.indexOf('clin') > -1, hasUsers = d.team.indexOf('users') > -1;
    var H = [
      ['Based on an explicit understanding of users, tasks and environments', 'People, tasks and environment mapped from evidence', ctxGood ? 2 : ctxAny ? 1 : 0],
      ['Users are involved throughout design and development', 'From your rating of user involvement', inv === null ? null : 2 - inv],
      ['Driven and refined by user-centred evaluation', 'Top risks with a planned test', tested >= 3 ? 2 : tested >= 1 ? 1 : 0],
      ['The process is iterative', 'Design iterations tested with users', it],
      ['Addresses the whole user experience', 'Needs and experience mapped and understood', (cnt('needs') >= 3 && needU !== null && needU <= 1) ? 2 : cnt('needs') > 0 ? 1 : 0],
      ['Multidisciplinary skills and perspectives', 'Team: ' + (d.team.length ? d.team.length + ' disciplines' : 'not stated'), (d.team.length >= 4 && hasClin && hasUsers) ? 2 : d.team.length >= 2 ? 1 : (d.team.length ? 0 : null)]
    ];
    var hPts = 0, hMet = 0, hPart = 0, hNo = [];
    $('rHcd').innerHTML = H.map(function(h, i){ var c = st(h[2]); if (c === 'met'){ hPts += 2; hMet++; } else if (c === 'part'){ hPts += 1; hPart++; hNo.push(i); } else hNo.push(i);
      return '<div class="hrow"><span class="n">' + (i + 1) + '</span><span>' + h[0] + '<small>' + esc(h[1]) + '</small></span><span class="hst ' + c + '">' + lab[c] + '</span></div>'; }).join('');
    $('hcdScore').innerHTML = '<b>' + hPts + ' / 12</b> human-centred design · ' + hMet + ' principle' + (hMet === 1 ? '' : 's') + ' met, ' + hPart + ' partly';

    // readiness
    var checks = d.checks.length;
    var sc = {cov:Math.round(covPts / AREAS.length * 25), ev:Math.round((evSum / (2 * AREAS.length)) * 25), fld:Math.round(checks / NCHK * 15), rsk:Math.round(Math.min(tested, 5) / 5 * 25), ass:(entries(d.assumptions).length ? 10 : 0)};
    var score = sc.cov + sc.ev + sc.fld + sc.rsk + sc.ass;
    var level = score === 0 ? 'Not started' : score < 40 ? 'Early picture' : score < 65 ? 'Developing picture' : score < 85 ? 'Solid picture' : 'Strong picture';
    $('aScore').textContent = score; $('aLevel').textContent = level;
    $('aSubs').innerHTML = [['Areas mapped', sc.cov, 25], ['Strength of evidence', sc.ev, 25], ['Site checks done', sc.fld, 15], ['Risks with a test', sc.rsk, 25], ['Assumptions named', sc.ass, 10]].map(function(x){
      return '<div class="sub"><span>' + x[0] + '</span><span>' + x[1] + '/' + x[2] + '</span><span class="sb"><i style="width:' + Math.round(x[1] / x[2] * 100) + '%"></i></span></div>';
    }).join('');

    // quadrant
    var hiKnow = score >= 60, hiCx = cxAvg !== null && cxAvg >= 1;
    var qk = (hiKnow ? 't' : 'b') + (hiCx ? 'r' : 'l');
    var qNames = {tl:'Ready to test', tr:'Test step by step', bl:'Do more fieldwork', br:'Research before you pilot'};
    Array.prototype.forEach.call($('quad').querySelectorAll('[data-q]'), function(el){ el.classList.toggle('on', cxAvg !== null && el.getAttribute('data-q') === qk); });
    var dot = $('qDot');
    if (cxAvg === null){ dot.style.display = 'none'; }
    else { dot.style.display = 'block'; dot.style.left = (8 + cxAvg / 2 * 84) + '%'; dot.style.bottom = (8 + Math.min(score, 100) / 100 * 84) + '%'; }

    // summary
    var s = [];
    if (score === 0) $('aSummary').innerHTML = 'Start filling in the blueprint — your summary appears here.';
    else {
      var good = AREAS.length - weak.length - missing.length;
      s.push('Your blueprint of <b>' + (prod ? esc(prod) : 'your product') + '</b>' + (set ? ' in <b>' + esc(set) + '</b>' : '') + ' covers <b>' + good + ' of ' + AREAS.length + ' areas</b> well' + (missing.length ? '; ' + missing.join(', ') + ' ' + (missing.length === 1 ? 'is' : 'are') + ' still empty' : '') + '.');
      if (cxAvg !== null) s.push('The environment looks <b>' + cx.toLowerCase() + ' in complexity</b>' + (complexN ? ', with ' + complexN + ' area' + (complexN === 1 ? '' : 's') + ' rated complex (' + profile.filter(function(p){ return p.lvlN === 2; }).map(function(p){ return p.name.toLowerCase(); }).join(', ') + ')' : '') + '.');
      if (evN) { var weakEv = profile.filter(function(p){ return p.evN === 0; }).map(function(p){ return p.name.toLowerCase(); }); if (weakEv.length) s.push('Your picture of ' + weakEv.join(', ') + ' rests mainly on assumptions.'); }
      if (risks.length) s.push('You named ' + risks.length + ' top risk' + (risks.length === 1 ? '' : 's') + (hi ? ', <b>' + hi + ' high-impact</b>' : '') + (untested.length ? ' — ' + untested.length + ' still without a test' : ', each with a test') + '.');
      s.push('Against the six principles of human-centred design, <b>' + hMet + ' ' + (hMet === 1 ? 'is' : 'are') + ' met</b> and ' + hPart + ' partly met.');
      if (cxAvg !== null) s.push('Recommended approach: <b>' + qNames[qk].toLowerCase() + '</b>.');
      $('aSummary').innerHTML = s.join(' ');
    }

    // action plan
    var now = [], pre = [], dur = [];
    unknownComplex.slice(0, 2).forEach(function(nm){ now.push('Observe <b>' + nm.toLowerCase() + '</b> on site — it is complex and mostly assumed.'); });
    missing.concat(weak).slice(0, 2).forEach(function(nm){ now.push('Add observed facts to <b>' + nm.toLowerCase() + '</b>.'); });
    if (open.length) now.push('Complete the ' + open.length + ' open site checks.');
    if (entries(d.assumptions).length) now.push('Check your assumptions on site: ' + trim(esc(d.assumptions.trim()), 100));
    else now.push('Write down what you are assuming about the site, then check each point.');
    sorted.filter(function(r){ return r.i === 'High'; }).forEach(function(r){ pre.push((r.t.trim() ? '<b>' + esc(r.t.trim()) + '</b>' : 'Plan a test') + ' — for “' + esc(r.r.trim()) + '”.'); });
    untested.forEach(function(r){ if (!sorted.some(function(x){ return x.r.trim() === r && x.i === 'High'; })) pre.push('Plan a test for “' + esc(r) + '”.'); });
    var orgP = profile[AREAS.length - 1];
    if (orgP && (orgP.lvlN === 2 || orgP.evN === 0)) pre.push('Agree who decides, pays and owns the product after the pilot — and how success will be measured.');
    if (inv === null || inv >= 1) pre.push('Run a co-design session with patients and staff on the riskiest tasks — not only a demo.');
    if (it === null || it === 0) pre.push('Test at least one more design iteration with real users before the pilot.');
    if (!(hasClin && hasUsers)) now.push('Bring ' + (!hasClin && !hasUsers ? 'a clinician and a patient or end user' : !hasClin ? 'a clinician' : 'a patient or end user') + ' into your next blueprint review.');
    if (blind.length) pre.push('Decide whether <b>' + blind[0].n.toLowerCase() + '</b> should be one of your top 5 risks.');
    if (!pre.length) pre.push('Run one small test with real staff in the real setting.');
    dur.push('Re-run this blueprint after the first pilot week and compare.');
    if (complexN) dur.push('Track the complex areas closely — complexity tends to grow, not shrink, as you scale.');
    if (hi) dur.push('Review the ' + hi + ' high-impact risk' + (hi === 1 ? '' : 's') + ' with the people who use the device daily.');
    dur.push('Share the blueprint with product, engineering and clinical leads.');
    var col = function(t, list, cls){ return '<div class="ph' + (cls ? ' ' + cls : '') + '"><h5>' + t + '</h5><ol>' + list.slice(0, 4).map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol></div>'; };
    $('rPlan').innerHTML = col('This week', now, 'now') + col('Before the pilot', pre) + col('During the pilot', dur);

    drawInfo({title: prod || 'Your product', meta: $('rMeta').textContent, score:score, level:level, cx:cx, cxAvg:cxAvg, qk:qk, qname:(cxAvg === null ? '' : qNames[qk]),
      hcd: H.map(function(h){ return st(h[2]); }), hcdPts:hPts,
      areas: AREAS.map(function(a, i){ return {name:a.name, crit:!!a.crit, lvl:profile[i].lvlN, ev:profile[i].evN}; })});
    var next = now.slice(0, 4).map(function(x){ return 'This week: ' + x; }).concat(pre.slice(0, 4).map(function(x){ return 'Before the pilot: ' + x; }), dur.slice(0, 4).map(function(x){ return 'During the pilot: ' + x; }));
    return {hcd:hPts, hcdMet:hMet, hcdRows:H.map(function(h){ return h[0] + ': ' + lab[st(h[2])]; }), score:score, level:level, cx:cx, quad:(cxAvg === null ? 'not rated' : qNames[qk]), profile:profile, summary:$('aSummary').textContent, next:next};
  }

  // ---------- Load ----------
  try { var sv = localStorage.getItem(KEY); if (sv) apply(JSON.parse(sv)); } catch(e){}
  var startAt = 0; try { startAt = parseInt(localStorage.getItem(KEY + '-step') || '0', 10) || 0; } catch(e){}
  show(startAt, false);

  // ---------- Full screen (optional) ----------
  var fsBtn = $('fsBtn');
  function setFull(on){
    uem.classList.toggle('full', on); document.body.classList.toggle('uem-full', on);
    fsBtn.textContent = on ? '✕ Exit full screen' : '⤢ Full screen'; fsBtn.setAttribute('aria-pressed', String(on));
    if (!on && uem.scrollIntoView) uem.scrollIntoView({block:'start'});
  }
  fsBtn.addEventListener('click', function(){ var on = !uem.classList.contains('full'); setFull(on); if (on) track('fullscreen'); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && uem.classList.contains('full')) setFull(false); });
})();
