// Genesis Beta: Dark Edition
const modifier = (text) => {
  state.darkEdition = state.darkEdition || {};
  const deFlags = [];
  text = String(text == null ? "" : text).replace(/\u2063de:([^\u2063]*)\u2063\n?/g, (m, f) => { deFlags.push(f); return ""; });
  state.darkEdition.pause = deFlags.includes("pause");
  const deDie = deFlags.find(f => f.indexOf("maydie=") === 0);
  state.darkEdition.mayDie = deDie ? deDie.slice(7).split("|").filter(Boolean) : [];
  if (deFlags.includes("pause") || state.darkEdition.pause) {   // an ending (or anything the scenario wants left alone): no hidden turn, text untouched
    if (state.autoTracker) state.autoTracker.trackerTurn = false;
    if (state.carnage) state.carnage.carnageTurn = false;
    if (state.nightmare) state.nightmare.nightmareTurn = false;
    state.darkEdition.hiddenTurn = false;
    return { text };
  }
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
