// Genesis Beta: Dark Edition
const modifier = (text) => {
  for (const f of [TrackerOutput, Nightmare.Output, Carnage.Output]) {
    const r = f(text);
    if (r && r.stop) return r;
    if (r && typeof r.text === "string") text = r.text;
  }
  if (state.darkEdition) state.darkEdition.hiddenTurn = false;
  return { text };
};
modifier(text);
