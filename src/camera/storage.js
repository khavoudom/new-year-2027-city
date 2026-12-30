// Remembers the camera side, height and distance the visitor chose, for their next visit.
const STORAGE_KEY = 'ny2027-camera-3';

// The view the site opens with: high over the river, looking across the whole city.
export const DEFAULT_SETTINGS = {
  // 0.5 faces the tower; 0 and 1 are both behind it
  side: 0.97,
  height: 0.73,
  distance: 0.97,
};

const valid = (value) => typeof value === 'number' && value >= 0 && value <= 1;

export function loadSettings() {
  try {
    const saved = {
      ...DEFAULT_SETTINGS,
      ...JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'),
    };
    if (valid(saved.side) && valid(saved.height) && valid(saved.distance)) return saved;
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
        side: settings.side,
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
