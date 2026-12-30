// Remembers the camera height and distance the visitor chose, for their next visit.
const STORAGE_KEY = 'ny2027-camera';

export const DEFAULT_SETTINGS = {
  height: 0,
  distance: 0.6,
};

const valid = (value) => typeof value === 'number' && value >= 0 && value <= 1;

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && valid(saved.height) && valid(saved.distance)) return saved;
  } catch (error) {
    // storage can be blocked or hold something old; use the default view
  }
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        height: settings.height,
        distance: settings.distance,
      }),
    );
  } catch (error) {
    // storage can be blocked; the view still works for this visit
  }
}

export function forgetSettings() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // nothing to forget
  }
}
