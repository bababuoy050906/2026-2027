(() => {
  const C = CONTENT;
  const $ = (id) => document.getElementById(id);
  const timerScene=$('timerScene'), envelopeScene=$('envelopeScene'), letterScene=$('letterScene');
  let audioCtx=null, timerStarted=false, secondsLeft=0, timerHandle=null, startedAt=0;
  function audio(){ if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); if(audioCtx.state==='suspended') audioCtx.resume(); return audioCtx; }
  function tone(freq=720,duration=.055,volume=.025,type='sine'){
    try{const a=audio(),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+duration);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+duration);}catch(e){}
  }
  function showEnvelope(){clearInterval(timerHandle);timerScene.classList.add('hidden');envelopeScene.classList.remove('hidden');}
  function formatTime(ms){
    const total=Math.max(0,Math.ceil(ms/1000)),d=Math.floor(total/86400),h=Math.floor(total%86400/3600),m=Math.floor(total%3600/60),s=total%60;
    return d?`${d}d  ${String(h).padStart(2,'0')} : ${String(m).padStart(2,'0')} : ${String(s).padStart(2,'0')}`:`${String(h).padStart(2,'0')} : ${String(m).padStart(2,'0')} : ${String(s).padStart(2,'0')}`;
  }
  function startTimer(){
    if(timerStarted)return;timerStarted=true;audio();$('beginButton').textContent='The countdown has begun';
    if(C.timerMode==='date'){
      const target=new Date(C.targetDate).getTime();
      if(!Number.isFinite(target)||target<=Date.now()){showEnvelope();return;}
      let last=-1;
      const tick=()=>{const remain=target-Date.now(),s=Math.ceil(remain/1000);$('countdown').textContent=formatTime(remain);if(s!==last){if(s<=10)tone(980,.09,.055,'triangle');else tone(700,.045,.018);last=s;}if(remain<=0){tone(880,.6,.08);showEnvelope();}};
      tick();timerHandle=setInterval(tick,200);
    }else{
      secondsLeft=Math.max(1,Number(C.timerSeconds)||10);startedAt=Date.now();const endsAt=startedAt+secondsLeft*1000;let lastShown=secondsLeft+1;
      const tick=()=>{const remain=Math.max(0,Math.ceil((endsAt-Date.now())/1000));$('countdown').textContent=formatTime(Math.max(0,endsAt-Date.now()));if(remain!==lastShown){tone(remain<=10?980:700,.07,remain<=10?.05:.018,remain<=10?'triangle':'sine');lastShown=remain;}if(remain<=0){clearInterval(timerHandle);tone(880,.6,.08);showEnvelope();}};
      tick();timerHandle=setInterval(tick,100);
    }
  }
  $('beginButton').addEventListener('click',startTimer);
  // Show the real time left before the first tap.
  $('countdown').textContent=formatTime(C.timerMode==='date'?new Date(C.targetDate).getTime()-Date.now():(Number(C.timerSeconds)||10)*1000);
  // Skip button: controlled by the "skip-button" line in index.html.
  if(document.querySelector('meta[name="skip-button"]')?.content.trim().toLowerCase()==='[y]'){
    $('skipButton').classList.remove('hidden');
    $('skipButton').addEventListener('click',()=>{
      clearInterval(timerHandle);audio();
      timerScene.classList.add('hidden');letterScene.classList.remove('hidden');
      window.scrollTo(0,0);initializeLetter();
    });
  }
  if(C.timerMode==='date' && new Date(C.targetDate).getTime()<=Date.now()){timerScene.classList.add('hidden');showEnvelope();}
  const flowerFiles=[
    'babys_breath_01.png','babys_breath_02.png','babys_breath_05.png','babys_breath_06.png','babys_breath_07.png','babys_breath_09.png','babys_breath_12.png','babys_breath_13.png','babys_breath_14.png','babys_breath_18.png',
    'chrysanthemum_01.png','chrysanthemum_02.png','chrysanthemum_04.png','chrysanthemum_07.png','chrysanthemum_09.png','chrysanthemum_10.png','chrysanthemum_11.png','chrysanthemum_13.png',
    'peony_01.png','peony_02.png','rose_02.png','rose_03.png','lily_02.png','hydrangea_02.png'
  ];
  let opening=false;
  function openEnvelope(){
    if(opening)return;opening=true;audio();$('envelopeTap').classList.add('opened');$('envelopeTap').querySelector('.envelope').classList.add('open');
    const burst=$('flowerBurst'),count=94;
    for(let i=0;i<count;i++){
      const img=document.createElement('img');img.className='transition-flower';
      const file=flowerFiles[i%flowerFiles.length];img.src=`assets/flowers/${file}`;
      const accent=/peony|rose|lily|hydrangea/.test(file);
      const angle=Math.random()*Math.PI*2,dist=window.innerWidth*.38+Math.random()*window.innerWidth*.42;
      img.style.setProperty('--x',`${Math.cos(angle)*dist}px`);img.style.setProperty('--y',`${Math.sin(angle)*dist*.72}px`);
      img.style.setProperty('--size',`${accent?90+Math.random()*45:65+Math.random()*52}px`);
      img.style.setProperty('--rot',`${Math.random()*360}deg`);img.style.setProperty('--delay',`${Math.random()*.85}s`);img.style.setProperty('--dur',`${4.8+Math.random()*1.2}s`);
      if(Math.random()>.5)img.style.transform+=' scaleX(-1)';
      burst.appendChild(img);
    }
    $('haze').style.opacity='0';
    setTimeout(()=>$('haze').style.opacity='.94',6200);
    setTimeout(()=>{
      envelopeScene.classList.add('hidden');letterScene.classList.remove('hidden');
      $('haze').style.opacity='0';window.scrollTo(0,0);initializeLetter();
    },7900);
  }
  $('envelopeTap').addEventListener('click',openEnvelope);
  $('envelopeTap').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openEnvelope();}});

  function initializeLetter(){
    $('toName').textContent=C.toName;$('fromName').textContent=C.fromName;$('pageTitle').textContent=C.pageTitle;
    $('songTitle').textContent=C.songTitle;$('songArtist').textContent=C.songArtist;
    const text=$('letterText');text.innerHTML='';
    String(C.letter||'').replace(/\r/g,'').split(/\n\s*\n/).forEach(par=>{
      if(par.trim()){const p=document.createElement('p');p.textContent=par.trim();text.appendChild(p);}
    });
    const rail=$('gifRail');rail.innerHTML='';rail.style.minHeight=`${Math.max(text.scrollHeight,300)}px`;rail.style.justifyContent='space-between';
    (C.gifs||[]).forEach((src,i)=>{
      const frame=document.createElement('div');frame.className='gif-frame';
      frame.style.setProperty('--tilt',`${(i%2?1:-1)*(1+Math.random()*3)}deg`);
      frame.style.setProperty('--w',`${145+Math.random()*50}px`);
      frame.style.setProperty('--align',i%2?'flex-end':'flex-start');
      const img=document.createElement('img');img.src=src;img.alt=`Memory ${i+1}`;
      img.onerror=()=>{frame.innerHTML='<div class="gif-placeholder">a little moment<br>to remember ♡</div>';};
      frame.appendChild(img);rail.appendChild(frame);
    });
    setupSong();setupNightSky();
  }
  let audioElement=null,ytFrame=null,isPlaying=false;
  function youtubeId(url){
    try{const u=new URL(url);if(u.hostname.includes('youtu.be'))return u.pathname.slice(1);if(u.pathname.includes('/shorts/'))return u.pathname.split('/shorts/')[1].split('/')[0];return u.searchParams.get('v');}catch(e){return null;}
  }
  function setupSong(){
    const link=String(C.songLink||'');const button=$('playButton'),status=$('songStatus');
    if(!link||link.includes('[paste')){button.disabled=true;status.textContent='add your song link in content.js';return;}
    const id=youtubeId(link);
    button.addEventListener('click',()=>{
      if(id){
        if(!ytFrame){ytFrame=document.createElement('iframe');ytFrame.allow='autoplay; encrypted-media';ytFrame.title='Song player';ytFrame.width='1';ytFrame.height='1';ytFrame.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&enablejsapi=1`; $('songMount').appendChild(ytFrame);isPlaying=true;}
        else{ytFrame.contentWindow.postMessage(JSON.stringify({event:'command',func:isPlaying?'pauseVideo':'playVideo',args:[]}),'*');isPlaying=!isPlaying;}
      }else{
        if(!audioElement){audioElement=new Audio(link);audioElement.preload='none';audioElement.addEventListener('error',()=>status.textContent='This song link could not be played. You can still enjoy the letter.');}
        if(isPlaying){audioElement.pause();isPlaying=false;}else{audioElement.play().then(()=>{isPlaying=true;}).catch(()=>{status.textContent='This song link could not be played. You can still enjoy the letter.';});}
      }
      button.textContent=isPlaying?'Ⅱ':'▶';button.setAttribute('aria-label',isPlaying?'Pause song':'Play song');$('cassetteCard')?.classList.toggle('playing',isPlaying);document.querySelector('.cassette').classList.toggle('playing',isPlaying);
      if(isPlaying)status.textContent='now playing';else status.textContent='one song, saved for you';
    });
    if(!id){audioElement=new Audio(link);audioElement.addEventListener('ended',()=>{isPlaying=false;button.textContent='▶';document.querySelector('.cassette').classList.remove('playing');});}
  }
  let nightReady=false,firstFirework=false,particles=[],canvas,ctx,raf=null, lastPointer=null, pointerStart=null;
  function setupNightSky(){
    canvas=$('fireworksCanvas');ctx=canvas.getContext('2d');resizeCanvas();window.addEventListener('resize',resizeCanvas);
    const onScroll=()=>{
      // Night starts only once the letter AND the last GIF have scrolled off the top.
      const bottoms=[document.querySelector('.letter-paper'),$('gifRail').lastElementChild]
        .filter(Boolean).map(el=>el.getBoundingClientRect().bottom);
      nightReady=Math.max(...bottoms)<=0;
      $('nightOverlay').style.opacity=nightReady?'1':'0';
      $('fireworkLayer').classList.toggle('hidden',!nightReady);
      $('fireworkLayer').classList.toggle('active',nightReady);
    };
    window.addEventListener('scroll',onScroll,{passive:true});onScroll();
    const layer=$('fireworkLayer');
    layer.addEventListener('pointerdown',e=>{pointerStart={x:e.clientX,y:e.clientY,id:e.pointerId,scrollY:window.scrollY};});
    layer.addEventListener('pointerup',e=>{
      if(!pointerStart||pointerStart.id!==e.pointerId)return;
      const start=pointerStart;const moved=Math.hypot(e.clientX-start.x,e.clientY-start.y);pointerStart=null;
      if(moved>12||Math.abs(window.scrollY-start.scrollY)>2||!nightReady)return;
      if(!firstFirework){firstFirework=true;$('tapAnywhere').classList.add('hidden');launch(e.clientX,e.clientY);setTimeout(()=>{$('finalMessage').textContent=C.finalMessage;$('finalMessage').classList.add('show');},1100);}
      else launch(e.clientX,e.clientY);
    });
    layer.addEventListener('pointercancel',()=>pointerStart=null);
  }
  function resizeCanvas(){if(!canvas)return;const dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.floor(innerWidth*dpr);canvas.height=Math.floor(innerHeight*dpr);canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}
  // Laser-pointer look: each particle drags a tapered neon trail that burns away from the tail.
  const LASERS=['#ff2d55','#ff9f0a','#ffe620','#32ff7e','#18dcff','#4d7cff','#c44dff','#ff4fd8'];
  const TRAIL_MS=420;
  const pick=()=>LASERS[Math.floor(Math.random()*LASERS.length)];
  function launch(x,y){
    const sx=x,sy=innerHeight+8,dx=x+(Math.random()-.5)*80,dy=Math.max(70,y);
    particles.push({type:'rocket',x:sx,y:sy,vx:(dx-sx)/34,vy:(dy-sy)/34,life:34,color:pick(),size:4.5,trail:[]});
    tone(240,.18,.035,'sawtooth');
    if(!raf)raf=requestAnimationFrame(animate);
  }
  function burst(x,y){
    for(let i=0;i<78;i++){const a=Math.random()*Math.PI*2,s=1.2+Math.random()*4.2;particles.push({type:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:50+Math.random()*35,color:pick(),size:2+Math.random()*2,trail:[]});}
    tone(110+Math.random()*80,.35,.045,'triangle');
  }
  function drawLaser(p,now){
    const t=p.trail,n=t.length;if(!n)return;
    ctx.strokeStyle=ctx.fillStyle=p.color;
    // soft glow around the whole beam
    ctx.globalAlpha=.18;ctx.lineWidth=p.size*3;ctx.beginPath();ctx.moveTo(t[0].x,t[0].y);
    for(const q of t)ctx.lineTo(q.x,q.y);
    ctx.stroke();
    // solid beam, thin at the tail and full at the tip
    ctx.globalAlpha=1;
    for(let i=1;i<n;i++){
      const k=Math.max(0,1-(now-t[i].t)/TRAIL_MS)*(i/(n-1));
      ctx.lineWidth=p.size*k;ctx.beginPath();ctx.moveTo(t[i-1].x,t[i-1].y);ctx.lineTo(t[i].x,t[i].y);ctx.stroke();
    }
    // bright dot at the tip while the particle is alive
    if(p.life>0){
      ctx.beginPath();ctx.arc(p.x,p.y,p.size*.75,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,p.size*.3,0,Math.PI*2);ctx.fill();
    }
  }
  function animate(){
    const now=performance.now();
    ctx.clearRect(0,0,innerWidth,innerHeight);
    ctx.lineCap='round';ctx.lineJoin='round';
    const exploded=[];
    for(const p of particles){
      if(p.life>0){
        p.x+=p.vx;p.y+=p.vy;p.life--;
        if(p.type==='spark'){p.vy+=.035;p.vx*=.985;p.vy*=.985;}
        p.trail.push({x:p.x,y:p.y,t:now});
        if(p.life<=0&&p.type==='rocket')exploded.push(p);
      }
      while(p.trail.length&&now-p.trail[0].t>TRAIL_MS)p.trail.shift();
      drawLaser(p,now);
    }
    ctx.globalAlpha=1;
    particles=particles.filter(p=>p.life>0||p.trail.length);
    exploded.forEach(p=>burst(p.x,p.y));
    if(particles.length)raf=requestAnimationFrame(animate);else{ctx.clearRect(0,0,innerWidth,innerHeight);raf=null;}
  }
  // On the first load, a date countdown already in the past opens directly to the envelope.
  if(C.timerMode==='date' && new Date(C.targetDate).getTime()<=Date.now()) showEnvelope();
})();
