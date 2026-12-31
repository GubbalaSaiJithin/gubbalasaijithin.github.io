/* Interactive 3D sketch. The geometry is illustrative, independent of the project data. */
(()=>{
 const canvas=document.querySelector('#cloud');
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return;
 const root=document.documentElement;
 const forms=[...document.querySelectorAll('[data-form]')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const tau=2*Math.PI, {sin,cos,hypot}=Math;
 const cols=225,rows=66,N=cols*rows;
 let shape='knot',yaw=0,pitch=0,spin=0,drag=null,frame=0;
 const newMesh=()=>new Float32Array(3*N);
 let points=newMesh(),to=newMesh(),from=newMesh();
 const scatter=new Float32Array(N);
 let seed=10572;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function build(form,target){
   for(let i=0;i<cols;i++){
     const u=tau*i/cols;
     // A trefoil with a circular cross-section in a moving normal plane.
     const r=1.73+.73*cos(3*u),d=-2.19*sin(3*u);
     const x=r*cos(2*u),y=r*sin(2*u),z=.97*sin(3*u);
     let tx=d*cos(2*u)-2*y,ty=d*sin(2*u)+2*x,tz=2.91*cos(3*u);
     const n=hypot(tx,ty,tz);
     tx/=n;ty/=n;tz/=n;
     const nx=-ty/hypot(tx,ty),ny=tx/hypot(tx,ty);
     for(let j=0;j<rows;j++){
       const k=i*rows+j,p=k*3;
       const v=tau*j/rows+.26*sin(u*3)+u;
       if(form==='knot'){
         const R=.588+scatter[k];
         target[p]=(x+R*(cos(v)*nx-sin(v)*tz*ny))*.317;
         target[p+1]=(y+R*(cos(v)*ny+sin(v)*tz*nx))*.317;
         target[p+2]=(z+R*sin(v)*(tx*ny-ty*nx))*.317;
       }else if(form==='sphere'){
         const ang=(j+.5)/rows*Math.PI;
         const radius=.83+scatter[k]*.31+.025*sin(4*u+ang*12);
         target[p]=radius*sin(ang)*cos(u);
         target[p+1]=radius*cos(ang);
         target[p+2]=radius*sin(ang)*sin(u);
       }else{
         const a=(i/(cols-1)-.5)*2,b=(j/(rows-1)-.5)*2;
         target[p]=a*1.08;
         target[p+1]=.19*sin(4.6*a+2.6*b)+.13*cos(3.9*b-2*a)+.3*b+scatter[k]*.2;
         target[p+2]=b*.83;
       }
     }
   }
 }
 for(let i=0;i<N;i++)scatter[i]=rand()<.13?(rand()-.27)**3*1.4:(rand()-.5)*.021;
 build(shape,points);
 const stars=Array.from({length:350},()=>[rand()*2-1,rand()*2-1,rand()**3,rand()]);
 // Reuse a tiny atlas of soft dots. No animation work runs when the view is still.
 let atlas;
 function palette(){
   const dark=root.dataset.theme==='dark';
   const colors=dark?[[100,242,251],[74,163,255],[109,111,255],[188,130,255]]:[[0,130,172],[27,98,220],[73,50,203],[128,61,195]];
   atlas=document.createElement('canvas');
   atlas.width=64*16;atlas.height=16;
   const c=atlas.getContext('2d');
   for(let i=0;i<64;i++){
      const n=i/63*2.999,a=Math.floor(n),f=n-a;
      const rgb=colors[a].map((v,j)=>Math.round(v+(colors[a+1][j]-v)*f)).join(',');
      const x=i*16+8;
      const g=c.createRadialGradient(x,8,0,x,8,8);
      for(const [r,alpha] of [[0,1],[.3,.99],[.44,.68],[.57,.14],[1,0]])g.addColorStop(r,'rgba('+rgb+','+alpha+')');
      c.fillStyle=g;c.fillRect(x-8,0,16,16);
   }
 }
 function paint(){
   const dark=root.dataset.theme==='dark';
   const w=canvas.width,h=canvas.height,scale=h*.455;
   ctx.clearRect(0,0,w,h);
   ctx.globalCompositeOperation=dark?'lighter':'source-over';
   const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
   const phi=-.33+spin,cs=cos(phi),ss=sin(phi);
   const size=w/600;
   for(const [x,y,a,c] of stars){
     const dia=(1.8+a*3.1)*size;
     ctx.globalAlpha=(.16+.63*a)*Math.max(0,1-(x*x+y*y)*.68);
     ctx.drawImage(atlas,Math.floor(c*64)*16,0,16,16,w*(x*.5+.5),h*(y*.5+.5),dia,dia);
   }
   for(let i=0,p=0;i<N;i++,p+=3){
      const a=points[p]*ca-points[p+2]*sa;
      const b=points[p]*sa+points[p+2]*ca;
      const v=points[p+1]*cb-b*sb;
      const z=points[p+1]*sb+b*cb;
      const x=a*cs-v*ss,y=a*ss+v*cs;
      const perspective=4.8/(4.8-z);
      const color=Math.max(0,Math.min(63,Math.floor(31+30*x+11*y+6*z)));
      const brightness=Math.max(.08,Math.min(1,.48+.65*z+scatter[i]+.11*cos(i%rows*.76)));
      const diam=(2.8+1.9*brightness)*size*perspective;
      const px=w*.5+x*scale*perspective, py=h*.487+y*scale*perspective;
      ctx.globalAlpha=brightness*(dark?1:.93);
      ctx.drawImage(atlas,color*16,0,16,16,px-diam/2,py-diam/2,diam,diam);
   }
   ctx.globalAlpha=1;
 }
 function settle(){
   if(frame){cancelAnimationFrame(frame);frame=0;points.set(to)}
 }
 function transition(form){
   if(shape===form)return;
   if(frame)cancelAnimationFrame(frame);
   shape=form;from.set(points);build(shape,to);
   const start=performance.now(),y0=yaw,p0=pitch,s0=spin;
   forms.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.form===shape)));
   canvas.setAttribute('aria-label','A 3D point cloud in the shape of a '+(form==='knot'?'torus knot':form));
   function step(t){
     const u=reduce.matches?1:Math.max(0,Math.min(1,(t-start)/700)),q=u*u*(3-2*u);
     for(let i=0;i<points.length;i++)points[i]=from[i]+(to[i]-from[i])*q;
     yaw=y0*(1-q);pitch=p0*(1-q);spin=s0*(1-q)+(form==='knot'?0:.33)*q;
     paint();
     frame=u<1?requestAnimationFrame(step):0;
   }
   step(start);
 }
 forms.forEach(el=>el.onclick=()=>transition(el.dataset.form));
 canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    settle();canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
 };
 let queued=false;
 canvas.onpointermove=e=>{
   if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
   yaw=drag.yaw+(e.clientX-drag.x)*.012;pitch=drag.pitch-(e.clientY-drag.y)*.009;
   if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}
 };
 canvas.onlostpointercapture=()=>{drag=null};
 document.getElementById('rotate').onclick=()=>{settle();yaw+=.42;paint()};
 new MutationObserver(()=>{palette();paint()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
 palette();paint();
 canvas.closest('figure').classList.add('ready');
})();
