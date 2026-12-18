(() => {
  'use strict';
  const plan=document.querySelector('.plan-studio');
  if(plan && 'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)plan.classList.toggle('is-playing',entry.isIntersecting && entry.intersectionRatio>=.38);
    },{threshold:.38});
    observer.observe(plan);
  }
  const data = globalThis.MARATHON;
  const calendar = document.getElementById('calendar');
  const panel = document.getElementById('day');
  const enroll = document.getElementById('enroll');
  const dialog = document.getElementById('registration');
  const glowCaption = document.getElementById('glow-caption');
  const create = (tag,className,value) => {
    const node = document.createElement(tag);
    if(className) node.className = className;
    if(value != null) node.textContent = value;
    return node;
  };
  const safe = (value) => {
    try {const u=new URL(value);return u.protocol==='https:' && !u.username && !u.password ? u.href : null;} catch{return null;}
  };
  const signup = safe(data.registrationUrl);
  if(signup) enroll.href=signup;
  else enroll.addEventListener('click',e=>{e.preventDefault(); if(!dialog.open) dialog.showModal();});
  const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const grid = create('div','cal-grid');
  ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].forEach(s=>grid.append(create('div','dow',s)));
  for(let n=28;n<=31;n++) { const cell=create('div','empty',n);cell.setAttribute('aria-hidden','true');grid.append(cell);}
  const buttons = new Map();
  const eventBody = (event) => {
    const body=create('div','webinar-detail');
    body.append(create('p','webinar-hook',event.hook || event.desc));
    if(event.topics?.length){
      body.append(create('p','webinar-label','Что разберём'));
      const topics=create('ul','webinar-topics');
      event.topics.forEach(t=>topics.append(create('li',null,t)));
      body.append(topics);
    }
    if(event.bonuses?.length){
      const gift=create('div','webinar-gift');
      gift.append(create('p','webinar-label','Бонусы к эфиру'));
      const gifts=create('ul','webinar-gift-list');
      event.bonuses.forEach(t=>gifts.append(create('li',null,t)));
      gift.append(gifts);
      body.append(gift);
    }
    return body;
  };
  const agenda = document.getElementById('agenda-list');
  for(const d of data.days){
    const row=create('li','agenda-day'+(d.n===1?' agenda-start':''));
    const heading=create('h3','agenda-date',d.n+' января');
    if(d.n===1)heading.append(create('span','start-label','Старт марафона'));
    const content=create('div','agenda-content');
    if(d.events.length){
      const events=create('ul','agenda-events');
      for(const event of d.events){
        const li=create('li','agenda-event');
        const details=create('details','agenda-talk');
        const header=create('summary','agenda-summary');
        const name=create('span','agenda-name');
        name.append(create('strong',null,event.name));
        if(event.bonuses?.length)name.append(create('span','agenda-gift-tag',event.bonuses.length+' бонуса'));
        header.append(name);
        if(event.slots?.length)header.append(create('span','agenda-time',event.slots.join(' и ')+' МСК'));
        const affordance=create('span','agenda-affordance','Смотреть программу');
        header.append(affordance);
        details.addEventListener('toggle',()=>{affordance.textContent=details.open?'Свернуть программу':'Смотреть программу';});
        details.append(header,eventBody(event));
        li.append(details);events.append(li);
      }
      content.append(events);
    }
    if(d.note)content.append(create('p','agenda-note',d.note));
    const skill=create('p','agenda-skill');
    skill.append(create('span',null,d.final?'Финальное задание: ':'Скилл дня: '),document.createTextNode(d.skill));
    content.append(skill);row.append(heading,content);agenda.append(row);
  }
  function show(n){
    const d=data.days.find(x=>x.n===n);
    if(!d)return;
    glowCaption.textContent = 'День '+String(n).padStart(2,'0')+' / 10';
    for(const [number,button] of buttons)button.setAttribute('aria-pressed',String(number===n));
    const head=create('div','day-head');
    head.append(create('h3',null,d.n+' января'),create('span','day-count','День '+d.n+' из 10'));
    const skill=create('article','skill');
    skill.append(create('p','eyebrow',d.final?'Финальное задание':'Скилл дня'),create('h4',null,d.skill),create('p',null,d.desc));
    const section=create('div','event-section');
    if(d.events.length)section.append(create('h4',null,'Эфиры дня'));
    const list=create('div','event-list');
    for(const event of d.events){
      const article=create('article','event');
      const times=create('div','slot-list');
      for(const slot of event.slots || []){
        const label=/^[0-2]\d:[0-5]\d$/.test(slot) ? slot+' МСК' : slot;
        times.append(create('span','slot',label));
      }
      if(times.childElementCount)article.append(times);
      article.append(create('h4',null,event.name),eventBody(event));
      const viewer=safe(event.joinUrl);
      if(event.live===true && viewer){const a=create('a','cta','Войти на эфир');a.href=viewer;article.append(a);}
      list.append(article);
    }
    if(d.events.length)section.append(list);
    if(d.note)section.append(create('p','note',d.note));
    panel.replaceChildren(head,skill,section);
  }
  for(const d of data.days) {
    const b=create('button','date'+(d.events.length || d.n===9?' has-event':'')+(d.n===1?' date-start':''));
    b.type='button'; b.setAttribute('aria-controls','day');b.setAttribute('aria-label',d.n+' января: '+d.short);
    if(now==='2027-01-'+String(d.n).padStart(2,'0'))b.setAttribute('aria-current','date');
    b.append(create('strong',null,d.n));
    for(const title of d.events.length?d.events.map(e=>e.name):[d.short]) b.append(create('span','date-title',title));
    b.addEventListener('click',()=>{show(d.n);history.replaceState(null,'','#day-'+d.n);});
    b.addEventListener('keydown',e=>{const stride=matchMedia('(max-width: 700px)').matches?2:7;const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-stride,ArrowDown:stride}[e.key]; if(!delta)return;const next=buttons.get(d.n+delta);if(next){e.preventDefault();next.focus();next.click();}});
    grid.append(b);buttons.set(d.n,b);
  }
  calendar.replaceChildren(grid);
  const fromHash=/^#day-(10|[1-9])$/.exec(location.hash);
  const today=now.startsWith('2027-01-') ? Number(now.slice(-2)) : 0;
  show(fromHash?Number(fromHash[1]):buttons.has(today)?today:1);
})();
