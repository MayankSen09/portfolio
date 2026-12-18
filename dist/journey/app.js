'use strict';
const data=[
 ['Education','SRM Institute of Science and Technology','B.Tech CSE with a cybersecurity specialization in Chennai. Class of 2028.',['Cybersecurity','Computer Science']],
 ['Building','Hackathons','Built with teams at events including the Yellow Network hackathon at IIT Delhi. Prototyping helped me learn to collaborate under time pressure.',['Prototyping','Teamwork']],
 ['Technical focus','Web3 and security','Exploring Solana, private multisig and AI-agent transaction security through projects including SentinelAI and ShadowSig.',['Solana','Rust','AI security']],
 ['Community','99th Floor','Social Media Manager and Core Member, supporting event coverage, announcements and ecosystem partnerships.',['Web3','Community']],
 ['Ambassador','Google Student Ambassador','Supporting student builders through workshops and educational content.',['Google','Student community']],
 ['Core Member','HighOnAI','Helping connect AI builders through learning sessions and community initiatives.',['AI builders','Community']]
];
const nav=document.getElementById('stops'),detail=document.getElementById('detail'),map=document.getElementById('map');
const islands=[...map.querySelectorAll('.island')];let active=0;
const buttons=data.map((d,i)=>{const b=document.createElement('button');b.textContent=(i+1)+' · '+d[1].replace('SRM Institute of Science and Technology','SRM IST').replace('Google Student Ambassador','Google').replace('Web3 and security','Web3');b.onclick=()=>select(i);nav.append(b);return b});
function select(i){active=i;islands.forEach((g,j)=>{g.classList.toggle('active',j===i);g.setAttribute('aria-pressed',String(j===i))});buttons.forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
 const d=data[i];detail.replaceChildren();
 for(const [tag,cls,txt] of [['div','kicker',d[0]+' · '+(i+1)],['h2','',d[1]],['p','',d[2]]]){const e=document.createElement(tag);e.className=cls;e.textContent=txt;detail.append(e)}
 const tags=document.createElement('div');tags.className='tags';d[3].forEach(t=>{const e=document.createElement('span');e.className='tag';e.textContent=t;tags.append(e)});detail.append(tags);
 document.getElementById('prev').disabled=i===0;document.getElementById('next').disabled=i===data.length-1;
}
islands.forEach((g,i)=>{g.addEventListener('click',()=>select(i));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i)}})});
document.getElementById('prev').onclick=()=>select(Math.max(0,active-1));
document.getElementById('next').onclick=()=>select(Math.min(data.length-1,active+1));select(0);
