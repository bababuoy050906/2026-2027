(() => {
  const C = CONTENT;
  const $ = (id) => document.getElementById(id);
  // True when a value is empty or still a "[paste ... here]" placeholder.
  const isPlaceholder = (v) => !String(v||'').trim() || /^\[paste[^\]]*\]$/i.test(String(v).trim());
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
      // Jump to the envelope; tapping it plays the flower transition as usual.
      audio();showEnvelope();
    });
  }
  if(C.timerMode==='date' && new Date(C.targetDate).getTime()<=Date.now()){timerScene.classList.add('hidden');showEnvelope();}
  // Flower artwork is intentionally repeated in a dense, full-screen collage.
  // The video uses a wave of blossoms that becomes a wall of flowers, not a few scattered sprites.
  const babyBreath=['babys_breath_01.png','babys_breath_02.png','babys_breath_05.png','babys_breath_06.png','babys_breath_07.png','babys_breath_09.png','babys_breath_12.png','babys_breath_13.png','babys_breath_14.png','babys_breath_18.png'];
  const chrysanthemums=['chrysanthemum_01.png','chrysanthemum_02.png','chrysanthemum_04.png','chrysanthemum_07.png','chrysanthemum_09.png','chrysanthemum_10.png','chrysanthemum_11.png','chrysanthemum_13.png'];
  const accents=['peony_01.png','peony_02.png','rose_02.png','rose_03.png','lily_02.png','hydrangea_02.png'];
  const pickFlower=a=>a[Math.floor(Math.random()*a.length)];
  // Load the artwork early so no blossom is missing when the envelope is tapped.
  const preloaded=[...babyBreath,...chrysanthemums,...accents].map(f=>{const im=new Image();im.src=`assets/flowers/${f}`;return im;});
  let opening=false;
  function openEnvelope(){
    if(opening)return;opening=true;audio();playSong();
    $('envelopeTap').classList.add('opened');
    $('envelopeTap').querySelector('.envelope').classList.add('open');
    // Let the flap open first, then bloom out of the envelope.
    setTimeout(bloom,900);
  }
  // Animated with element.animate() and plain pixel values (no CSS variables in keyframes), so iPad browsers fill the whole screen.
  function bloom(){
    const burst=$('flowerBurst'); burst.innerHTML=''; burst.classList.add('active');
    burst.style.background='transparent';
    const w=innerWidth,h=innerHeight;
    const box=$('envelopeTap').getBoundingClientRect(),ox=box.left+box.width/2,oy=box.top+box.height/2;
    const gap=Math.min(135,Math.max(85,w/9)),far=Math.hypot(Math.max(ox,w-ox),Math.max(oy,h-oy));
    const big=[...accents,...accents,...chrysanthemums],small=babyBreath.slice(2);
    let i=0;
    for(let layer=0;layer<2;layer++)
      for(let y=layer*gap/2-gap/2;y<=h+gap;y+=gap)
        for(let x=layer*gap/2-gap/2;x<=w+gap;x+=gap,i++){
          const px=x+(Math.random()-.5)*gap*.5,py=y+(Math.random()-.5)*gap*.5;
          const size=gap*(1.8+Math.random()*.6),rot=Math.random()*360,flip=Math.random()>.5?-1:1;
          const img=document.createElement('img');img.alt='';img.draggable=false;
          img.src=`assets/flowers/${pickFlower(i%6===0?small:big)}`;
          img.style.cssText=`position:absolute;left:${px}px;top:${py}px;width:${size}px;max-width:none;opacity:0;z-index:${Math.floor(Math.random()*6)}`;
          burst.appendChild(img);
          img.animate([
            {opacity:0,transform:`translate(-50%,-50%) translate(${ox-px}px,${oy-py}px) rotate(${rot-35}deg) scale(${.08*flip},.08)`},
            {opacity:1,offset:.2},
            {opacity:1,transform:`translate(-50%,-50%) translate(0px,0px) rotate(${rot}deg) scale(${flip},1)`}
          ],{duration:1500,delay:Math.hypot(px-ox,py-oy)/far*1400+Math.random()*200,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
        }
    // Fill any small gaps with pink once the flowers reach the edges.
    burst.animate([{backgroundColor:'rgba(246,217,213,0)'},{backgroundColor:'rgba(246,217,213,1)'}],{duration:700,delay:2500,fill:'forwards'});
    // Swap to the letter underneath, then dissolve the flowers to reveal it.
    setTimeout(()=>{
      envelopeScene.classList.add('hidden');letterScene.classList.remove('hidden');
      window.scrollTo(0,0);initializeLetter();
      burst.animate([{opacity:1},{opacity:0}],{duration:1500,easing:'ease-in-out',fill:'forwards'});
      setTimeout(()=>{burst.classList.remove('active');burst.innerHTML='';burst.getAnimations().forEach(a=>a.cancel());},1550);
    },4600);
  }
  $('envelopeTap').addEventListener('click',openEnvelope);
  $('envelopeTap').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openEnvelope();}});

  function initializeLetter(){
    $('toName').textContent=C.toName;$('fromName').textContent=C.fromName;$('pageTitle').textContent=C.pageTitle;
    $('signOff').textContent=C.signOff||'';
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
      const showEmpty=()=>{frame.innerHTML='<div class="gif-placeholder">a little moment<br>to remember ♡</div>';};
      // Unfilled slots show the decorative frame without requesting a file.
      if(isPlaceholder(src)){showEmpty();rail.appendChild(frame);return;}
      const img=document.createElement('img');img.src=String(src).trim();img.alt=`Memory ${i+1}`;
      img.onerror=showEmpty;
      frame.appendChild(img);rail.appendChild(frame);
    });
    setupNightSky();
  }
  // Song: starts from the envelope tap. If the browser blocks that, a small player appears.
  const songLink=String(C.songLink||'').trim();
  const spotifyId=(songLink.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]+)/i)||[])[1]||null;
  let audioElement=null,spotify=null,isPlaying=false,songRequested=false;
  function youtubeId(url){
    try{const u=new URL(url);if(u.hostname.includes('youtu.be'))return u.pathname.slice(1);if(!u.hostname.includes('youtube'))return null;if(u.pathname.includes('/shorts/'))return u.pathname.split('/shorts/')[1].split('/')[0];return u.searchParams.get('v');}catch(e){return null;}
  }
  function songState(playing){
    isPlaying=playing;
    document.querySelector('.cassette').classList.toggle('playing',playing);
    $('songStatus').textContent=playing?'now playing':'one song, saved for you';
    if(playing)$('songMount').classList.remove('show');
  }
  function showPlayer(){
    if(isPlaying)return;
    $('songMount').classList.add('show');
    $('songStatus').textContent='tap the player below to start the song';
  }
  function addFrame(src,height,title){
    const f=document.createElement('iframe');f.src=src;f.height=height;f.title=title;f.allow='autoplay; encrypted-media';
    $('songMount').innerHTML='';$('songMount').appendChild(f);
  }
  // Loads the player ahead of time so it is ready when the envelope is tapped.
  function prepareSong(){
    if(isPlaceholder(songLink)){$('songStatus').textContent='add your song link in content.js';return;}
    if(spotifyId){
      const slot=document.createElement('div');$('songMount').appendChild(slot);
      window.onSpotifyIframeApiReady=(api)=>{
        api.createController(slot,{uri:`spotify:track:${spotifyId}`,width:'100%',height:80},(controller)=>{
          spotify=controller;
          controller.addListener('playback_update',e=>songState(!e.data.isPaused));
          controller.addListener('ready',()=>{if(songRequested&&!isPlaying)controller.play();});
        });
      };
      const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;
      document.body.appendChild(script);
    }else if(!youtubeId(songLink)){
      audioElement=new Audio(songLink);audioElement.preload='auto';
      audioElement.addEventListener('playing',()=>songState(true));
      audioElement.addEventListener('pause',()=>songState(false));
      audioElement.addEventListener('error',()=>$('songStatus').textContent='This song link could not be played. You can still enjoy the letter.');
    }
  }
  // Must run directly inside the tap, or browsers refuse to play sound.
  function playSong(){
    if(isPlaceholder(songLink)||songRequested)return;songRequested=true;
    const yt=youtubeId(songLink);
    if(spotifyId){
      if(spotify)spotify.play();
      // Once the letter is showing, offer the player if nothing has started.
      setTimeout(()=>{
        if(isPlaying)return;
        if(!spotify)addFrame(`https://open.spotify.com/embed/track/${spotifyId}`,80,'Song player');
        showPlayer();
      },6500);
    }else if(yt){
      addFrame(`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&playsinline=1`,200,'Song player');
      // YouTube can't report back here, so keep its player visible.
      setTimeout(()=>$('songMount').classList.add('show'),6500);
    }else{
      audioElement.play().catch(()=>{audioElement.controls=true;$('songMount').appendChild(audioElement);setTimeout(showPlayer,6500);});
    }
  }
  prepareSong();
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
