(() => {
  const monitor = document.querySelector('.community-monitor');
  const canvas = monitor.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  const ink = '#181813', lime = '#e9fc61', paper = '#fff1d2', pink = '#f23c89';
  const mint = '#83d6ad', blue = '#418cd4', plum = '#463347';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function polygon(points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fill();
  }
  function disc(x, y, radius, color) {
    for (let dy = -radius; dy <= radius; dy++) {
      const dx = Math.floor(Math.sqrt(radius * radius - dy * dy));
      rect(x - dx, y + dy, 2 * dx + 1, 1, color);
    }
  }
  function card(x, y, w, h, color) {
    rect(x + 2, y + 3, w, h, ink);
    rect(x, y, w, h, ink);
    rect(x + 2, y + 2, w - 4, h - 4, color);
  }
  function sparkle(x, y, size, color) {
    rect(x - size, y, size * 2 + 1, 1, color);
    rect(x, y - size, 1, size * 2 + 1, color);
  }
  function backdrop(color, detail) {
    rect(0, 0, width, height, color);
    for (let y = 5; y < height; y += 9) {
      for (let x = 3 + (y % 4); x < width; x += 9) rect(x, y, 1, 1, detail);
    }
  }
  function face() {
    rect(0, 0, width, height, lime);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(30, 30); ctx.lineTo(48, 48); ctx.lineTo(30, 66);
    ctx.moveTo(72, 66); ctx.lineTo(102, 66);
    ctx.stroke();
  }
  function photo(x, y, sky, hill) {
    card(x, y, 39, 39, paper);
    rect(x + 4, y + 4, 31, 25, sky);
    disc(x + 26, y + 11, 4, lime);
    polygon([[x+4,y+26],[x+14,y+14],[x+21,y+22],[x+27,y+17],[x+35,y+25],[x+35,y+29],[x+4,y+29]], hill);
    rect(x + 5, y + 32, 10, 2, hill);
  }
  function flickr(p) {
    backdrop('#eaded2', '#c9bbaa');
    disc(23, 10, 4, blue); disc(34, 10, 4, pink);
    photo(-27 + 35*p, 27, mint, plum);
    photo(119 - 34*p, 27, pink, plum);
    photo(46, 22, blue, '#264f4b');
    if (p > 0) {
      for (const x of [25, 63, 102]) {
        polygon([[x-5,69],[x,65],[x+8,65],[x+8,72],[x,72]],pink);
        rect(x,67,2,2,paper);
      }
    }
  }
  function clip(x, y, size, color, frame) {
    card(x, y, size, Math.round(size*.71), paper);
    rect(x+3, y+3, size-6, Math.round(size*.71)-7, color);
    const cx = x + Math.round(size/2);
    if (frame === null) {
      polygon([[cx-5,y+6],[cx-5,y+20],[cx+7,y+13]],paper);
    } else {
      disc(cx, y + 9, 4, ink);
      rect(cx-5, y+14, 11, 6, ink);
      rect(cx+5, y+12-frame, 3, 6, ink);
    }
  }
  function youtube(p) {
    backdrop('#eec9b6','#d4ab98');
    const red = '#db3e4a';
    clip(45, 14, 40, red, null);
    rect(50, 45, 32, 2, ink);
    rect(50, 45, Math.round(32*p), 2, red);
    if (p > 0) {
      rect(65,47,2,7,ink); rect(33,53,66,2,ink);
      clip(17, 56, 32, mint, Math.round(3*Math.sin(Math.PI*Math.min(1,p*2))));
      if (p > .4) clip(82, 56, 32, lime, Math.round(3*Math.sin(Math.PI*(p-.4)/.6)));
    } else {
      sparkle(32,43,4,paper); sparkle(99,29,3,red);
    }
  }
  function platform(x,y,w) {
    rect(x,y,w,height-y,plum); rect(x,y,w,3,lime); rect(x,y+3,w,2,mint);
    for (let i = x+4; i < x+w-3; i+=9) rect(i,y+9,4,2,'#795675');
  }
  function steam(p) {
    backdrop('#243c55','#49627a');
    disc(104,20,8,paper); disc(108,17,7,'#243c55');
    platform(0,62,50); platform(80,62,52);
    const tileY = 34 + Math.round(28*Math.min(1,p*3));
    card(50,tileY,30,8,mint);
    for (let i=53;i<78;i+=6) rect(i,tileY+3,3,2,ink);
    const x = 28 + Math.round(69*Math.max(0,(p-.34)/.66));
    rect(x,46,8,7,paper); rect(x+6,48,2,2,ink); rect(x-2,53,10,6,pink);
    rect(x-2,59,3,3,paper); rect(x+5,59,3,3,paper);
    rect(112,38,2,24,paper); polygon([[114,38],[125,42],[114,47]],pink);
  }
  function terminal(x,y,color) {
    card(x,y,36,29,paper); rect(x+4,y+4,28,17,color);
    rect(x+14,y+29,8,4,ink); rect(x+8,y+33,21,2,ink);
  }
  function record(x,y,r) {
    disc(x,y,r,ink); disc(x,y,Math.max(3,Math.floor(r*.46)),pink); rect(x,y,2,2,paper);
  }
  function napster(p) {
    backdrop('#a9c9c2','#87b1aa');
    terminal(7,26,lime); terminal(87,26,lime);
    record(25,38,7);
    rect(25,66,83,2,ink); rect(25,61,2,6,ink); rect(106,61,2,6,ink);
    if (p > 0) {
      const x = 25 + 81*p;
      record(x, 64 - 25*Math.pow(Math.abs(2*p-1),5), 6);
    } else sparkle(104,38,3,'#74945e');
  }
  function sleeve(x,y,color) {
    card(x,y,23,23,color);
    disc(x+11,y+11,7,ink); disc(x+11,y+11,3,color);
  }
  function spotify(p) {
    backdrop('#163e34','#285046');
    card(12,15,60,59,mint);
    for (let i=0;i<2;i++) {
      rect(18,22+i*13,9,9,[pink,blue][i]); rect(31,25+i*13,31-i*8,3,ink);
    }
    sleeve(80-57*Math.min(1,p*2),49-3*Math.min(1,p*2),lime);
    if (p>.5) {
      const y=59-38*(p-.5)*2;
      card(83,y,31,44,paper);
      [pink,blue,lime].forEach((color,i)=>{
        rect(87,y+5+10*i,7,7,color); rect(97,y+7+10*i,12,2,ink);
      });
    } else {
      for(let i=0;i<3;i++) {
        rect(84+i*2,22+i*5,19-i*3,2,mint); rect(103-i,24+i*5,4,2,mint);
      }
    }
  }
  function future(p) {
    backdrop(plum,'#5c435d');
    // A question mark built from the same blocks that form a meeting place.
    const question = [[1,0],[2,0],[3,0],[0,1],[4,1],[4,2],[3,3],[2,4],[2,5],[2,7]];
    const house = [[2,0],[1,1],[3,1],[0,2],[4,2],[0,3],[4,3],[0,4],[4,4],[2,4]];
    const colors=[lime,lime,lime,pink,pink,mint,mint,blue,blue,paper];
    question.forEach(([x,y],i)=>{
      const [hx,hy]=house[i];
      const bend=Math.sin(Math.PI*p);
      const dx=48+x*7+(38+hx*12-(48+x*7))*p+(i%2?9:-9)*bend;
      const dy=12+y*8+(22+hy*10-(12+y*8))*p-8*bend;
      rect(dx,dy,8,8,colors[i]); rect(dx,dy,7,1,paper);
    });
    if(p>0) {
      for(const x of [51,74]) {disc(x,77,3,paper);rect(x-4,81,9,5,mint);}
      // Small pixel hands reaching in from either side.
      for(const side of [-1,1]) {
        ctx.save(); ctx.translate(side<0?0:width,0);ctx.scale(-side,1);
        const x=Math.round(9+14*Math.sin(Math.PI*p));
        rect(x-14,47,16,10,blue); rect(x,45,10,10,paper);
        rect(x+6,42,5,6,paper); rect(x+8,46,9,3,paper);ctx.restore();
      }
    }
    sparkle(24,22,3,mint); sparkle(108,61,3,pink);
  }

  const scenes = [
    ['Explore the community monitor',face],
    ['Flickr: tag a photograph and gather a shared album',flickr],
    ['YouTube: play a video reply chain',youtube],
    ['Steam: install a community-made bridge',steam],
    ['Napster: share a record between listeners',napster],
    ['Spotify: share a playlist',spotify],
    ['Future: build a gathering place',future]
  ];
  const dwell = 3000, wipe = 290, actionTime = 1250;
  let index = 0, age = 0, activated = false, actionAge = 0;
  let visible = false, last = null, frame = 0;
  function draw() {
    const p = activated ? Math.min(1, actionAge/actionTime) : 0;
    scenes[index][1](p);
    if (age < dwell || reducedMotion.matches) return;
    const edge = Math.floor(height*(age-dwell)/wipe);
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,width,edge); ctx.clip();
    scenes[(index+1)%scenes.length][1](0); ctx.restore();
    for(let y=edge-3;y<edge+3;y++) {
      for(let x=0;x<width;x+=3) {
        const shade=(x*17+y*23+Math.floor(age/32))%7;
        rect(x,y,3,1,shade<2?ink:shade<5?mint:paper);
      }
    }
  }
  function tick(now) {
    const dt = last === null ? 0 : Math.min(100,now-last);
    last=now; age+=dt; actionAge+=dt;
    if(age >= dwell + (reducedMotion.matches ? 0 : wipe)) {
      index=(index+1)%scenes.length; age=0; activated=false;
      monitor.setAttribute('aria-label',scenes[index][0]);
    }
    draw();
    frame=requestAnimationFrame(tick);
  }
  function updatePlayback() {
    cancelAnimationFrame(frame); last=null;
    if(visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  monitor.addEventListener('click',()=>{
    monitor.querySelector('.monitor-bubble').hidden=true;
    if(index===0) { age=dwell; }
    else { activated=true; actionAge=reducedMotion.matches?actionTime:0; age=0; }
    draw();
  });
  draw();
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting; updatePlayback();
  }).observe(monitor);
  document.addEventListener('visibilitychange',updatePlayback);
})();
