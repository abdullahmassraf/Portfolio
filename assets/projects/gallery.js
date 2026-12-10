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

  const slides = cards.map((card, index) => {
    card.id = 'project-' + card.querySelector('.expand-btn').id.replace('expand-', '');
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
      const offset = (position - active + slides.length + 2) % slides.length - 2;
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
