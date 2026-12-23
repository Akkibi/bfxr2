// Every recipe sets all layers, so a category never inherits another category's layers.
const SLEIGHR_SILENT={bells:0,chimes:0,voice:0,thump:0,soot:0,crackle:0,flue:0};
class Sleighr extends PresetSynth {
    name='Sleighr';
    canvas_bg_logo = 'img/logo_sleighr.svg';
    tooltip='Sleigh bells, Christmas chimes, laughs, chimneys and firesides.';
    static DSP=Sleighr_DSP;
    param_info=[
        ...PresetSynth.common_params,
        ['Duration','Seconds.','duration',1.2,0.1,5],
        ['Hits','Number of shakes, notes, laughs or steps.','hits',4,1,16],
        ['Onset','When the first hit lands.','onset',0,0,1],
        ['Spread','Spread the hits over the rest of the sound.','spread',0.6,0,1],
        ['Swing','Irregular timing between hits.','swing',0.2,0,1],
        ['Pitch','Bell size, voice depth and chime register.','pitch',0.5,0,1],
        ['Bells','Sleigh bell shakes on each hit.','bells',0.7,0,1],
        ['Chimes','Glockenspiel notes on each hit.','chimes',0,0,1],
        ['Melody','Chimes walk up (positive) or down (negative).','rise',0.5,-1,1],
        ['Mood','Minor (low) or major (high) chime scale.','mood',1,0,1],
        ['Voice','A deep "ho" on each hit.','voice',0,0,1],
        ['Thump','Soft low impact on each hit.','thump',0,0,1],
        ['Soot','Noise sliding down until the first hit.','soot',0,0,1],
        ['Crackle','Fireplace embers popping.','crackle',0,0,1],
        ['Flue','Ring everything inside a brick chimney.','flue',0,0,1]
    ];
    recipes=[
        {name:'Sleigh Bells',id:'sleigh_bells',tip:'A sleigh passing with its harness bells shaking.',values:{...SLEIGHR_SILENT,duration:[1.2,2.4],hits:[6,12],onset:[0,0.05],spread:[0.75,0.95],swing:[0.1,0.3],pitch:[0.4,0.7],bells:[0.85,1],thump:[0,0.15]}},
        {name:'Jingle Shake',id:'jingle_shake',tip:'One or two quick shakes of a bell strap.',values:{...SLEIGHR_SILENT,duration:[0.25,0.5],hits:[1,2],onset:0,spread:[0.2,0.5],swing:[0,0.2],pitch:[0.45,0.85],bells:[0.8,1]}},
        {name:'Ho Ho Ho',id:'ho_ho_ho',tip:'A deep jolly three-part laugh.',values:{...SLEIGHR_SILENT,duration:[1.1,1.6],hits:3,onset:[0.02,0.06],spread:[0.75,0.9],swing:[0,0.1],pitch:[0.1,0.35],voice:1,bells:[0,0.25],flue:[0,0.2]}},
        {name:'Chimney Drop',id:'chimney_drop',tip:'Sliding down a sooty chimney onto the hearth.',values:{...SLEIGHR_SILENT,duration:[1,1.8],hits:1,onset:[0.55,0.75],spread:0.3,swing:0,pitch:[0.2,0.5],soot:[0.7,1],thump:[0.8,1],bells:[0,0.3],flue:[0.45,0.8]}},
        {name:'Present Drop',id:'present_drop',tip:'A wrapped box set down on the floor.',values:{...SLEIGHR_SILENT,duration:[0.3,0.6],hits:[1,2],onset:[0,0.02],spread:[0.1,0.3],swing:[0,0.3],pitch:[0.3,0.6],thump:[0.7,1],bells:[0,0.25]}},
        {name:'Christmas Magic',id:'christmas_magic',tip:'A rising sparkle of chimes and bells.',values:{...SLEIGHR_SILENT,duration:[0.9,1.6],hits:[4,7],onset:0,spread:[0.4,0.7],swing:[0,0.1],pitch:[0.5,0.8],chimes:[0.8,1],rise:[0.6,1],mood:1,bells:[0.1,0.35]}},
        {name:'Rooftop Hooves',id:'rooftop_hooves',tip:'Reindeer trotting over a snowy roof.',values:{...SLEIGHR_SILENT,duration:[1.2,2.2],hits:[6,12],onset:0,spread:[0.8,0.95],swing:[0.3,0.6],pitch:[0.35,0.6],thump:[0.4,0.7],bells:[0.3,0.6],soot:[0,0.1]}},
        {name:'Lump of Coal',id:'lump_of_coal',tip:'A falling minor phrase for a disappointment.',values:{...SLEIGHR_SILENT,duration:[0.9,1.4],hits:[3,4],onset:0,spread:[0.6,0.8],swing:[0,0.1],pitch:[0.2,0.4],chimes:[0.7,0.9],rise:[-1,-0.6],mood:0,flue:[0.2,0.4]}},
        {name:'Fireside',id:'fireside',tip:'Logs crackling in the hearth.',values:{...SLEIGHR_SILENT,duration:[2.5,4],hits:1,onset:[0.1,0.6],pitch:[0.2,0.5],crackle:[0.6,1],thump:[0,0.15],flue:[0.1,0.3]}},
        {name:'Snow Puff',id:'snow_puff',tip:'A soft brush of falling snow or soot.',values:{...SLEIGHR_SILENT,duration:[0.2,0.45],hits:1,onset:0,spread:0.2,swing:0,pitch:[0.5,0.8],soot:[0.7,1],thump:[0,0.2]}}
    ];
    constructor(){super();this.initialize_presets();}
    set_param(name,value,checkLocked=false){
        super.set_param(name,value,checkLocked);
        if(name==='hits'&&!(checkLocked&&this.locked_params[name]))this.params.hits=Math.round(this.params.hits);
    }
}
