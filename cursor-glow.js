/* Soft red glow that follows the mouse on light sections (homepage trial).
   Desktop only (fine pointer + hover); off for "reduce motion". */
(function () {
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduced || window.__tvCursorGlow) return;
  window.__tvCursorGlow = true;

  var glow = document.createElement('div');
  glow.setAttribute('aria-hidden', 'true');
  glow.style.cssText = [
    'position:fixed', 'left:0', 'top:0', 'width:640px', 'height:640px',
    'margin:-320px 0 0 -320px', 'border-radius:50%', 'pointer-events:none',
    'z-index:1', 'opacity:0', 'transition:opacity .4s ease',
    'background:radial-gradient(circle, rgba(200,16,46,0.075) 0%, rgba(200,16,46,0.03) 40%, rgba(200,16,46,0) 70%)',
    'mix-blend-mode:multiply', 'will-change:transform'
  ].join(';');

  var tx = -1000, ty = -1000, x = -1000, y = -1000, raf = 0, visible = false;

  // Only glow over light backgrounds (skip dark sections, banners, photos).
  function isLight(el) {
    while (el && el !== document.body) {
      if (el.tagName === 'IMG' || el.tagName === 'IMAGE-SLOT' || el.tagName === 'VIDEO') return false;
      var bg = getComputedStyle(el).backgroundColor;
      var m = bg && bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
      if (m && (m[4] === undefined || +m[4] > 0.5)) {
        return (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) > 200;
      }
      if (getComputedStyle(el).backgroundImage !== 'none' && el.tagName !== 'SECTION') return false;
      el = el.parentElement;
    }
    return true;
  }

  function tick() {
    x += (tx - x) * 0.14;
    y += (ty - y) * 0.14;
    glow.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(tick);
    else raf = 0;
  }

  function setVisible(v) {
    if (v === visible) return;
    visible = v;
    glow.style.opacity = v ? '1' : '0';
  }

  function onMove(e) {
    if (x < -900) { x = e.clientX; y = e.clientY; }
    tx = e.clientX; ty = e.clientY;
    setVisible(isLight(document.elementFromPoint(e.clientX, e.clientY)));
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function start() {
    document.body.appendChild(glow);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', function () { setVisible(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
