const fs=require('fs'); const vm=require('vm');
const lib=fs.readFileSync(require("path").join(__dirname,"../library.js"),'utf8');
const ctx={storyCards:[],state:{},info:{actionCount:0},logs:[],Math};
ctx.log=m=>ctx.logs.push(m);
ctx.addStoryCard=(k,e,t)=>{ctx.storyCards.push({keys:k,entry:e,type:t,title:""});return ctx.storyCards.length;};
vm.createContext(ctx); vm.runInContext(lib+";this.Ember=Ember;",ctx);
const E=ctx.Ember; const card=t=>ctx.storyCards.find(c=>c.title===t);
let fails=0; const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m); if(!c)fails++;};
const story="Mara leaned close and kissed you softly by the fire. Tom, the stable boy, watched from the door.";
const C=(txt,turn)=>{ctx.info.actionCount=turn; return E.Context(txt).text;};

// 1 no genesis
C(story,1); ok(/Waiting/.test(card("Ember Engine").entry),"waits without Genesis");
// add genesis cards
ctx.storyCards.push({title:"Genesis Engine",type:"settings",keys:"⚙script-switches⚙",entry:"Genesis Engine"});
ctx.storyCards.push({title:"Current Scene",type:"scene",keys:"scene",entry:"Player: Ren\nLocation: Inn"});
ctx.storyCards.push({title:"Ren",type:"character",keys:"Ren",entry:"Ren is a 28-year-old ranger."});
ctx.storyCards.push({title:"Mara",type:"character",keys:"Mara",entry:"Mara, a bold innkeeper in her thirties."});
ctx.storyCards.push({title:"Tom",type:"character",keys:"Tom",entry:"Tom is a 15-year-old stable boy."});
C(story,2); ok(/Asleep: set Ember/.test(card("Ember Engine").entry),"asleep by default");
card("Ember Engine").entry=card("Ember Engine").entry.replace("Ember Engine: off","Ember Engine: on");
C(story,3); ok(/confirm the Mature/.test(card("Ember Engine").entry),"needs mature confirm");
card("Ember Engine").entry=card("Ember Engine").entry.replace("confirmed: no","confirmed: yes").replace("Mishaps: off","Mishaps: on");
// typed turn not update
E.Input("> You kiss her back.");
let out=C(story,4); ok(!/HEART UPDATE/.test(out),"no update on typed turn");
E.Output("She smiles.");
// continue turn -> update
out=C(story,5); ok(/HEART UPDATE/.test(out)&&/%%[^\n]*$/.test(out),"update on continue (primed with %%)");
let r=E.Output("Mara|age|34>>\n<<Mara|nature|bold, scandalous>>\n<<Mara|romance|You: lovers, smitten>>\n<<Mara|romance|Tom: flirting, curious>>\n<<Mara|spark|burning>>\n<<Mara|curious+|a midnight swim>>\n<<Mara|limit+|being watched>>\n<<Mara|secret+|still sees the blacksmith>>\n<<Tom|age|15>>\n<<Tom|romance|Mara: flirting>>\n<<You|age|28>>");
ok(r.text==="​","hidden turn shows nothing");
const h=card("Ember Hearts").entry; console.log(h);
ok(/Nature: bold, scandalous/.test(h)&&/You \(lovers, smitten\)/.test(h),"heart written");
ok(!/Tom \(/.test(h)&&/Never part of romance \(under 18\): Tom/.test(h),"minor blocked & removed from romance");
// note
out=C(story,6); ok(/\[Ember: Tom is under 18/.test(out)&&/firm limits: being watched/.test(out),"note has minor line + limits");
ok(out.indexOf("[Ember")>out.length-1500,"note in tail");
// mishap rolls (force random)
let hit=0; ctx.Math=Object.create(Math); for(let t=10;t<200;t++){const hm=ctx.state.ember.hearts.mara; hm.spark="burning"; hm.sparkTurn=t; ctx.state.ember.heartsText=null; E.Input("a"); const o=C(story,t); if(/Mishap:/.test(o))hit++; E.Input("x"); E.Output("y");}
ok(hit>0&&hit<=13,"mishaps happen within cooldown: "+hit);
// player edit kept
const hc=card("Ember Hearts"); hc.entry=hc.entry.replace("Limits: being watched","Limits: being watched, rough play");
C(story,201); ok(/rough play/.test(card("Ember Hearts").entry),"player edit kept");
// genesis tracker turn untouched
const g="story...\n[TRACKER UPDATE - not part ...]\n@@Scene|loc|"; ok(C(g,300)===g,"skips Genesis turn");
// strips stray tags, order warning
r=E.Output("She laughs. <<Mara|spark|warm>>"); ok(r.text==="She laughs. ","strip stray tag");
E.Output("Hi @@Mara|mood|happy@@"); C(story,301); ok(/move Ember below Genesis/.test(card("Ember Engine").entry),"order warning");
E.Output("Fine text."); 
// adult with no age not created
E.Input("/ember"); out=C("Lia flirted with you.",310); ok(/HEART UPDATE/.test(out),"/ember forces");
E.Output("Lia|nature|shy>>\n<<Lia|romance|You: flirting, curious>>"); ok(!/\nLia\n/.test(card("Ember Hearts").entry),"no heart without adult age");
// player minor shuts off
card("Ren").entry="Ren is a 16 year old squire."; C(story,320); ok(/player character appears to be under 18/.test(card("Ember Engine").entry),"player minor off");
console.log(ctx.logs.slice(-3)); process.exit(fails?1:0);
