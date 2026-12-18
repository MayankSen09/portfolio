(() => {
  'use strict';
  const $ = (s,within=document) => within.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const header = $('#header'),links = all('#main-nav a'),nav=$('#main-nav'), menu=$('#menu');
  const sections=links.map(link=>$(link.hash));
  function toggleNav(show){
    nav.classList.toggle('show',show);
    menu.setAttribute('aria-expanded',String(show));
    menu.setAttribute('aria-label',show?'Close menu':'Open menu');
  }
  menu.addEventListener('click',()=>toggleNav(!nav.classList.contains('show')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleNav(false)});
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape'&&nav.classList.contains('show')){toggleNav(false);menu.focus()}
  });
  header.addEventListener('focusout',event=>{
    if(event.relatedTarget&&!header.contains(event.relatedTarget)) toggleNav(false);
  });
  let current = 0;
  function updateNav(){
    header.classList.toggle('solid',scrollY>35);
    let i = sections.findLastIndex(section=>section.getBoundingClientRect().top<innerHeight*.33);
    if(scrollY + innerHeight >= document.documentElement.scrollHeight - 4) i=-1;
    if (i!==current){
      links.forEach((link,index)=>index===i ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
      current=i;
    }
  }
  window.addEventListener('resize',()=>{if(innerWidth>760)toggleNav(false);updateNav()});
  window.addEventListener('scroll',updateNav,{passive:true});
  updateNav();

  // Small points of light are separate from the static painting.
  function light(layer,x,y,d,s,delay){
    const point = document.createElement('i');
    if(layer==='.sky') point.className='sparkle';
    point.style.left=x+'%';
    point.style.top=y+'%';
    point.style.setProperty('--dim',d+'px');
    point.style.setProperty('--speed',s+'s');
    point.style.setProperty('--delay',-delay+'s');
    $(layer).append(point);
  }
  [[5,19,9],[23,21,6],[32,12,9],[39,16,6],[51,8,8],[60,20,11],[14,13,5],[52,24,6],[96,18,9],[43,14,4],[2,37,6],[69,13,6]].forEach(([x,y,d],n)=>light('.sky',x,y,d,2.1+n%4,n*1.79));
  [[31,86],[45,72],[39,64],[55,85],[70,61],[89,54],[94,72],[97,48],[76,57],[81,81],[57,53],[25,79],[46,88],[66,73],[37,76]].forEach(([x,y],n)=>light('.flies',x,y,2+n%3,4+n%4,n*1.311));
  const pet = $('.pet');
  const sceneEffects = $('.scene-effects');
  let stretchTimer;
  function stretchCat(){
    clearTimeout(stretchTimer);
    sceneEffects.classList.remove('cat-stretch');
    // Restart the animation even when the cat is clicked again mid-stretch.
    void sceneEffects.getBoundingClientRect();
    sceneEffects.classList.add('cat-stretch');
    stretchTimer=setTimeout(()=>{
      sceneEffects.classList.remove('cat-stretch');
      },1500);
  }
  const hero = $('.hero');
  let lastStretch = -Infinity;
  function overCat(event){
    const rect=pet.getBoundingClientRect();
    if(!rect.width||!rect.height)return false;
    const x=(event.clientX-rect.left)/rect.width*2-1;
    const y=(event.clientY-rect.top)/rect.height*2-1;
    return x*x+y*y<=1;
  }
  function activateCat(){
    const now=performance.now();
    if(now-lastStretch<180)return;
    lastStretch=now;
    stretchCat();
  }
  // Capture at the hero so decorative layers cannot swallow right-clicks.
  hero.addEventListener('pointerdown',e=>{
    if(e.button===2 && overCat(e))activateCat();
  },true);
  hero.addEventListener('contextmenu',e=>{
    if(e.target===pet || overCat(e)){
      e.preventDefault();
      activateCat();
    }
  },true);
  pet.addEventListener('click',activateCat);
  pet.addEventListener('click',()=>{
    if(pet.childElementCount>=9)return;
    for(let n=0;n<3;n++){
      const heart = document.createElement('img');
      heart.alt='';heart.src='assets/heart.svg';heart.className='love';
      heart.style.left=(11+n*10)+'%';
      heart.style.top=(n===1?-5:6)+'%';
      heart.style.setProperty('--dx',(n-1)*24+'px');
      heart.style.animationDelay=(n*.1)+'s';
      pet.append(heart);setTimeout(()=>heart.remove(),1750);
    }
    if(soundOn && ctx) [659.26,783.99,987.77].forEach((hz,i)=>note(hz,ctx.currentTime+.08*i,.4,.045));
  });

  const projects = {
    sentinel: {
      date:'Apr – May 2026 · Solana devnet',
      story:'An AI agent can have permission to use a wallet and still make a bad trade. I built a prototype for the Colosseum hackathon that checks each proposed transaction against rules stored on Solana.',
      solution:'The Rust program checks the agent’s reputation and spending limits. Three consecutive failures freeze the agent. I used Anchor integration tests and property tests to check how the rules behave across different inputs.',
      demo:'https://sentinel-protocol-dashboard.vercel.app/'
    },
    fitgen: {
      date:'Apr – May 2026 · Fitness',
      story:'A runner can pause at a traffic light or lose GPS under a bridge. I built the run tracker around timestamps, filtered GPS readings and kilometre splits, so the runner can pause and review their route afterwards.',
      solution:'The gym tracker records weights, reps and rest periods. Firestore saves workout logs and chat history. An AI coach answers training questions in the app.',
      demo:'https://fitgen-x-ai.vercel.app/'
    },
    shadow: {
      date:'Web3 · Private approvals',
      story:'Imagine five people share a wallet. A payment needs at least three approvals. Can the network check that three people signed without publishing their names? That’s the problem I explored with ShadowSig.',
      solution:'The prototype uses a Rust service and RISC Zero to prove that a group has enough approvals. The verifier checks a proof of the threshold, keeping the individual approvals private.',
    },
    wipe: {
      date:'Cybersecurity · IT asset disposal',
      story:'When a company retires a drive, its IT team needs a record of what happened to the data. I built a Python tool that records the erasure method, device information and verification results.',
      solution:'The project generates a PDF certificate with a QR code and stores hashes in a local ledger. The web demo lets you explore the certificate workflow without connecting a physical drive.',
      demo:'https://secure-wipe-omega.vercel.app/'
    },
    founder: {
      date:'AI · Startup operations',
      story:'A founder deciding when to hire needs to know how much cash is left, which investors are in the pipeline and why the team made its last decision. I brought those records into a single workspace.',
      solution:'A React dashboard shows a 12-month cash projection alongside fundraising progress. The Node.js backend gives the AI assistant access to the company profile and decision journal so it can answer questions about past decisions.',
    },
    mediflow: {
      date:'Oct 2025 – Apr 2026 · Healthcare',
      story:'A single patient visit can involve reception, the lab, a pharmacy and billing. I built MediFlow around those handoffs, separating patient records, appointments, pharmacy, labs, billing and staff into six modules.',
      solution:'The React interface uses Redux Toolkit to manage shared state. An Express API connects to PostgreSQL on Supabase, with token-based authentication and bcrypt password hashing.',
      demo:'https://hospital-management-mayanksen09-r-mayank-sens-projects.vercel.app'
    }
  };
  // Project details are shared by the cards and the gallery. No user input,
  // API keys or wallet connection are needed for the two sandbox examples.
  const modal=$('#project-dialog'), gallery=$('#gallery');
  const items=all('#projects [data-id]');
  const data=items.map(item=>{
    const id=item.dataset.id, primary=item.classList.contains('project');
    const title=$(primary?'h3':'b',item).textContent;
    const brief=primary?$('p',item).textContent:$('summary span',item).lastChild.textContent+'.';
    const stack=primary?[...item.querySelectorAll('li')].map(li=>li.textContent):$('summary span+span',item).textContent.split(' · ');
    const project=primary?projects[id]:{date:'Side project · '+stack.join(' · '),story:$('p',item).textContent,solution:$('p+p',item).textContent};
    return {id,title,brief,stack,...project};
  });
  function setDemo(a,project){
    a.hidden=!project.demo;
    if(project.demo)a.href=project.demo;
    else a.removeAttribute('href');
  }
  function trial(id){
    const box=$('#sandbox'), controls=$('#trials'), outcome=$('#outcome');
    const firewall=id==='sentinel';
    controls.replaceChildren();
    box.hidden=!firewall&&id!=='shadow';
    if(box.hidden)return;
    $('#try-title').textContent=firewall?'Test a spending rule':'Try a private vote';
    $('#scenario').textContent=firewall?'Simulation only. The agent can spend up to 2 SOL per trade. Three failed trades in a row freeze it.':'Simulation only. Pick any three of five signers. The public result reveals only whether the group met the threshold.';
    function option(label,run){
      const btn=document.createElement('button');
      btn.type='button';btn.textContent=label;
      btn.addEventListener('click',()=>run(btn));
      controls.append(btn);return btn;
    }
    if(firewall){
      let failures=0;
      const send=amount=>{
        if(amount===0){
          failures=0;outcome.textContent='Agent ready. Choose a sample trade.';
        }else if(amount<=2){
          failures=0;outcome.textContent='Allowed. The trade fits the limit. The failure count resets.';
        }else{
          failures++;
          outcome.textContent=failures===3?'Agent frozen after three blocked trades. Reset to try again.':
            'Blocked. The trade exceeds the limit. '+(3-failures)+' more '+(failures===1?'failures':'failure')+' until freeze.';
        }
        for(const button of trades)button.disabled=failures===3;
      };
      const trades=[1,5].map(value=>option('Trade '+value+' SOL',()=>send(value)));
      option('Reset',()=>send(0));send(0);
    }else{
      const votes=new Set();
      const report=()=>outcome.textContent=votes.size>=3?'Public result — approved. Signers remain private.':'Public result — waiting for approval.';
      for(const letter of 'ABCDE'){
        option(letter,b=>{
          if(votes.has(letter))votes.delete(letter);else votes.add(letter);
          b.setAttribute('aria-pressed',String(votes.has(letter)));report();
        }).setAttribute('aria-pressed','false');
      }
      report();
    }
  }
  function details(index){
    const card=items[index],project=data[index];
    $('#project-name').textContent=project.title;
    const art=$('.art',card), banner=$('#project-art');
    banner.hidden=!art;
    if(art){
      banner.className=art.className;
      $('img',banner).src=$('img',art).src;
    }
    for(const field of ['date','story','solution']) $('.'+field,modal).textContent=project[field];
    $('#ask-link').href='mailto:mayanksen.cybsec@gmail.com?subject='+encodeURIComponent('Question about '+project.title);
    setDemo($('#demo-link'),project);
    trial(project.id);
    modal.showModal();modal.scrollTop=0;
  }
  items.forEach((card,i)=>$('.open',card)?.addEventListener('click',()=>details(i)));
  // The controller reads only our own fixed project index.
  gallery.addEventListener('select-world',()=>{
    const index=Number(gallery.dataset.index), p=data[index];
    if(!p)return;
    $('#world-name').textContent=p.title;
    $('.gal-about').textContent=p.brief;
    $('#world-stack').replaceChildren(...p.stack.map(label=>{
      const li=document.createElement('li');li.textContent=label;return li;
    }));
    setDemo($('#world-demo'),p);
  });
  $('#inspect').addEventListener('click',()=>{
    const index=Number(gallery.dataset.index);
    if(data[index])details(index);
  });

  $('#close-dialog').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  });
  const categories=all('.categories button');
  const entries=all('[data-topics]');
  categories.forEach(filter=>filter.addEventListener('click',()=>{
    const topic=filter.dataset.choice;
    categories.forEach(b=>b.setAttribute('aria-pressed',String(filter===b)));
    for(const entry of entries)entry.hidden=topic!=='all'&&!entry.dataset.topics.split(' ').includes(topic);
    $('.experiments').hidden=!$('.experiments details:not([hidden])');
    $('#filter-report').textContent=entries.filter(entry=>!entry.hidden).length+' projects shown';
    updateNav();
  }));
  for(const link of all('a[href="#projects"]')){
    if(link.id!=='enter')link.addEventListener('click',()=>$('.categories [data-choice="all"]').click());
  }
  const tabs=all('.filters button');
  tabs.forEach(tab=>tab.addEventListener('click',()=>{
    tabs.forEach(t=>{
      t.setAttribute('aria-pressed',String(t===tab));
      document.getElementById(t.getAttribute('aria-controls')).hidden=t!==tab;
    });
    updateNav();
  }));
  for(const link of all('a[href="#experience"]')){
    link.addEventListener('click',()=>tabs[0].click());
  }
  const indiaTime = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true});
  function time(){ $('#clock').textContent=indiaTime.format(new Date())+' IST' }
  time();setInterval(time,15000);

  // A quiet, original arpeggio. Create the audio graph only after opt-in.
  const sound=$('.sound'),label=$('.sound-label');
  let soundOn=false,ctx,master,echo,loop,step=0,when=0;
  const chords=[[50,57,61,66,69,76],[45,52,59,61,64,71],[47,54,57,62,66,73],[43,50,54,59,62,69]];
  const order=[0,2,3,4,1,2,5,3,0,1,3,2,4,1,5,4];
  function note(freq,start,duration,volume){
    const tone=ctx.createOscillator(),gain=ctx.createGain();
    tone.type='sine';tone.frequency.value=freq;
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.055);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    tone.connect(gain);gain.connect(master);gain.connect(echo);
    tone.start(start);tone.stop(start+duration+.05);
  }
  function schedule(){
    if(!soundOn||document.hidden)return;
    if(when<ctx.currentTime)when=ctx.currentTime+.04;
    while(when<ctx.currentTime+.8){
      const chord=chords[Math.floor(step/8)%4];
      const midi=chord[order[step%16]];
      note(440*Math.pow(2,(midi-69)/12),when,2.8,step%4===0?.09:.052);
      if(step%8===0)note(440*Math.pow(2,(chord[0]-81)/12),when,5,.09);
      when+=.48;step++;
    }
  }
  sound.addEventListener('click',async()=>{
    sound.disabled=true;
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        master=ctx.createGain();master.gain.value=.64;master.connect(ctx.destination);
        echo=ctx.createDelay();echo.delayTime.value=.72;
        const wet=ctx.createGain();wet.gain.value=.24;
        echo.connect(wet);wet.connect(master);wet.connect(echo);
      }
      if(!soundOn){
        await ctx.resume();soundOn=true;schedule();loop=setInterval(schedule,250);
      }else{
        clearInterval(loop);soundOn=false;await ctx.suspend();
      }
      label.textContent=soundOn?'Sound on':'Sound off';
      sound.setAttribute('aria-pressed',String(soundOn));
    }catch{label.textContent='Audio unavailable'}
    finally{sound.disabled=false}
  });
  document.addEventListener('visibilitychange',()=>{
    if(!ctx||!soundOn)return;
    if(document.hidden)ctx.suspend();else ctx.resume().then(schedule);
  });
})();
