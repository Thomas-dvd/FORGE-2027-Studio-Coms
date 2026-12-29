// Modèle "Pitch Fire" : format badge + titre percutant + liste (utilise core/editorial-engine.js).
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];
  if (!window.FORGE.createEditorialTemplate) return;

  window.FORGE.templates.push(
    window.FORGE.createEditorialTemplate({
      id: 'pitch-fire',
      label: 'Pitch Fire',
      preset: 'Pitch Fire',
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
