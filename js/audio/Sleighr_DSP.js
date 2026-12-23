// Seeded hits drive sleigh bell shakes, glockenspiel notes, "ho" laughs and soft thumps,
// over continuous soot slides and embers, all optionally ringing inside a chimney flue.
class Sleighr_DSP {
    static render(p) {
        const value=(key,fallback,lo=0,hi=1)=>Number.isFinite(p[key])?SoundDSP.clamp(p[key],lo,hi):fallback;
        const rate=SoundDSP.rate,duration=value('duration',1.2,0.1,5),frames=Math.round(duration*rate),out=new Float32Array(frames);
        const hits=Math.round(value('hits',4,1,16)),onset=value('onset',0),spread=value('spread',0.6),swing=value('swing',0.2),pitch=value('pitch',0.5);
        const bells=value('bells',0.7),chimes=value('chimes',0),rise=value('rise',0.5,-1,1),mood=value('mood',1),voice=value('voice',0);
        const thump=value('thump',0),soot=value('soot',0),crackle=value('crackle',0),flue=value('flue',0);
        const random=SoundDSP.rng(value('seed',0.5)),sin=Math.sin,exp=Math.exp,min=Math.min,max=Math.max,tau=2*Math.PI;
        const first=onset*duration*0.9,gap=(duration-first)*spread*0.9/hits,times=[];
        for(let i=0;i<hits;i++)times.push(max(0,min(duration-0.02,first+i*gap+(i?(random()-0.5)*swing*0.9*gap:0))));
        const add=(start,length,fn)=>{const s=Math.round(start*rate),n=min(frames-s,Math.ceil(length*rate));for(let j=0;j<n;j++)out[s+j]+=fn(j/rate,j);};

        // Sleigh bells: each shake throws pellets against a cluster of small inharmonic shells.
        if(bells>0)for(const time of times) {
            const strikes=3+Math.round(bells*6+random()*4),burst=0.03+random()*0.06;
            for(let k=0;k<strikes;k++) {
                const f=(2100+pitch*3600)*(0.82+random()*0.36),gain=bells*(0.12+random()*0.12),at=time+random()*burst;
                const ratios=[1,1.53+random()*0.05,2.46,3.92],decays=[0.16,0.1,0.06,0.035].map(d=>d*(0.7+random()*0.7));
                const phases=ratios.map(()=>random()*tau);let low=0;
                add(at,0.4,(t)=>{
                    let ring=0;for(let r=0;r<4;r++)ring+=sin(phases[r]+tau*f*ratios[r]*t)*exp(-t/decays[r])/(1+r*0.6);
                    const noise=random()*2-1;low+=0.5*(noise-low);
                    return gain*(ring+(noise-low)*2.2*exp(-t/0.004))*min(1,t*rate/8);
                });
            }
        }

        // Glockenspiel notes on a major or minor pentatonic scale, walking up or down.
        if(chimes>0) {
            const scale=mood>=0.5?[0,2,4,7,9]:[0,3,5,7,10],base=440*Math.pow(2,pitch*1.6-0.4),startDegree=rise<0?Math.round(hits*-rise*1.5):0;
            times.forEach((time,i)=>{
                const degree=max(0,startDegree+Math.round(i*rise*1.5)),semi=12*Math.floor(degree/5)+scale[degree%5];
                const f=base*Math.pow(2,semi/12),ring=0.35+duration*0.35,detune=1+(random()-0.5)*0.002,ph=random()*tau;
                add(time,ring*3,(t)=>chimes*0.32*(sin(ph+tau*f*t)*exp(-t/ring)+0.3*sin(tau*f*2.76*detune*t)*exp(-t/(ring*0.3))
                    +0.12*sin(tau*f*5.4*t)*exp(-t/(ring*0.1)))*min(1,t*rate/24));
            });
        }

        // Soft low impacts: boots on snow, presents on the floor, hooves on the roof.
        if(thump>0)for(const time of times) {
            const f=50+pitch*70+random()*10,decay=0.06+(1-pitch)*0.12;let low=0,ph=0;
            add(time,decay*6,(t)=>{
                ph+=tau*f*(1+0.8*exp(-t/0.02))/rate;const noise=random()*2-1;low+=0.04*(noise-low);
                return thump*(0.9*sin(ph)*exp(-t/decay)+3*low*exp(-t/0.025))*min(1,t*rate/30);
            });
        }

        // Ho: a breathy onset into a falling voiced syllable, shaped by /o/ formants below.
        if(voice>0) {
            const src=new Float32Array(frames),syllable=min(0.3,max(0.12,gap*0.75));
            times.forEach((time,i)=>{
                const f0=(82+pitch*95)*(i===0?1.08:1-i*0.03)*(0.97+random()*0.06);let ph=0;
                const s=Math.round(time*rate),n=min(frames-s,Math.ceil(syllable*rate));
                for(let j=0;j<n;j++) {
                    const t=j/rate,u=t/syllable;ph+=f0*(1-0.18*u)/rate;if(ph>=1)ph-=1;
                    const pulse=ph<0.45?sin(Math.PI*ph/0.45):0,breath=(random()*2-1)*(0.25+0.9*exp(-t/0.045));
                    const voiced=min(1,max(0,(t-0.035)/0.03));
                    src[s+j]+=(pulse*voiced*1.4+breath*0.35)*min(1,t/0.02)*Math.pow(max(0,1-u),1.3);
                }
            });
            const formants=[[470,90,1],[820,110,0.8],[2600,180,0.12]].map(([f,bw,g])=>{const r=exp(-Math.PI*bw/rate);return [2*r*Math.cos(tau*f*(0.9+pitch*0.2)/rate),r*r,g*(1-r)];});
            const state=formants.map(()=>[0,0]);let prev=0;
            for(let i=0;i<frames;i++) {
                const x=src[i]-prev;prev=src[i];let y=0;
                formants.forEach(([a1,a2,g],k)=>{const st=state[k],v=g*x+a1*st[0]-a2*st[1];st[1]=st[0];st[0]=v;y+=v;});
                out[i]+=y*voice*6;
            }
        }

        // Soot: a grainy band of noise sliding down the duration, ending where the first hit lands.
        if(soot>0) {
            const end=onset>0.2?min(duration,first+0.04):duration;let low=0,band=0,lp=0,grain=0;
            for(let i=0;i<frames;i++) {
                const t=i/rate;if(t>end)break;
                const u=t/end,fc=(2600+pitch*2400)*Math.pow(0.18,u),f=2*sin(Math.PI*min(0.45,fc/rate));
                const noise=random()*2-1;lp+=f*band;const hp=noise-lp-0.9*band;band+=f*hp;
                low+=0.0015*((random()*2-1)-low);grain=0.55+0.45*Math.tanh(low*40);
                out[i]+=soot*band*0.55*grain*min(1,u/0.15)*min(1,(1-u)/0.04+0.2);
            }
        }

        // Embers: sparse sharp pops over a low breathing hiss.
        if(crackle>0) {
            let pop=0,popLow=0,hiss=0,tone=0,toneF=0,toneEnv=0;
            const rateOfPops=crackle*(6+pitch*30)/rate,fall=exp(-1/(rate*0.0025));
            for(let i=0;i<frames;i++) {
                if(random()<rateOfPops){pop=0.3+random()*0.7;if(random()<0.3){toneEnv=0.4*random();toneF=tau*(180+random()*500)/rate;}}
                pop*=fall;toneEnv*=0.9985;tone+=toneF;
                const noise=random()*2-1;popLow+=0.3*(noise-popLow);hiss+=0.02*(noise-hiss);
                out[i]+=crackle*(pop*(noise-popLow)*1.6+toneEnv*sin(tone)+hiss*0.6);
            }
        }

        // Flue: the brick tube's resonance (feedback comb) plus a short slap from the hearth.
        if(flue>0) {
            const comb=Math.round(rate*(0.0025+(1-pitch)*0.006)),slap=Math.round(rate*(0.06+(1-pitch)*0.05)),fb=0.35+flue*0.5;
            const wet=new Float32Array(frames);
            for(let i=0;i<frames;i++)wet[i]=out[i]+(i>=comb?fb*wet[i-comb]:0);
            for(let i=0;i<frames;i++)out[i]=out[i]*(1-flue*0.6)+wet[i]*flue*0.45*(1-fb*0.6)+(i>=slap?wet[i-slap]*flue*0.18:0);
        }

        let peak=0;for(const v of out)peak=max(peak,Math.abs(v));
        if(peak>1e-6)for(let i=0;i<frames;i++)out[i]*=1.1/peak;
        return SoundDSP.finish(out,value('masterVolume',0.5));
    }
}
