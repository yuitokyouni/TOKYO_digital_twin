// All oscillators and noise buffers are local to the game. No audio context
// is opened before the player's first gesture on the sound control.
export function soundscape(){
  let ctx, master, road, wind, hum, noise;
  let enabled=false, paused=false, lastTime=0, stride=.48, side=1;

  const out=(node,destination)=>{node.connect(destination);return node;};
  const gain=(dst,volume=0)=>{
    const g=out(ctx.createGain(),dst); g.gain.value=volume;return g;
  };
  const filter=(dst,type,hz,q=.6)=>{
    const f=out(ctx.createBiquadFilter(),dst);
    f.type=type;f.frequency.value=hz;f.Q.value=q;return f;
  };
  const glide=(param,target,time=.065)=>param.setTargetAtTime(target,ctx.currentTime,time);
  function oscillator(dst,type,hz,t=ctx.currentTime,end){
    const o=out(ctx.createOscillator(),dst);
    o.type=type;o.frequency.value=hz;o.start(t);
    if(end!==undefined)o.stop(end);
    return o;
  }
  function hiss(dst,t=ctx.currentTime,end){
    const source=out(ctx.createBufferSource(),dst);
    source.buffer=noise;source.loop=true;
    source.start(t,Math.random()*noise.duration);
    if(end!==undefined)source.stop(end);
  }
  function start(){
    const Engine=window.AudioContext||window.webkitAudioContext;
    if(!Engine)return;
    ctx=new Engine();
    master=gain(ctx.destination);
    const clean=filter(master,'highpass',43);
    const rate=ctx.sampleRate;
    noise=ctx.createBuffer(1,Math.round(2.3*rate),rate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    // Narrow, distant rumble plus a soft, high-frequency tyre wash.
    road=gain(clean,.047);hiss(filter(road,'bandpass',286,.56));
    wind=gain(clean);hiss(filter(wind,'lowpass',1520));
    hum=gain(clean,.0028);
    oscillator(hum,'sine',99.7);
    oscillator(hum,'sine',100.19);
  }
  const audible=()=>ctx && enabled && !paused;
  function mix(){
    if(!ctx)return;
    glide(master.gain,audible()?.55:0,.022);
    lastTime=ctx.currentTime;
  }
  function set(on){
    enabled=!!on;
    try{
      if(enabled&&!ctx)start();
      if(enabled&&ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
      mix();
    }catch{enabled=false;}
  }
  function pause(p){
    paused=!!p;
    if(!paused&&enabled&&ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
    mix();
  }
  function envelope(t,attack,hold,tail,level,dst=master){
    const amp=gain(dst),a=amp.gain;
    a.setValueAtTime(0,t);
    a.linearRampToValueAtTime(level,t+attack);
    a.setValueAtTime(level,t+attack+hold);
    a.exponentialRampToValueAtTime(.00001,t+attack+hold+tail);
    return amp;
  }
  function tone(hz,t,len,amp,type='sine',hold=0){
    const g=envelope(t,.009,hold,len,amp);
    return oscillator(g,type,hz,t,t+.014+hold+len);
  }
  function foot(t,speed){
    side=-side;
    const level=.047+.016*Math.min(speed,4);
    const tap=tone(151+side*7,t,.09,level*.78);
    tap.frequency.exponentialRampToValueAtTime(68,t+.081);
    hiss(filter(envelope(t,.003,.003,.082,level),'bandpass',1010+side*134,.73),t,t+.094);
    hiss(filter(envelope(t+.044,.008,.004,.098,level*.48),'bandpass',1780,.85),t+.044,t+.164);
  }
  function update(speed,inside){
    if(!audible())return;
    const t=ctx.currentTime,dt=Math.max(0,Math.min(.1,t-lastTime));
    if(dt<.013)return;
    lastTime=t;
    const s=Math.min(36,Math.abs(speed)||0);
    glide(wind.gain,inside?0:.012);glide(road.gain,inside?.008:.064);
      if(s>.32){
        stride+=dt*Math.min(3.32,1+s*.59);
        if(stride>=1){stride-=1;foot(t,s);}
      }else stride=.54;
  }
  return {set,update,pause};
}
