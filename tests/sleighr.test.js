const test=require('node:test');
const assert=require('node:assert/strict');
const {createContext,plain}=require('./helpers/synth-context');
function setup(){const api=createContext(['Sleighr']);api.run(`var s=new Sleighr();Math.random=SoundDSP.rng(0.4417);`);return api;}
function rms(pcm){return Math.sqrt(pcm.reduce((sum,v)=>sum+v*v,0)/pcm.length);}
function safe(pcm,duration,audible=true){assert.equal(pcm.length,Math.round(duration*44100));assert.ok(pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<1));assert.equal(Math.abs(pcm[0]),0);assert.equal(Math.abs(pcm.at(-1)),0);if(audible)assert.ok(rms(pcm)>0.001);}
const layers=['bells','chimes','voice','thump','soot','crackle','flue'];
test('Sleighr: every category sets every layer and gives fresh, repeatable, audible sounds',()=>{
 const {run}=setup(),recipes=plain(run('s.recipes'));assert.equal(recipes.length,10);const signatures=new Set();
 for(const recipe of recipes){
  assert.ok(layers.every(k=>k in recipe.values),recipe.name);
  const a=plain(run(`s.generate_recipe('${recipe.id}');s.params`));
  const b=plain(run(`s.generate_recipe('${recipe.id}');s.params`));
  assert.ok(Object.keys(a).filter(k=>k!=='seed'&&a[k]!==b[k]).length>=3,recipe.name);assert.notEqual(a.seed,b.seed);
  const pcm=run('s.generate_sound();s.sound.getBuffer().slice()');safe(pcm,b.duration);
  assert.deepEqual(pcm,run('s.generate_sound();s.sound.getBuffer()'));
  signatures.add(pcm.length+':'+rms(pcm));assert.equal(b.masterVolume,0.5);
 }
 assert.equal(signatures.size,recipes.length);
});
test('Sleighr: categories, randomize and mutate preserve every lock',()=>{
 const {run}=setup();assert.equal(run(`s.generate_recipe(s.recipes[0].id);Object.keys(s.params).forEach(k=>s.set_locked_param(k,true));var before=JSON.stringify(s.params);s.recipes.forEach(r=>s.generate_recipe(r.id));s.randomize_params();s.mutate_params();before===JSON.stringify(s.params)`),true);
});
test('Sleighr: extreme and invalid controls stay bounded, silence and mute work',()=>{
 const {run}=setup();
 for(const edge of ['min_value','max_value']){
  const [pcm,duration]=run(`s.reset_params();s.param_info.forEach(info=>{var p=s.get_param_normalized(info);if(p.type==='RANGE'&&p.name!=='masterVolume')s.set_param(p.name,p.${edge});});s.set_param('masterVolume',1);[Sleighr_DSP.render(s.params),s.params.duration]`);safe(pcm,duration,edge==='max_value');
 }
 assert.equal(run(`s.param_info.forEach(info=>s.set_param(s.get_param_normalized(info).name,NaN));Object.values(s.params).every(Number.isFinite)`),true);
 assert.ok(run(`s.set_param('masterVolume',0);Sleighr_DSP.render(s.params).every(v=>v===0)`));
});
test('Sleighr: hit counts round to whole hits without changing locked values',()=>{
 const {run}=setup();
 assert.equal(run("s.set_param('hits',3.6);s.params.hits"),4);
 assert.equal(run("s.set_locked_param('hits',true);s.set_param('hits',7.7,true);s.params.hits"),4);
});
test('Sleighr: each layer alone is audible and the chime melody follows its direction',()=>{
 const {run}=setup();
 for(const layer of layers.filter(l=>l!=='flue'))assert.ok(run(`(()=>{const p={duration:1,hits:3,onset:0.3,spread:0.6,pitch:0.5,rise:0.5,mood:1,masterVolume:0.5,seed:0.2};${JSON.stringify(layers)}.forEach(k=>p[k]=0);p['${layer}']=1;return Math.max(...Sleighr_DSP.render(p).map(Math.abs))>0.2;})()`),layer);
 const zeroCross=rise=>run(`(()=>{const p={duration:1.2,hits:4,onset:0,spread:0.9,swing:0,pitch:0.5,chimes:1,rise:${rise},mood:1,masterVolume:0.5,seed:0.2,bells:0,voice:0,thump:0,soot:0,crackle:0,flue:0};
  const pcm=Sleighr_DSP.render(p),end=pcm.slice(pcm.length*0.8|0,pcm.length*0.85|0);let c=0;for(let i=1;i<end.length;i++)if(end[i-1]<0&&end[i]>=0)c++;return c;})()`);
 assert.ok(zeroCross(1)>zeroCross(-1));
});
