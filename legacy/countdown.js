// Modèle "Countdown" : compte à rebours grand format (utilise core/editorial-engine.js).
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];
  if (!window.FORGE.createEditorialTemplate) return;

  window.FORGE.templates.push(
    window.FORGE.createEditorialTemplate({
      id: 'countdown',
      label: 'Countdown',
      preset: 'Countdown',
      defaults: {
        bgMode: 'FORGE Neon (generated)',
        bgNeonSeed: '4242',
        eyebrow: '',
        headline: '',
        subheadline: '',
        bodyText: '',
      },
    })
  );
})();
