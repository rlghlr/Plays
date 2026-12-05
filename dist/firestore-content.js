// Public content only. Existing HTML remains available for SEO and offline fallback.
const endpoint = 'https://firestore.googleapis.com/v1/projects/plays-d9e4f/databases/(default)/documents:runQuery';
async function content(collection) {
  const response = await fetch(endpoint, {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({structuredQuery: {
      from: [{collectionId: collection}],
      where: {fieldFilter: {field: {fieldPath: 'published'}, op: 'EQUAL', value: {booleanValue: true}}},
      limit: 50
    }}), signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error('Content unavailable');
  return (await response.json()).filter(row => row.document).map(row => ({
    id: row.document.name.split('/').pop(), fields: row.document.fields
  }));
}
async function hydrate(collection, selector, attribute) {
  try {
    const rows = await content(collection);
    for (const card of document.querySelectorAll(selector)) {
      const row = rows.find(row => row.id === card.getAttribute(attribute));
      if (!row) continue;
      const title = card.querySelector('h3');
      const description = card.querySelector(collection === 'services' ? '.portfolio-copy > p:not(.micro)' : 'div > p:not(.micro)');
      if (title && typeof row.fields.title?.stringValue === 'string') title.textContent = row.fields.title.stringValue;
      if (description && typeof row.fields.description?.stringValue === 'string') description.textContent = row.fields.description.stringValue;
    }
  } catch { /* Preserve the rendered static content on any network or database error. */ }
}
await Promise.all([
  hydrate('services', '[data-service-id]', 'data-service-id'),
  hydrate('projects', '.campaign-card[data-category]', 'data-category')
]);
