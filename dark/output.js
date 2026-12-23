// Genesis Beta: Dark Edition
const modifier = (text) => {
  state.darkEdition = state.darkEdition || {};
  const deFlags = [];
  text = String(text == null ? "" : text).replace(/\u2063de:([^\u2063]*)\u2063\n?/g, (m, f) => { deFlags.push(f); return ""; });
  if (deFlags.includes("pause") || state.darkEdition.pause) {   // an ending (or anything the scenario wants left alone): no hidden turn, text untouched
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
