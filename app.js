'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const products = JSON.parse($('#product-data').textContent);
const productById = new Map(products.map(item => [item.id, item]));
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const header = $('.header');
const menu = $('.main-nav');
const menuToggle = $('.hamburger');
const dialog = $('#dialog');
const panel = $('#dialog-inner');
let priorFocus = null;
let priorSection = '';
let localDialog = false;
const modalHash = hash => hash.startsWith('#p/') || hash === '#tu-van' || hash.startsWith('#tu-van/');
function setMenu(open) {
  menu.classList.toggle('open', open);
  header.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
  menuToggle.innerHTML = icon(open ? 'x' : 'menu');
}
menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuToggle.focus(); }
});
document.addEventListener('click', event => {
  if (menu.classList.contains('open') && !event.composedPath().includes(menuToggle.closest('.header'))) setMenu(false);
});
matchMedia('(min-width:841px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
function reveal(element, delay = 0) {
  if (motionPreference.matches || !element.animate) return;
  element.animate(
    [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
    { duration: 490, delay, easing: 'cubic-bezier(.18,.7,.25,1)', fill: 'backwards' }
  );
}

function initGallery() {
  const hero = $('.hero');
  const frames = $$('.hero-frame');
  const tabs = $$('[data-scene]');
  const play = $('.scene-play');
  const controls = $('.scene-switcher');
  const lines = [$('#hero-line-one'), $('#hero-line-two'), $('#hero-description')];
  const descriptions = [
    lines.map(line => line.textContent),
    ['Cửa kho lạnh', 'inox 304 & 430', 'Cửa một cánh mở bản lề do xưởng Vũ Đạt sản xuất. Xem hai mẫu inox và đối chiếu hướng mở với vị trí lắp.'],
    ['Nẹp U, nẹp V', '& thanh la', 'Nẹp U ôm mép tấm, V trong và V ngoài ốp góc. Thanh la che đường nối giữa hai tấm panel.']
  ];
  const duration = 7000;
  let active = 0;
  let playing = !motionPreference.matches;
  let visible = false;
  let timeout;
  let progress;

  function schedule() {
    clearTimeout(timeout);
    progress?.cancel();
    const running = playing && visible && !document.hidden && !dialog.open;
    hero.classList.toggle('is-rotating', running);
    play.setAttribute('aria-label', playing ? 'Tạm dừng trình chiếu' : 'Phát trình chiếu');
    play.innerHTML = icon(playing ? 'pause' : 'play');
    if (!running) return;
    if (!motionPreference.matches) {
      progress = tabs[active].querySelector('i').animate?.(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration, easing: 'linear', fill: 'forwards' }
      );
    }
    timeout = setTimeout(() => select((active + 1) % frames.length), duration);
  }

  function select(index) {
    if (index !== active) {
      active = index;
      $('.hero-actions [data-contact]').dataset.contact = ['panel-eps', 'cua-kho-lanh', 'v-trong-v-ngoai-thanh-la'][active];
      frames.forEach((frame, position) => {
        const current = position === active;
        frame.classList.toggle('is-current', current);
        frame.setAttribute('aria-hidden', String(!current));
        tabs[position].setAttribute('aria-pressed', String(current));
      });
      lines.forEach((line, position) => { line.textContent = descriptions[active][position]; });
      reveal($('#hero-title'));
      reveal($('#hero-description'), 50);
    }
    schedule();
  }

  tabs.forEach((button, index) => button.addEventListener('click', () => {
    playing = false;
    select(index);
  }));
  play.addEventListener('click', () => {
    playing = !playing;
    schedule();
  });
  hero.addEventListener('focusin', event => {
    if (!playing || event.target === play) return;
    playing = false;
    schedule();
  });
  motionPreference.addEventListener('change', event => {
    if (event.matches) playing = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  new MutationObserver(schedule).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: .2 }).observe(hero);
  } else {
    visible = true;
  }
  controls.hidden = false;
  schedule();
}

if ($('.hero')) initGallery();
if ('IntersectionObserver' in window) {
  const cardOrder = new Map($$('.product-card').map((card, index) => [card, index]));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      reveal(entry.target, (cardOrder.get(entry.target) || 0) * 55);
      observer.unobserve(entry.target);
    });
  }, { threshold: .05 });
  $$('.catalog-header, .product-card, .scene, .app-copy, .about-brand, .about > div:last-child')
    .forEach(element => observer.observe(element));
}

$$('[data-filter]').forEach(button => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  const filter = button.dataset.filter;
  $$('[data-filter]').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
  let count = 0;
  $$('.product-card').forEach(card => {
    card.hidden = filter !== 'all' && card.dataset.group !== filter;
    if (!card.hidden) {
      reveal(card, count * 40);
      count++;
    }
  });
  $('#filter-result').textContent = 'Đang hiển thị ' + count + ' sản phẩm.';
}));

const variants = {
  'cua-kho-lanh': {
    label: 'Mác inox',
    choices: productById.get('cua-kho-lanh').photos.map(photo => [photo.grade, 'Inox ' + photo.grade])
  },
  'v-trong-v-ngoai-thanh-la': {
    label: 'Loại nẹp',
    choices: productById.get('v-trong-v-ngoai-thanh-la').specs.map(([title, , key]) => [key, title])
  },
  'phu-kien': {
    label: 'Loại phụ kiện',
    choices: [['hinge', 'Bản lề'], ['lock', 'Tay khóa'], ['seal', 'Gioăng cửa'], ['sliding', 'Chi tiết cửa trượt']]
  }
};

function measurementFields(id, variant) {
  const quantity = unit => ['quantity', 'Số lượng', unit];
  switch (id) {
    case 'panel-eps':
      return [['width', 'Khổ rộng'], ['length', 'Chiều dài tấm'], ['thickness', 'Độ dày tấm'], quantity('tấm')];
    case 'cua-kho-lanh':
      return [['width', 'Rộng lọt lòng'], ['height', 'Cao lọt lòng'], ['thickness', 'Độ dày vách'], quantity('cửa')];
    case 'v-trong-v-ngoai-thanh-la': {
      const fields = [];
      if (variant === 'u') fields.push(['thickness', 'Độ dày panel']);
      if (variant === 'flat') fields.push(['width', 'Bề rộng cần che']);
      if (variant === 'inner' || variant === 'outer') fields.push(['sideA', 'Rộng cánh 1'], ['sideB', 'Rộng cánh 2']);
      return [...fields, ['length', 'Dài mỗi thanh'], quantity('thanh')];
    }
    case 'phu-kien':
      return [quantity(''), ['thickness', 'Độ dày cánh cửa']];
    default:
      return [];
  }
}

function renderMeasurements(form, keepValues) {
  const { product, variant } = form.elements;
  const fields = measurementFields(product.value, variant.value);
  const previous = keepValues ? new FormData(form) : null;
  const container = form.querySelector('#measurements');
  container.hidden = fields.length === 0;
  container.innerHTML = fields.map(([name, label, unit = 'mm']) => `
    <label>${label}
      <span class="measurement">
        <input name="${name}" type="number" inputmode="numeric" min="1" step="1"
          data-label="${label}" data-unit="${unit}" aria-label="${label} ${unit}">
        <span>${unit}</span>
      </span>
    </label>`).join('');
  for (const [name] of fields) form.elements.namedItem(name).value = previous?.get(name) || '';
}

function quoteMessage(form) {
  const { product, variant, need } = form.elements;
  const name = productById.get(product.value)?.name;
  const choice = variant.value ? ' – ' + variant.selectedOptions[0].text : '';
  const lines = ['Chào xưởng Vũ Đạt,'];
  if (name) lines.push('Tôi muốn hỏi giá ' + name + choice + '.');
  for (const field of form.querySelectorAll('#measurements input')) {
    if (field.value) lines.push((field.dataset.label + ': ' + field.value + ' ' + field.dataset.unit).trim());
  }
  if (need.value.trim()) lines.push(need.value.trim());
  lines.push(name
    ? 'Nhờ xưởng xác nhận quy cách và báo giá giúp tôi. Cảm ơn xưởng!'
    : 'Nhờ xưởng tư vấn và báo giá giúp tôi. Cảm ơn xưởng!');
  return lines.join('\n');
}

function contactContent(item, initialVariant) {
  panel.replaceChildren($('#contact-template').content.cloneNode(true));
  const form = panel.querySelector('form');
  const { product, variant } = form.elements;
  const preview = form.querySelector('.preview textarea');
  const status = form.querySelector('.copy-status');
  const hint = status.textContent;
  const defaultNote = form.elements.need.placeholder;
  for (const entry of products) product.add(new Option(entry.name, entry.id));
  product.value = item?.id || '';

  function chooseProduct(selected = '') {
    const config = variants[product.value];
    form.elements.need.placeholder = {
      'panel-eps': 'Nếu chưa biết khổ tấm, bạn có thể ghi chiều dài và chiều cao từng vách.',
      'cua-kho-lanh': 'Hướng mở cửa, vị trí lắp hoặc địa điểm giao hàng…',
      'v-trong-v-ngoai-thanh-la': 'Vị trí lắp, kích thước các thanh khác hoặc địa điểm giao hàng…',
      'phu-kien': 'Mã phụ kiện, vị trí lắp hoặc thông tin về chi tiết cần thay…'
    }[product.value] || defaultNote;
    variant.closest('label').hidden = variant.disabled = !config;
    $('#variant-label').textContent = config?.label || '';
    variant.replaceChildren(new Option('Nhờ xưởng tư vấn', ''));
    for (const [value, title] of config?.choices || []) {
      variant.add(new Option(title, value, false, selected === value));
    }
    renderMeasurements(form, false);
  }

  function refreshPreview() {
    preview.value = quoteMessage(form);
    status.textContent = hint;
    status.classList.remove('feedback');
  }

  chooseProduct(initialVariant);
  refreshPreview();
  product.addEventListener('change', () => {
    chooseProduct();
    refreshPreview();
  });
  variant.addEventListener('change', () => {
    renderMeasurements(form, true);
    refreshPreview();
  });
  form.addEventListener('input', refreshPreview);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const body = quoteMessage(form);
    if (event.submitter?.value === 'email') {
      const subject = 'Yêu cầu báo giá – ' + product.selectedOptions[0].text;
      location.href = $('.footer-row a[href^="mailto:"]').href +
        '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      return;
    }

    const send = form.querySelector('[value="zalo"]');
    send.disabled = true;
    try {
      await navigator.clipboard.writeText(body);
      if (!form.isConnected || !dialog.open) return;
      status.textContent = 'Đã sao chép. Dán vào Zalo rồi bấm Gửi. Nếu Zalo chưa mở, chọn “Mở Zalo” bên dưới.';
      form.querySelector('#open-zalo').click();
    } catch {
      if (!form.isConnected || !dialog.open) return;
      preview.closest('details').open = true;
      preview.value = body;
      preview.focus();
      preview.select();
      status.textContent = 'Trình duyệt chưa cho phép sao chép. Hãy sao chép đoạn đã chọn, bấm “Mở Zalo” rồi dán và gửi.';
    } finally {
      send.disabled = false;
      status.classList.add('feedback');
      if (form.isConnected && dialog.open) {
        form.querySelector('.contact-actions').scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    }
  });
}

function openRoute(hash, element) {
  if (!dialog.open) {
    priorFocus = element;
    priorSection = modalHash(location.hash) ? '' : location.hash;
    localDialog = true;
    history.pushState({ vdModal: true }, '', hash);
  } else {
    history.replaceState(history.state, '', hash);
  }
  renderRoute();
}
function closeRoute() {
  if (localDialog && history.state?.vdModal) history.back();
  else {
    const fallback = $('.catalog') ? '#san-pham' : '';
    history.replaceState(null, '', location.pathname + location.search + (priorSection || fallback));
    renderRoute();
  }
}
function renderRoute() {
  let hash = location.hash;
  if (hash === '#p/vat-tu-cach-nhiet' || hash === '#tu-van/vat-tu-cach-nhiet') {
    hash = hash.replace('vat-tu-cach-nhiet', 'v-trong-v-ngoai-thanh-la');
    history.replaceState(history.state, '', hash);
  }
  const [, id, variant] = hash.split('/');
  const item = productById.get(id);
  const isContact = hash === '#tu-van' || hash.startsWith('#tu-van/');
  // Previous versions used #p/ links for dialogs. Keep old bookmarks working.
  if (hash.startsWith('#p/') && item) {
    const model = item.photos?.find(photo => photo.grade === variant) || item.photos?.[0] || item;
    location.replace(model.page);
    return;
  }
  if (!isContact) {
    if (dialog.open) {
      dialog.close();
      document.body.classList.remove('locked');
      const target = priorFocus?.isConnected ? priorFocus : $('.header-contact');
      target.focus({preventScroll: true});
    }
    localDialog = false;
    return;
  }
  setMenu(false);
  contactContent(item, variant);
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('locked');
  dialog.scrollTop = 0;
  $('#dialog-title').focus({preventScroll: true});
}
document.addEventListener('click', event => {
  const target = event.target.closest('[data-contact], [data-close]');
  if (!target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (target.hasAttribute('data-close')) { closeRoute(); return; }
  const product = target.dataset.contact;
  openRoute(product ? '#tu-van/' + product : '#tu-van', target);
});
dialog.addEventListener('cancel', event => { event.preventDefault(); closeRoute(); });
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) closeRoute();
});
window.addEventListener('hashchange', renderRoute);
renderRoute();
const sections = $$('.main-nav a').map(link => ({ link, element: document.getElementById(link.hash.slice(1)) }));
function highlightSection() {
  header.classList.toggle('is-scrolled', window.scrollY > 20);
  if (!$('.hero')) return;
  let current = sections[0];
  const line = Math.min(window.innerHeight * .36, 240);
  sections.forEach(section => { if (section.element.getBoundingClientRect().top <= line) current = section; });
  if (window.innerHeight + Math.ceil(window.scrollY) >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
  sections.forEach(section => {
    const active = section === current;
    section.link.classList.toggle('current', active);
    if (active) section.link.setAttribute('aria-current', 'location'); else section.link.removeAttribute('aria-current');
  });
}
let queued = false;
window.addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { highlightSection(); queued = false; });
}, {passive:true});
highlightSection();
