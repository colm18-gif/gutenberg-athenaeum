// How the mouse turns the view. Each report from the mouse is gathered here and the view follows it a frame at a time, so
// that nothing whips it round: not a false jump (browsers now and then report hundreds of pixels at once while they hold
// the pointer), not the first report as the pointer is taken, and not what was moved unseen while a room was being built.
(()=>{'use strict';
  const YAW=.0013,PITCH=.0012;   // radians a pixel at the ordinary speed
  const JUMP=160,TIMES=4;        // a report this long, and this many times the one before, is a jump
  const SETTLE=90;               // ms after the pointer is taken in which its reports are let go
  const OWED=.6,AFTER_STALL=.12; // the most turning ever owed, and the most kept after a stall (radians)
  const STALL=200,FOLLOW=30,FASTEST=7;   // ms; how closely the view follows; radians a second
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  window.createMouseLook=()=>{
    let yaw=0,pitch=0,lastX=0,lastY=0,takenAt=-1e9,tookAt=0,seenYaw=null;
    const clear=()=>{yaw=pitch=0;lastX=lastY=0;seenYaw=null};
    return {
      clear,
      taken(now){clear();takenAt=now},
      // dx, dy in pixels; `held` is whether the browser holds the pointer, when its reports cannot be trusted.
      move(dx,dy,speed,held,now){
        if(held){
          if(now-takenAt<SETTLE)return false;
          const size=Math.hypot(dx,dy),last=Math.hypot(lastX,lastY),onward=dx*lastX+dy*lastY>0;
          lastX=dx;lastY=dy;
          if(size>JUMP&&(size>last*TIMES||!onward))return false;
        }
        yaw=clamp(yaw-dx*YAW*speed,-OWED,OWED);pitch=clamp(pitch-dy*PITCH*speed,-OWED,OWED);return true;
      },
      // The turn to make this frame. `facing` is the reader's yaw: if they have been stood somewhere else, nothing is owed.
      take(dt,now,facing){
        if(seenYaw!==null&&Math.abs(facing-seenYaw)>.5)yaw=pitch=0;
        if(now-tookAt>STALL){yaw=clamp(yaw,-AFTER_STALL,AFTER_STALL);pitch=clamp(pitch,-AFTER_STALL,AFTER_STALL)}
        tookAt=now;
        const share=1-Math.exp(-FOLLOW*dt),most=FASTEST*dt;
        const step=v=>Math.abs(v)<.0002?v:clamp(v*share,-most,most),y=step(yaw),p=step(pitch);
        yaw-=y;pitch-=p;seenYaw=facing+y;return {yaw:y,pitch:p};
      }
    };
  };
  // The reader's own setting, as a percentage of the ordinary speed.
  window.ATHENAEUM_LOOK_SPEED={least:25,most:250,ordinary:100,read(v){const n=Number(v);return n?clamp(n,25,250)/100:1}};
})();
