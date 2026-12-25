window.__PROTO='<div class="proto-note">功能測試站。案例、數值及分數皆為模擬，請勿引用。</div>';
(function () {
  "use strict";
  function target(to) {
    var h = decodeURIComponent(location.hash.slice(1)), m;
    if (to === 'weekly') {
      if ((m = h.match(/^(?:card|city)-([a-z]{3})-(.+)$/))) return 'weekly.html#card-' + m[1] + '-' + m[2];
      return 'weekly.html';
    }
    if ((m = h.match(/^card-([a-z]{3})-(.+)$/))) return 'explore.html#city-' + m[1] + '-' + m[2];
    return 'explore.html?view=globe';
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-view],button[data-view]'); if (!a) return;
    ev.preventDefault(); location.href = target(a.getAttribute('data-view'));
  });
})();

window.reviewLabel = d => !d.flag ? '' : typeof d.flag !== 'string' ? '警示欄位格式異常，待查，暫緩引用。' : d.flag.startsWith('downgrade') ? '建議調降，待審查。畫面保留原分。' : d.flag.startsWith('thin') ? '證據偏薄，需另查在地來源。' : '分數存疑，待審查。畫面保留原分。';
