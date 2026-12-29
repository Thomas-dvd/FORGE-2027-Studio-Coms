// Modèle "Announcement" : annonce éditoriale équilibrée (utilise core/editorial-engine.js).
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];
  if (!window.FORGE.createEditorialTemplate) return;

  window.FORGE.templates.push(
    window.FORGE.createEditorialTemplate({
      id: 'announcement',
      label: 'Announcement',
      preset: 'Announcement',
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
