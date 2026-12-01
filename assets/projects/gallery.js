(() => {
  const collection = document.querySelector('#projects .projects-grid');
  const cards = [...collection.querySelectorAll('.project-card')];
  const hero = document.querySelector('#hero');
  hero.after(collection.closest('#projects'));
  collection.closest('#projects').after(document.querySelector('#about'));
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
