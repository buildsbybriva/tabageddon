export type Kind = 'urgent' | 'task' | 'social';
export type Truth = 'genuine' | 'false-urgent' | 'neutral';
export type EventCard = { id:number; createdAt:number; title:string; detail:string; source:string; kind:Kind; points:number; time:number; energy:number; priority:boolean; truth:Truth };
export type Pattern = 'THE SERIAL SWITCHER'|'THE DEADLINE GAMBLER'|'THE PERFECTIONIST'|'THE CHAOS COLLECTOR'|'THE STRATEGIC SURVIVOR'|'THE AVOIDER'|'THE TAB JUGGLER';
export type Behaviour = { actions:number; switches:number; notificationsOpened:number; distractionsIgnored:number; importantCompleted:number; deadlinesMissed:number; deferred:number; breaks:number; focusLoss:number; decisionsFast:number; falseUrgencyResponses:number; genuinePriorities:number; decisionSeconds:number; actionSeconds:number; openedSocial:number };
export type Phase = 'start'|'intro'|'playing'|'paused'|'mirror'|'boss'|'over';
export type GameState = { phase:Phase; time:number; focus:number; energy:number; pressure:number; score:number; completed:number; ignored:number; switches:number; priorityDone:number; chain:number; events:EventCard[]; reason:string; behaviour:Behaviour; wallSeen:boolean; wallChoice:string; bossChoice:string; bossBeat:number; selfAware:boolean; difficulty:number; narrative:string };
export type Action = 'complete'|'ignore'|'switch'|'defer';
const blankBehaviour=():Behaviour=>({actions:0,switches:0,notificationsOpened:0,distractionsIgnored:0,importantCompleted:0,deadlinesMissed:0,deferred:0,breaks:0,focusLoss:0,decisionsFast:0,falseUrgencyResponses:0,genuinePriorities:0,decisionSeconds:0,actionSeconds:0,openedSocial:0});
const templates:Omit<EventCard,'id'|'createdAt'>[]=[
 {title:'Two Sum, but make it O(n)',detail:'DSA PRACTICE · LeetCode streak at risk',source:'leetcode.exe',kind:'task',points:130,time:12,energy:15,priority:false,truth:'neutral'},
 {title:'Capstone repo needs a pulse',detail:'PROJECT · Demo in 40 minutes',source:'github.dev',kind:'urgent',points:210,time:16,energy:20,priority:true,truth:'genuine'},
 {title:'Lab report: results section',detail:'COLLEGE · Submission closes tonight',source:'campus.portal',kind:'urgent',points:180,time:14,energy:17,priority:true,truth:'genuine'},
 {title:'Operating Systems — attendance',detail:'LECTURE · Prof. K is taking names',source:'calendar.app',kind:'task',points:110,time:10,energy:10,priority:true,truth:'genuine'},
 {title:'42 new posts since you left',detail:'SOCIAL · Your mutuals are very funny',source:'insta.web',kind:'social',points:0,time:5,energy:7,priority:false,truth:'neutral'},
 {title:'“one quick video” (38 min)',detail:'YOUTUBE · Recommended for you',source:'youtube.com',kind:'social',points:0,time:8,energy:8,priority:false,truth:'neutral'},
 {title:'u up? need help with CSS',detail:'MESSAGES · from your study group',source:'messages.exe',kind:'social',points:35,time:6,energy:5,priority:false,truth:'neutral'},
 {title:'Scholarship essay — final pass',detail:'COLLEGE · Due before midnight',source:'docs.google',kind:'urgent',points:190,time:15,energy:16,priority:true,truth:'genuine'},
 {title:'URGENT!!! call me NOW',detail:'MESSAGE · turns out it is a raccoon meme',source:'chat.exe',kind:'social',points:0,time:4,energy:4,priority:false,truth:'false-urgent'},
 {title:'Security warning: 47 tabs detected',detail:'SYSTEM ALERT · close one? (this is also a tab)',source:'system.alert',kind:'urgent',points:20,time:5,energy:3,priority:false,truth:'false-urgent'},
 {title:'Your project partner has the data',detail:'PROJECT · useful file attached',source:'mail.exe',kind:'task',points:90,time:5,energy:2,priority:false,truth:'genuine'},
];
let nextId=0;
export const makeEvent=(kind?:Kind):EventCard=>{const choices=kind?templates.filter(template=>template.kind===kind):templates;return{...choices[Math.floor(Math.random()*choices.length)],id:nextId++,createdAt:Date.now()}};
export const initialState=():GameState=>({phase:'start',time:120,focus:100,energy:100,pressure:0,score:0,completed:0,ignored:0,switches:0,priorityDone:0,chain:0,events:[],reason:'',behaviour:blankBehaviour(),wallSeen:false,wallChoice:'',bossChoice:'',bossBeat:0,selfAware:false,difficulty:0,narrative:''});

export function classify(b:Behaviour):{dominant:Pattern;tendencies:Pattern[]}{
 const switchRate=b.actions?b.switches/b.actions:0,opened=b.notificationsOpened,missed=b.deadlinesMissed;
 const scores:Record<Pattern,number>={
  'THE SERIAL SWITCHER':Math.max(0,b.switches*1.2+(switchRate>.32?3:0)-1),
  'THE DEADLINE GAMBLER':missed*2.3,
  'THE PERFECTIONIST':Math.max(0,b.actionSeconds/Math.max(1,b.actions)-8)*.6+b.decisionsFast*.15,
  'THE CHAOS COLLECTOR':Math.max(0,opened*1.25-b.distractionsIgnored*.35-1),
  'THE STRATEGIC SURVIVOR':b.importantCompleted*1.1+b.genuinePriorities*.7-b.switches*.55-b.deadlinesMissed,
  'THE AVOIDER':b.deferred*1.8+missed*.35,
  'THE TAB JUGGLER':b.actions*.12+opened*.1,
 };
 const ranked=(Object.keys(scores) as Pattern[]).sort((a,c)=>scores[c]-scores[a]);
 const dominant=scores[ranked[0]]>1?ranked[0]:'THE TAB JUGGLER';
 return{dominant,tendencies:ranked.filter(x=>x!==dominant&&scores[x]>1).slice(0,2)};
}
export function adaptiveMessage(s:GameState):string{
 const b=s.behaviour,p=classify(b).dominant;
 if(p==='THE SERIAL SWITCHER')return `You were just here ${Math.max(2,b.switches)} switches ago. Why did you leave?`;
 if(p==='THE CHAOS COLLECTOR')return `Interesting. You opened ${b.notificationsOpened} notifications. The red badge is doing numbers.`;
 if(p==='THE DEADLINE GAMBLER')return `${b.deadlinesMissed} real deadlines are still waiting. Still feeling lucky?`;
 if(p==='THE AVOIDER')return `You have deferred ${b.deferred} times. How many tomorrows are left?`;
 if(p==='THE STRATEGIC SURVIVOR')return 'Unexpected. You are actually learning how to choose.';
 return 'Pattern detected. We are adjusting the noise to match your rhythm.';
}
export function act(s:GameState,id:number,action:Action):GameState{
 const card=s.events.find(e=>e.id===id);if(!card||s.phase!=='playing')return s;
 const reactionSeconds=Math.max(0,(Date.now()-card.createdAt)/1000);
 let b={...s.behaviour,actions:s.behaviour.actions+1,decisionSeconds:s.behaviour.decisionSeconds+reactionSeconds,decisionsFast:s.behaviour.decisionsFast+Number(reactionSeconds<4),actionSeconds:s.behaviour.actionSeconds+(action==='complete'?card.time:action==='switch'?4:2)};
 let n={...s,events:s.events.filter(e=>e.id!==id),behaviour:b};
 if(action==='complete'){
  n.time-=card.time;n.energy-=card.energy;n.score+=card.points+(card.priority?70:0);n.completed++;n.priorityDone+=Number(card.priority);n.chain=card.priority?n.chain+1:0;
  n.focus=Math.min(100,n.focus+(n.chain>=2?6:2));n.pressure=Math.max(0,n.pressure-(card.priority?14:4));
  if(card.priority){b.importantCompleted++;b.genuinePriorities++;}
  if(card.truth==='false-urgent'){b.falseUrgencyResponses++;b.focusLoss+=8;n.focus-=8;n.pressure=Math.min(100,n.pressure+12);n.score=Math.max(0,n.score-20);n.narrative='That alert said urgent. The raccoon disagrees.';}
 }else if(action==='ignore'){
  n.ignored++;n.time-=2;n.pressure=Math.min(100,n.pressure+(card.priority?22:card.truth==='false-urgent'?0:7));n.chain=0;
  if(card.priority){b.deadlinesMissed++;}else b.distractionsIgnored++;
  if(card.truth==='false-urgent'){n.score+=35;n.narrative='False urgency ignored. +35';}
 }else if(action==='switch'){
  n.switches++;b.switches++;b.focusLoss+=13;if(card.kind==='social'){b.notificationsOpened++;b.openedSocial++;}
  n.focus-=13;n.energy-=3;n.time-=4;n.chain=0;
  if(card.truth==='false-urgent')b.falseUrgencyResponses++;
 }else{
  b.deferred++;n.time-=2;n.pressure=Math.min(100,n.pressure+(card.priority?8:2));n.chain=0;
  n.events=[...n.events,card];
 }
 if(b.actions>=4&&!s.selfAware){n.selfAware=true;n.narrative=adaptiveMessage(n);}
 n.difficulty=Math.min(3,Math.floor((b.switches+b.deadlinesMissed+b.openedSocial+b.deferred)/3));
 return advance(n);
}
export function tick(s:GameState):GameState{
 if(s.phase!=='playing')return s;
 let n={...s,time:s.time-1,pressure:Math.min(100,s.pressure+(s.time%12===0?2:0))};
 const p=classify(n.behaviour).dominant;
 const base=.28+n.difficulty*.045+(p==='THE CHAOS COLLECTOR'?.09:0)+(p==='THE SERIAL SWITCHER'?.055:0)-(p==='THE STRATEGIC SURVIVOR'?.06:0);
 if(Math.random()<Math.max(.16,Math.min(.48,base))&&n.events.length<6){const e=makeEvent();if(p==='THE CHAOS COLLECTOR'&&Math.random()<.6){const social=templates.filter(t=>t.kind==='social');n.events=[...n.events,{...social[Math.floor(Math.random()*social.length)],id:nextId++,createdAt:Date.now()}]}else n.events=[...n.events,e];}
 return advance(n);
}
export function takeBreak(s:GameState):GameState{if(s.phase!=='playing')return s;return advance({...s,time:s.time-10,energy:Math.min(100,s.energy+24),focus:Math.min(100,s.focus+5),chain:0,behaviour:{...s.behaviour,breaks:s.behaviour.breaks+1}});}
export function chooseMirror(s:GameState,choice:string):GameState{
 if(s.phase!=='mirror')return s;
 const b={...s.behaviour};let score=s.score,focus=s.focus,pressure=s.pressure;
 if(choice==='close the distractions'){score+=60;focus=Math.min(100,focus+8);pressure=Math.max(0,pressure-8);}
 else if(choice==='finish the urgent task'){score+=100;pressure=Math.max(0,pressure-16);b.importantCompleted++;}
 else{score+=40;focus=Math.min(100,focus+5);}
 return{...s,phase:'boss',wallChoice:choice,score,focus,pressure,behaviour:b,bossBeat:0,narrative:`You chose to ${choice}. The Overthinker noticed.`};
}
export function bossAction(s:GameState,choice:string):GameState{
 if(s.phase!=='boss')return s;
 const pattern=classify(s.behaviour).dominant;let focus=s.focus,pressure=s.pressure,score=s.score;
 if(choice==='choose one') {score+=pattern==='THE STRATEGIC SURVIVOR'?260:180;focus=Math.min(100,focus+8);pressure=Math.max(0,pressure-18);}
 else if(choice==='chase every alert'){focus-=pattern==='THE CHAOS COLLECTOR'?24:17;pressure=Math.min(100,pressure+18);score+=25;}
 else {focus-=pattern==='THE AVOIDER'?18:11;pressure=Math.min(100,pressure+8);score+=60;}
 const reason=focus<=0?'BURNOUT':'THE OVERTHINKER DISARMED';
 return{...s,phase:'over',focus:Math.max(0,focus),pressure,score,bossChoice:choice,bossBeat:s.bossBeat+1,reason};
}
function advance(s:GameState):GameState{
 const focus=Math.max(0,s.focus),energy=Math.max(0,s.energy),time=Math.max(0,s.time);
 let n={...s,focus,energy,time};
 if(focus<=0||energy<=0||s.pressure>=100||time<=0){n.phase='over';n.reason=focus<=0||energy<=0?'BURNOUT':s.pressure>=100?'DEADLINE COLLAPSE':'SEMESTER SURVIVED';return n;}
 if(time<=72&&!s.wallSeen){n.phase='mirror';n.wallSeen=true;n.narrative=adaptiveMessage(n);return n;}
 return n;
}
