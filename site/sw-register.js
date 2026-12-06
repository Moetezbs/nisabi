if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', function () {
    try {
      var p = window.trustedTypes ? trustedTypes.createPolicy('nisabi-sw', { createScriptURL: function (u) { if (u === 'sw.js') return u; throw new Error('bad url'); } }) : null;
      navigator.serviceWorker.register(p ? p.createScriptURL('sw.js') : 'sw.js');
    } catch (e) {}
  });
}
