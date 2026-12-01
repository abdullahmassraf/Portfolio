async function makeProjectCloud(id) {
  const { geo, maxDim, solidMat, wireMat } = buildScene(await loadModelBuffer(id));
  const vertices = geo.attributes.position;
  const samples = [];
  const stride = Math.max(1, Math.floor(vertices.count / 81000));
  for (let i = 0; i < vertices.count; i += stride) {
    samples.push(vertices.getX(i) / maxDim, vertices.getY(i) / maxDim, vertices.getZ(i) / maxDim);
  }
  geo.dispose();
  solidMat.dispose();
  wireMat.dispose();
  const points = new THREE.BufferGeometry();
  points.setAttribute('position', new THREE.Float32BufferAttribute(samples, 3));
  const uniforms = { sweep: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=2.1;}',
    fragmentShader: 'uniform float sweep; varying vec3 p; void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float glow=exp(-abs(p.x-sweep)*29.);vec3 c=mix(vec3(.40,.47,.55),vec3(.87,.91,.95),clamp(p.y+.45,0.,1.));gl_FragColor=vec4(mix(c,vec3(1.,.16,.13),glow),1.);}',
  });
  const cloud = new THREE.Points(points, material);
  const scene = new THREE.Scene();
  scene.add(cloud);
  const camera = new THREE.PerspectiveCamera(32, 1, .01, 20);
  camera.position.set(1.25, .82, 1.75);
  camera.lookAt(0, 0, 0);
  return { scene, camera, cloud, uniforms, points, material };
}

async function mountProjectHero(hero) {
  await ensureThree();
  const stage = document.createElement('div');
  stage.className = 'scan-stage';
  stage.setAttribute('aria-hidden', 'true');
  const { scene, camera, cloud, uniforms } = await makeProjectCloud('rover');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  stage.append(renderer.domElement);
  hero.append(stage);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  let visible = true;
  let pointer = 0;
  const draw = time => {
    frame = undefined;
    cloud.rotation.y = still.matches ? .18 : Math.sin(time / 3700) * .29 + pointer;
    uniforms.sweep.value = still.matches ? .05 : (time % 3200) / 3200 * 1.2 - .6;
    renderer.render(scene, camera);
    if (visible && !still.matches) frame = requestAnimationFrame(draw);
  };
  const resize = () => {
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    if (!frame) draw(performance.now());
  };
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible && frame) { cancelAnimationFrame(frame); frame = undefined; }
    if (visible && !frame) draw(performance.now());
  }).observe(hero);
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch' && !still.matches) pointer = (e.clientX / innerWidth - .5) * .32;
  });
  resize();
}

function animateGalleryClouds(stage, slides) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const models = new Map();
  let renderer;
  let timer;
  let visible = false;
  let loading = false;
  let failed = false;
  let lastRender = 0;

  async function load() {
    loading = true;
    try {
      await ensureThree();
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(480, 300);
      for (const { slide, modelId } of slides) {
        if (!modelId) continue;
        const model = await makeProjectCloud(modelId);
        model.camera.aspect = 480 / 300;
        model.camera.fov = 28;
        model.camera.updateProjectionMatrix();
        const canvas = document.createElement('canvas');
        canvas.width = 480;
        canvas.height = 300;
        canvas.setAttribute('aria-hidden', 'true');
        slide.append(canvas);
        models.set(slide, { ...model, canvas, context: canvas.getContext('2d') });
      }
    } catch (error) {
      failed = true;
      console.warn('Gallery animation unavailable:', error);
    } finally {
      loading = false;
      sync();
    }
  }

  function draw(time) {
    timer = undefined;
    if (!visible || document.hidden || reducedMotion.matches) {
      sync();
      return;
    }
    if (time - lastRender >= 42) {
      lastRender = time;
      for (const [slide, model] of models) {
        if (Number(slide.style.getPropertyValue('--distance')) > 1) {
          slide.classList.remove('is-rotating');
          continue;
        }
        model.cloud.rotation.y = time * .00029;
        model.uniforms.sweep.value = Math.sin(time / 1020) * .48;
        renderer.render(model.scene, model.camera);
        model.context.clearRect(0, 0, model.canvas.width, model.canvas.height);
        model.context.drawImage(renderer.domElement, 0, 0);
        slide.classList.add('is-rotating');
      }
    }
    timer = requestAnimationFrame(draw);
  }

  function sync() {
    if (!visible || document.hidden || reducedMotion.matches) {
      cancelAnimationFrame(timer);
      timer = undefined;
      for (const slide of models.keys()) slide.classList.remove('is-rotating');
    } else if (!renderer && !loading && !failed) {
      void load();
    } else if (!loading && !failed && !timer) {
      timer = requestAnimationFrame(draw);
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
}
