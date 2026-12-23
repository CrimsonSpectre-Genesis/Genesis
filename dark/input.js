// Genesis Beta: Dark Edition
const modifier = (text) => {
  for (const f of [TrackerInput, Carnage.Input, Nightmare.Input]) {
    const r = f(text);
    if (r && r.stop) return r;
    if (r && typeof r.text === "string") text = r.text;
  }
  return { text };
};
modifier(text);
