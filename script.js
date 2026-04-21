const portfolioGrid = document.getElementById('portfolioGrid');
const filtersEl = document.getElementById('filters');
const template = document.getElementById('workTemplate');
const viewer = document.getElementById('viewer');
const viewerVideo = document.getElementById('viewerVideo');
const viewerTitle = document.getElementById('viewerTitle');
const viewerCategory = document.getElementById('viewerCategory');
const viewerDetails = document.getElementById('viewerDetails');
const closeViewer = document.getElementById('closeViewer');
const toggleMotion = document.getElementById('toggleMotion');
const topbar = document.querySelector('.topbar');

let portfolio = [];
let activeFilter = '全部';
let motionEnabled = true;
let animationFrame = null;

const normalize = (value) => (value || '').trim();

async function loadData() {
  const response = await fetch('api/portfolio.json', { cache: 'no-store' });
  const data = await response.json();
  portfolio = Array.isArray(data.items) ? data.items : [];
  renderFilters();
  renderWorks();
  animateStats();
}

function renderFilters() {
  const categories = ['全部', ...new Set(portfolio.flatMap((item) => item.categories || []))];
  filtersEl.innerHTML = '';
  categories.forEach((category) => {
    const button = document.createElement('button');
    button.className = `filter-chip ${category === activeFilter ? 'active' : ''}`;
    button.textContent = category;
    button.addEventListener('click', () => {
      activeFilter = category;
      renderFilters();
      renderWorks();
    });
    filtersEl.appendChild(button);
  });
}

function renderWorks() {
  portfolioGrid.innerHTML = '';
  const items = activeFilter === '全部'
    ? portfolio
    : portfolio.filter((item) => (item.categories || []).includes(activeFilter));

  if (!items.length) {
    portfolioGrid.innerHTML = '<p style="color:rgba(245,242,235,.7)">暂无内容，请编辑 api/portfolio.json。</p>';
    return;
  }

  items.forEach((item) => {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.work-card');
    const cover = fragment.querySelector('.cover');
    const category = fragment.querySelector('.work-category');
    const title = fragment.querySelector('.work-title');
    const meta = fragment.querySelector('.work-meta');
    const playBtn = fragment.querySelector('.play-btn');

    title.textContent = normalize(item.title);
    category.textContent = (item.categories || []).join(' · ') || '作品';
    meta.textContent = [item.duration, item.tools].filter(Boolean).join(' · ');
    cover.src = item.cover || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80';

    const open = () => openViewer(item);
    card.addEventListener('click', open);
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      open();
    });

    portfolioGrid.appendChild(fragment);
  });

  observeReveals();
}

function openViewer(item) {
  viewerTitle.textContent = item.title || '作品';
  viewerCategory.textContent = (item.categories || []).join(' · ') || '作品';
  viewerDetails.textContent = [item.duration, item.tools, item.description].filter(Boolean).join(' · ');
  viewerVideo.src = item.video || '';
  if (viewerVideo.src) {
    viewer.showModal();
    viewerVideo.play().catch(() => {});
  } else {
    alert('当前作品暂无视频链接，请编辑 api/portfolio.json。');
  }
}

function closeModal() {
  viewerVideo.pause();
  viewerVideo.removeAttribute('src');
  viewerVideo.load();
  viewer.close();
}

function observeReveals() {
  const reveals = document.querySelectorAll('.reveal:not(.in-view)');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  reveals.forEach((el) => observer.observe(el));
}

function animateStats() {
  document.querySelectorAll('.stat-number').forEach((el) => {
    const target = Number(el.dataset.count || '0');
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 36));
    const tick = () => {
      current += step;
      if (current >= target) {
        el.textContent = String(target);
        return;
      }
      el.textContent = String(current);
      requestAnimationFrame(tick);
    };
    tick();
  });
}

function drawBackground() {
  if (!motionEnabled) return;
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);
  let t = 0;

  const frame = () => {
    if (!motionEnabled) return;
    t += 0.003;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 18; i++) {
      const x = (Math.sin(t + i) * 0.5 + 0.5) * window.innerWidth;
      const y = (Math.cos(t * 1.2 + i) * 0.5 + 0.5) * window.innerHeight;
      const radius = 60 + (i % 5) * 18;
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, 'rgba(141,166,255,0.07)');
      g.addColorStop(1, 'rgba(141,166,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    animationFrame = requestAnimationFrame(frame);
  };
  frame();
}

window.addEventListener('scroll', () => {
  topbar.classList.toggle('scrolled', window.scrollY > 20);
});
window.addEventListener('resize', () => {
  if (motionEnabled) {
    cancelAnimationFrame(animationFrame);
    drawBackground();
  }
});

closeViewer.addEventListener('click', closeModal);
viewer.addEventListener('click', (e) => {
  if (e.target === viewer) closeModal();
});
toggleMotion.addEventListener('click', () => {
  motionEnabled = !motionEnabled;
  toggleMotion.textContent = motionEnabled ? '动效开' : '动效关';
  const canvas = document.getElementById('bg-canvas');
  canvas.style.display = motionEnabled ? 'block' : 'none';
  cancelAnimationFrame(animationFrame);
  if (motionEnabled) drawBackground();
});

loadData().then(() => {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in-view'));
  if (motionEnabled) drawBackground();
}).catch((error) => {
  console.error(error);
  portfolioGrid.innerHTML = '<p style="color:rgba(245,242,235,.7)">数据加载失败，请确认 api/portfolio.json 存在。</p>';
});
