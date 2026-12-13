// Import an open tab's old review only when this profile has no durable copy.
// Keep the tab copy available if storage is full or the browser refuses access.
export function importTabReview(tab, durable, prefix) {
  const matching = store => Object.keys(store).filter(key => key.startsWith(prefix));
  if (matching(durable).length) return;
  const copied = [];
  try {
    for (const key of matching(tab)) {
      durable.setItem(key, tab.getItem(key));
      copied.push(key);
    }
  } catch (error) {
    for (const key of copied) durable.removeItem(key);
    throw error;
  }
}
