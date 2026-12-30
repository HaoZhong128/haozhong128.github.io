// Screen geometry only: changing a physical parameter never changes the axes.
export function twoPanelChartLayout(width, height) {
  const inset = 12, top = 36, gap = 20;
  const body = { x: inset, y: top, w: width - 2 * inset, h: height - top - 10 };
  // Focused model/chart view also produces a roughly 590×320 chart panel.
  const sideBySide = width >= 540 && (width / height >= 1.9 || height < 400);
  if (sideBySide) {
    const diagramWidth = (body.w - gap) * 0.49;
    return { sideBySide, diagram: { ...body, w: diagramWidth }, plot: {
      x: body.x + diagramWidth + gap, y: top, w: body.w - diagramWidth - gap, h: body.h,
    } };
  }
  const diagramHeight = Math.min(270, (body.h - gap) * 0.51);
  return { sideBySide, diagram: { ...body, h: diagramHeight }, plot: {
    x: inset, y: top + diagramHeight + gap, w: body.w, h: body.h - diagramHeight - gap,
  } };
}

// Three related plots share a header, but never share tick-label space.
export function threePanelChartLayout(width, height) {
  const inset = 12, top = 54, gap = 20;
  const body = { x: inset, y: top, w: width - 2 * inset, h: height - top - 10 };
  if (height < 430 || width / height >= 2) {
    const w = (body.w - 2 * gap) / 3;
    return [0, 1, 2].map(i => ({ x: inset + i * (w + gap), y: top, w, h: body.h }));
  }
  const upper = Math.min(260, (body.h - gap) * 0.44), lowerY = top + upper + gap;
  const lowerWidth = (body.w - gap) / 2;
  return [{ ...body, h: upper },
    { x: inset, y: lowerY, w: lowerWidth, h: body.h - upper - gap },
    { x: inset + lowerWidth + gap, y: lowerY, w: lowerWidth, h: body.h - upper - gap }];
}

// Read a 32-turn window from the page's own history; the default remains 256.
export function turnWindow(time,totalTurns=256) {
  const total=Number.isFinite(totalTurns)?Math.max(1,Math.floor(totalTurns)):256,width=Math.min(32,total);
  const turn = Math.max(0, Math.min(24, Number.isFinite(time) ? time : 0)) / 24 * total;
  const start = Math.max(0, Math.min(total-width, Math.floor(turn) - Math.floor(width/2)));
  return [start, start + width];
}
