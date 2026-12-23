// Genesis Beta: Dark Edition
const modifier = (text) => {
  if (state.darkEdition && state.darkEdition.pause) {
    if (state.autoTracker) state.autoTracker.trackerTurn = false;
    if (state.carnage) state.carnage.carnageTurn = false;
    if (state.nightmare) state.nightmare.nightmareTurn = false;
    state.darkEdition.hiddenTurn = false;
    return { text };
  }
  for (const f of [TrackerInput, Carnage.Input, Nightmare.Input]) {
    const r = f(text);
    if (r && r.stop) return r;
    if (r && typeof r.text === "string") text = r.text;
  }
  return { text };
};
modifier(text);
