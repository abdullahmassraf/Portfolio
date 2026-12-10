(() => {
  const collection = document.querySelector('#projects .projects-grid');
  const cards = [...collection.querySelectorAll('.project-card')];
  const hero = document.querySelector('#hero');
  hero.after(collection.closest('#projects'));
  collection.closest('#projects').after(document.querySelector('#about'));

  // Keep the original engineering gallery and Aether media/markup. Move only its card.
  const aetherCard = document.getElementById('expand-aether').closest('.project-card');
  const digital = document.createElement('section');
  digital.className = 'section';
  digital.id = 'digital-projects';
  digital.innerHTML = `
    <div class="hud-label">004.1 / Portfolio</div>
    <h2 class="section-title fade-up">Digital Projects</h2>
    <p class="section-sub fade-up">Interactive engineering software and design tools.</p>
    <div class="projects-grid">
      <div id="project-x-axis" class="project-card project-card--wide fade-up corner-decor">
        <div class="viewer-header">
          <span class="viewer-label">006 / X-Axis Control</span>
          <span class="viewer-label">Web Application</span>
        </div>
        <a class="x-axis-preview" href="apps/x-axis/" aria-label="Open X-Axis Control application">
          <img class="x-axis-preview-dark" src="assets/projects/x-axis/preview-dark.webp" width="1672" height="941" loading="lazy" alt="X-Axis Control dark-mode project concept"/>
          <img class="x-axis-preview-light" src="assets/projects/x-axis/preview-light.webp" width="1672" height="941" loading="lazy" alt="X-Axis Control light-mode presentation preview"/>
        </a>
        <div class="card-body">
          <div class="card-tags">
            <span class="tag highlight">Software</span><span class="tag">Three.js</span><span class="tag">JavaScript</span><span class="tag">Arduino</span><span class="tag">Web Serial / WebUSB</span><span class="tag">Motion Control</span>
          </div>
          <div class="card-title"><a href="apps/x-axis/">X-Axis Control — Interactive Motion Controller</a></div>
          <div class="card-desc">A browser-based engineering application developed for Arduino-controlled linear motion. The interface combines interactive 3D mechanical visualization with jogging, joystick and distance-based movement, motor calibration, diagnostics and controller communication. Hardware firmware currently supports the X-axis only.</div>
          <a class="btn-base v-btn x-axis-launch" href="apps/x-axis/">Launch application ↗</a>
          <p class="x-axis-note">Explore the interface without hardware. Physical motion requires a supported Arduino controller and explicit browser permission. Project imagery includes presentation previews.</p>
        </div>
      </div>
    </div>`;
  digital.querySelector('.projects-grid').prepend(aetherCard);
  const digitalDivider = document.createElement('div');
  digitalDivider.className = 'divider';
  collection.closest('#projects').after(digitalDivider, digital);

  // Correct the rendered contact link without rewriting the 10 MB embedded-model HTML.
  for (const link of document.querySelectorAll('a[href="https://linkedin.com/in/abdullahmassraf"]')) {
    link.href = 'https://ca.linkedin.com/in/abdullah-massraf-a45a14289';
    for (const node of link.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent = node.textContent.replace('linkedin.com/in/abdullahmassraf', 'linkedin.com/in/abdullah-massraf-a45a14289');
      }
    }
  }
  mountProjectHero(hero).catch(error => console.warn('Project scan unavailable:', error));

  for (const id of ['rover', 'cnc', 'cnc2', 'actuator']) {
    const viewer = document.getElementById('viewer-' + id);
    const poster = document.createElement('div');
    poster.className = 'motion-poster';
    const artwork = new Image(880, 550);
    artwork.src = 'assets/projects/' + id + '-solid.webp';
    artwork.alt = viewer.closest('.project-card').querySelector('.card-title').textContent.trim();
    poster.append(artwork);
    const modelArea = document.createElement('div');
    modelArea.className = 'model-area';
    viewer.before(modelArea);
    const toggle = document.getElementById('toggle-' + id);
    toggle.setAttribute('aria-controls', viewer.id);
    toggle.setAttribute('aria-expanded', 'false');
    const actions = toggle.parentElement;
    actions.classList.add('model-actions');
    modelArea.append(viewer, poster, actions);
    poster.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const bounds = poster.getBoundingClientRect();
      poster.style.setProperty('--spot-x', event.clientX - bounds.left + 'px');
      poster.style.setProperty('--spot-y', event.clientY - bounds.top + 'px');
    });
  }

  for (const card of cards) {
    card.querySelector('.card-body').append(card.querySelector('.expand-btn'));
  }

  const rover = document.getElementById('viewer-rover').closest('.project-card');
  const prototype = rover.querySelector('.rover-photo-block').cloneNode(true);
  prototype.classList.add('feature-photo');
  rover.append(prototype);

  const gallery = document.createElement('div');
  gallery.className = 'project-orbit';
  gallery.setAttribute('role', 'group');
  gallery.setAttribute('aria-label', 'Browse engineering projects');
  const stage = document.createElement('div');
  stage.className = 'orbit-stage';
  stage.tabIndex = 0;
  stage.setAttribute('aria-label', 'Project gallery. Use the left and right arrow keys to browse.');
  const controls = document.createElement('div');
  controls.className = 'orbit-controls';

  const makeButton = (label, action) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    return button;
  };

  let active = 0;
  let start;
  let dragged = false;
  const count = document.createElement('span');
  count.className = 'orbit-count';
  count.setAttribute('aria-hidden', 'true');
  const announcement = document.createElement('span');
  announcement.className = 'orbit-announcement';
  announcement.setAttribute('aria-live', 'polite');
  const title = document.createElement('a');
  title.className = 'orbit-title';

  const xAxisCard = digital.querySelector('#project-x-axis');
  const slides = [...cards, xAxisCard].map((card, index) => {
    const isXAxis = card === xAxisCard;
    if (!isXAxis) card.id = 'project-' + card.querySelector('.expand-btn').id.replace('expand-', '');
    const label = card.querySelector('.card-title').textContent.trim();
    const slide = document.createElement('a');
    slide.href = '#' + card.id;
    slide.addEventListener('click', event => {
      if (dragged) {
        event.preventDefault();
      } else if (index !== active) {
        event.preventDefault();
        select(index);
      }
    });
    slide.className = 'orbit-slide';
    slide.setAttribute('aria-label', label);
    if (isXAxis) {
      slide.classList.add('orbit-x-axis');
      stage.append(slide);
      return { slide, label, id: card.id, xAxis: true };
    }
    const modelId = card.querySelector('.toggle-3d')?.id.replace('toggle-', '');
    const artwork = card.querySelector('.motion-poster img, .aether-media img').cloneNode(true);
    if (modelId) artwork.src = 'assets/projects/' + modelId + '.webp';
    artwork.removeAttribute('aria-label');
    artwork.setAttribute('aria-hidden', 'true');
    artwork.setAttribute('draggable', 'false');
    slide.append(artwork);
    stage.append(slide);
    return { slide, label, id: card.id, modelId };
  });

  function select(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach(({ slide }, position) => {
      const half = Math.floor((slides.length - 1) / 2);
      const offset = (position - active + slides.length + half) % slides.length - half;
      slide.style.setProperty('--offset', offset);
      slide.style.setProperty('--distance', Math.abs(offset));
      slide.style.zIndex = String(5 - Math.abs(offset));
      slide.tabIndex = offset === 0 ? 0 : -1;
      slide.setAttribute('aria-current', offset === 0 ? 'true' : 'false');
    });
    const current = slides[active];
    title.textContent = current.label;
    title.href = '#' + current.id;
    count.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    announcement.textContent = current.label;
  }

  const previous = makeButton('←', () => select(active - 1));
  previous.setAttribute('aria-label', 'Previous project');
  const next = makeButton('→', () => select(active + 1));
  next.setAttribute('aria-label', 'Next project');
  controls.append(previous, count, next);
  gallery.append(stage, controls, title, announcement);
  collection.before(gallery);
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(active + (event.key === 'ArrowRight' ? 1 : -1));
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = { x: event.clientX, y: event.clientY };
    dragged = false;
  });
  stage.addEventListener('pointercancel', () => { start = undefined; });
  window.addEventListener('pointerup', event => {
    if (!start) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    start = undefined;
    if (Math.abs(x) < 34 || Math.abs(x) < Math.abs(y)) return;
    dragged = true;
    select(active + (x < 0 ? 1 : -1));
    window.setTimeout(() => { dragged = false; }, 250);
  });
  select(0);
  animateGalleryClouds(stage, slides);
  mountXAxisGalleryModel(stage, slides.find(item => item.xAxis).slide);
})();

const showcaseVideo = document.querySelector('.aether-media video');
let videoOnscreen = false;
function syncShowcasePlayback() {
  if (videoOnscreen && !document.hidden) {
    showcaseVideo.play().catch(() => { showcaseVideo.controls = true; });
  } else {
    showcaseVideo.pause();
  }
}
new IntersectionObserver(([entry]) => {
  videoOnscreen = entry.isIntersecting;
  syncShowcasePlayback();
}).observe(showcaseVideo);
document.addEventListener('visibilitychange', syncShowcasePlayback);


/* The supplied X_Axis_Assembly GLB matches the controller's parametric
 * geometry. Reconstitute its 35 mesh definitions and repeated instances
 * with the same dimensions, transforms, and PBR colors, without loading
 * controller code or accessing any hardware. */
function mountXAxisGalleryModel(stage, slide) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer, scene, camera, pivot, frame, visible = false, loading = false, failed = false;
  let last = -Infinity;
  const fallback = document.createElement('span');
  fallback.className = 'orbit-x-axis-status';
  fallback.textContent = 'Loading 3D model…';
  slide.append(fallback);

  async function initialize() {
    loading = true;
    try {
      const T = await ensureThree();
      renderer = new T.WebGLRenderer({alpha:true, antialias:true, powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
      renderer.setSize(480,300,false);
      renderer.outputEncoding = T.sRGBEncoding;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.domElement.setAttribute('aria-hidden','true');
      scene = new T.Scene();
      // Neutral studio reflections make metallic surfaces visible in both themes.
      const studio = new T.Scene();
      studio.background = new T.Color(0x777777);
      for (const [x,y,z,w,h,intensity] of [[0,4,0,7,7,3],[4,1,2,4,5,2],[-4,2,-1,5,6,2],[0,1,5,6,5,2],[0,-4,0,7,7,.8]]) {
        const panel = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({color:new T.Color(intensity,intensity,intensity),side:T.DoubleSide,toneMapped:false}));
        panel.position.set(x,y,z); panel.lookAt(0,0,0); studio.add(panel);
      }
      const pmrem = new T.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(studio,.04).texture;
      pmrem.dispose();
      studio.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
      const key = new T.DirectionalLight(0xffffff,1.6);key.position.set(2,4,3);scene.add(key);
      const rim = new T.DirectionalLight(0xff3040,.5);rim.position.set(-2,1,-2);scene.add(rim);
      const ambient = new T.HemisphereLight(0xffffff,0x777777,.5);scene.add(ambient);
      const mat = (r,g,b,metalness,roughness,envMapIntensity=1) => new T.MeshStandardMaterial({color:new T.Color(r,g,b),metalness,roughness,envMapIntensity});
      const black=mat(.011612245,.012286488,.015208514,.6,.45,1.6);
      const steel=mat(.672443157,.686685312,.723055129,1,.28,2.2);
      const steel2=mat(.456411023,.473531496,.508881321,1,.34,2);
      const hole=mat(.001214108,.001214108,.001214108,0,.95);
      // Recreate the brushed-metal finish without an external image dependency.
      const brush=document.createElement('canvas');brush.width=512;brush.height=64;
      const ctx=brush.getContext('2d');ctx.fillStyle='#808080';ctx.fillRect(0,0,512,64);
      let seed=723;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      for(let i=0;i<1100;i++){const v=rnd()>.5?255:0;ctx.fillStyle='rgba('+v+','+v+','+v+','+(rnd()*.09)+')';ctx.fillRect(rnd()*512,rnd()*64,20+rnd()*140,1);}
      const bump=new T.CanvasTexture(brush);bump.wrapS=bump.wrapT=T.RepeatWrapping;steel.bumpMap=bump;steel.bumpScale=.5;
      // Same seven-segment rounded box topology as the supplied assembly.
      // RoundedBoxGeometry algorithm: the central flat faces retain their
      // full dimensions while the corner grid maps to a spherical radius.
      function rb(w,h,d,r,m) {
        const g=new T.BoxGeometry(1,1,1,7,7,7).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3();
        const half=new T.Vector3(w/2-r,h/2-r,d/2-r);
        for(let i=0;i<p.count;i++){
          v.fromBufferAttribute(p,i);
          v.x-=Math.sign(v.x)/14;v.y-=Math.sign(v.y)/14;v.z-=Math.sign(v.z)/14;v.normalize();
          n.setXYZ(i,v.x,v.y,v.z);
          p.setXYZ(i,Math.sign(v.x)*half.x+v.x*r,Math.sign(v.y)*half.y+v.y*r,Math.sign(v.z)*half.z+v.z*r);
        }
        return new T.Mesh(g,m);
      }
      const cyl=(r,l,m,seg=40)=>{const g=new T.CylinderGeometry(r,r,l,seg);g.rotateZ(Math.PI/2);return new T.Mesh(g,m);};
      const assembly=new T.Group();pivot=new T.Group();pivot.add(assembly);scene.add(pivot);
      const put=(m,x,y,z,g=assembly)=>{m.position.set(x,y,z);g.add(m);return m;};
      put(rb(376,4,54,1,black),130,-2,0);put(rb(360,6,44,1.5,steel),130,3,0);
      const mx=new T.Matrix4();
      const holes=new T.InstancedMesh(new T.CylinderGeometry(2.3,2.3,.4,16),hole,26);let k=0;
      for(let i=0;i<13;i++)for(const z of[-17,17]){mx.makeTranslation(-30+i*27,6.1,z);holes.setMatrixAt(k++,mx);}assembly.add(holes);
      for(const x of[-10,295]){
        put(rb(22,34,34,2,black),x,23,0);put(cyl(7,23,steel),x,27,0);
        for(const z of[-12,12])put(cyl(2,.8,steel2,12),x,40.2,z);
      }
      put(rb(40,42,42,3,black),-80,27,0);put(rb(6,42,42,2,steel),-57,27,0);
      put(cyl(11,2,steel2),-53,27,0);put(cyl(2.5,26,steel2,24),-42,27,0);
      for(const y of[11.5,42.5])for(const z of[-15.5,15.5])put(cyl(1.4,1,hole,12),-53.6,y,z);
      put(cyl(9,26,steel),-40,27,0);for(const x of[-50,-44,-36,-30])put(cyl(9.25,1.2,black),x,27,0);
      put(cyl(4,332,steel2,24),135,27,0);
      const tg=new T.TorusGeometry(4.3,.9,6,18);tg.rotateY(Math.PI/2);
      const rings=new T.InstancedMesh(tg,steel2,150);
      for(let i=0;i<150;i++){mx.makeTranslation(-28+i*2.2,27,0);rings.setMatrixAt(i,mx);}assembly.add(rings);
      // Carriage position is 140 in the uploaded GLB, not the app's startup position.
      const carriage=new T.Group();carriage.position.x=140;assembly.add(carriage);
      put(rb(52,38,38,2,steel),0,27,0,carriage);put(rb(52,4,38,1,black),0,10,0,carriage);put(rb(52,3,38,1,steel2),0,45,0,carriage);
      for(const x of[-17,17])for(const z of[-11,11])put(new T.Mesh(new T.CylinderGeometry(2.4,2.4,.5,16),hole),x,46.7,z,carriage);
      for(const z of[-10,10])put(cyl(2.2,.6,hole,16),26.2,33,z,carriage);
      // Uploaded model spans x=-100 to 318; center and scale for the orbit stage.
      assembly.scale.setScalar(1/418);assembly.position.set(-109/418,-22/418,0);
      camera=new T.PerspectiveCamera(28,480/300,.01,20);camera.position.set(.05,.55,1.65);camera.lookAt(0,0,0);
      pivot.rotation.y=-.3;
      renderer.render(scene,camera);
      slide.append(renderer.domElement);fallback.remove();
    } catch(error) {
      failed=true;fallback.textContent='3D preview unavailable';console.warn('X-axis gallery model unavailable:',error);
      if(renderer){renderer.dispose();renderer=null;}
    } finally {loading=false;sync();}
  }
  function draw(time) {
    frame=undefined;
    if(!visible||document.hidden||reduced.matches||slide.getAttribute('aria-current')!=='true')return;
    if(time-last>=42){last=time;pivot.rotation.y=time*.00029;pivot.position.y=Math.sin(time/1700)*.018;renderer.render(scene,camera);}
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    if(!visible||document.hidden){if(frame!==undefined)cancelAnimationFrame(frame);frame=undefined;return;}
    if(!renderer&&!loading&&!failed){void initialize();return;}
    if(!renderer||loading||failed)return;
    const active=slide.getAttribute('aria-current')==='true';
    if(reduced.matches||!active){
      if(frame!==undefined)cancelAnimationFrame(frame);frame=undefined;
      pivot.rotation.y=-.3;pivot.position.y=0;renderer.render(scene,camera);
    }else if(frame===undefined){frame=requestAnimationFrame(draw);}
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(stage);
  new MutationObserver(sync).observe(slide,{attributes:true,attributeFilter:['aria-current']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
}
