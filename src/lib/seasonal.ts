// Change enabled to false to remove the site decorations immediately.
// Saved Christmas frames and stickers remain usable after the season ends.
export const christmasSeason = {
  enabled: true,
  startsAt: "2026-12-01T00:00:00+07:00",
  endsAt: "2027-01-06T00:00:00+07:00",
};

export function isChristmasSeason(now = Date.now()) {
  return christmasSeason.enabled && now >= Date.parse(christmasSeason.startsAt) && now < Date.parse(christmasSeason.endsAt);
}
