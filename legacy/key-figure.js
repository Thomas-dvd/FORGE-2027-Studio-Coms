// Modèle "Key Figure" : grand chiffre clé centré (utilise core/editorial-engine.js).
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];
  if (!window.FORGE.createEditorialTemplate) return;

  window.FORGE.templates.push(
    window.FORGE.createEditorialTemplate({
      id: 'key-figure',
      label: 'Key Figure',
      preset: 'Key Figure',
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
