// Roda antes de tudo: impede o app de abrir dentro de outro site e bloqueia zoom por gesto.
(function(){
  if (window.top !== window.self) {
    try { window.top.location = window.location.href; }
    catch (e) { document.documentElement.style.display = 'none'; }
  }
  var stop = function(e){ e.preventDefault(); };
  ['gesturestart','gesturechange','gestureend'].forEach(function(t){
    document.addEventListener(t, stop, { passive: false });
  });
  // Toque duplo: o segundo toque rápido no mesmo lugar não vira zoom.
  var last = 0, lastEl = null;
  document.addEventListener('touchend', function(e){
    var now = Date.now(), el = e.target;
    if (now - last < 320 && el === lastEl && !(el.closest && el.closest('input,textarea,select'))) e.preventDefault();
    last = now; lastEl = el;
  }, { passive: false });
  document.addEventListener('dblclick', stop, { passive: false });
})();
