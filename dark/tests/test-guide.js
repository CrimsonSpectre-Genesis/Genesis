const fs=require("fs"),vm=require("vm"),path=require("path");
// Dark Edition 1.2.4: a Guide never leaves the player stuck (node dark/tests/test-guide.js)
// A Guide looks like a Continue to scripts; the AI may answer an update turn with tags or with story.
let aiMode="tags", fails=0;
const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m); if(!c) fails++;};
const dir=path.join(__dirname,"..");
const lib=fs.readFileSync(path.join(dir,"library.js"),"utf8");
const hs=h=>fs.readFileSync(path.join(dir,h+".js"),"utf8").replace(/modifier\(text\);\s*$/,"return modifier(text);");
const HOOK={input:hs("input"),context:hs("context"),output:hs("output")};
const ZW="\u200B";
const x={storyCards:[],state:{},info:{actionCount:0},history:[],logs:[],Math,console,Date};
x.log=m=>x.logs.push(String(m));
x.addStoryCard=(k,e,t)=>{x.storyCards.push({keys:k,entry:e,type:t,title:k});return x.storyCards.length;};
x.removeStoryCard=i=>x.storyCards.splice(i,1);
vm.createContext(x);vm.runInContext(lib,x);
x.run=(h,text)=>{x.text=text;const r=vm.runInContext("(function(){"+HOOK[h]+"})()",x);return r&&typeof r.text==="string"?r.text:text;};
x.storyCards.push({title:"Current Scene",type:"scene",keys:"Current Scene",entry:"[Scene]\nPlayer: Ren\nLocation: The Gate\nParty: Mara Vance"});
x.storyCards.push({title:"Ren",type:"character",keys:"Ren",entry:"Ren, 28.\n\n[Status]\nLocation: The Gate\nOutfit: leathers\nEquipment: a bow\nInjuries: none\nMood: tense\nRelationships: none"});
x.storyCards.push({title:"Mara Vance",type:"character",keys:"Mara",entry:"Mara Vance, 34.\n\n[Status]\nLocation: The Gate\nOutfit: mail\nEquipment: a sword\nInjuries: none\nMood: grim\nRelationships: Ren (ally)"});
const STORY="Plot...\n\nThe battle at the gate rages. Screams in the dark; Mara Vance cuts down a raider, blood on the snow, terror everywhere.";
function ai(ctx,guide){const t=ctx.slice(-4000);
 const task=/\[TRACKER UPDATE|\[WOUND UPDATE|\[MIND UPDATE|UPDATE -/.test(t);
 if(task && !(guide&&aiMode==="story")) return "@@Scene|loc|The Gate@@\n##Mara Vance|condition|tired##\n~~Ren|fear|uneasy~~";
 return "Mara swings again, and the raider falls into the snow while the rest of the band scatters toward the trees.";}
function step(kind,typed){ // kind: do, continue, guide, retry
 if(kind!=="retry") x.info.actionCount++; else x.history.pop();
 let t=typed||ZW; if(kind==="do") t=x.run("input",t);
 const ctx=x.run("context",STORY+(kind==="do"?"\n"+t:""));
 const o=x.run("output",ai(ctx,kind==="guide"||kind==="retry"));
 x.history.push({text:o,type:kind==="do"?"do":"continue"});
 const hidden=!/[^\s\u200B]/.test(o);
 return hidden;}
step("do","> You look around.");
const c=x.storyCards.find(c=>/Settings/.test(c.title)); if(c) c.entry=c.entry.replace("Mature rating confirmed: no","Mature rating confirmed: yes");
for(let i=0;i<40;i++){ step(i%2?"do":"continue", "> You fight on."); }
// 1) the AI answers with tags: a Guide may be one hidden turn, and the first Retry is always a story
let blanks=0, stuck=0, guides=0;
for(let k=0;k<12;k++){ step("do","> You fight."); step("do","> You fight."); guides++;
  if(step("guide")){ blanks++; if(step("retry")) stuck++; } }
ok(blanks>=1,"some Guides landed on hidden turns ("+blanks+" of "+guides+")");
ok(stuck===0,"Retry after a blank Guide always gives a story");
// 2) the AI answers with story: never blank
aiMode="story"; blanks=0;
for(let k=0;k<12;k++){ step("do","> You fight."); step("do","> You fight."); if(step("guide")) blanks++; }
ok(blanks===0,"a Guide answered with story is never blank (Genesis, Carnage and Nightmare)");
console.log(fails?fails+" FAILED":"ALL PASS"); process.exit(fails?1:0);
