// Genesis Beta: Dark Edition
const modifier = (text) => {
  if (state.darkEdition && state.darkEdition.pause) {
    if (state.autoTracker) state.autoTracker.trackerTurn = false;
    if (state.carnage) state.carnage.carnageTurn = false;
    if (state.nightmare) state.nightmare.nightmareTurn = false;
    state.darkEdition.hiddenTurn = false;
    return { text };
  }
  for (const f of [TrackerOutput, Nightmare.Output, Carnage.Output]) {
    const r = f(text);
    if (r && r.stop) return r;
    if (r && typeof r.text === "string") text = r.text;
  }
  if (state.darkEdition) state.darkEdition.hiddenTurn = false;
  return { text };
};
modifier(text);
