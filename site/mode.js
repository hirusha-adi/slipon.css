// Resolve a saved preference before first paint. A missing preference follows the OS.
try {
  const choice = localStorage.getItem('slipon-mode');
  if (['light', 'dark'].includes(choice)) document.documentElement.dataset.mode = choice;
} catch {
  /* Private browsing may disable persistence. */
}
