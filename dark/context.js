// Genesis Beta: Dark Edition
const modifier = (text) => {
  for (const f of [TrackerContext, Carnage.Context, Nightmare.Context]) {
    const r = f(text);
    if (r && r.stop) return r;
    if (r && typeof r.text === "string") text = r.text;
  }
  // one flag for a scenario's own script: is this a hidden update turn?
  state.darkEdition = state.darkEdition || {};
  state.darkEdition.hiddenTurn = !!((state.autoTracker && state.autoTracker.trackerTurn) ||
    (state.carnage && state.carnage.carnageTurn) || (state.nightmare && state.nightmare.nightmareTurn));
  return { text };
};
modifier(text);
