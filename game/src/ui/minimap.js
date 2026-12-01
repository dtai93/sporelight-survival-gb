// Draws a compact, live map of camp territory, the tide, and nearby actors.
export function createMinimap(nodes) {
  const panel = document.createElement('section');
  panel.className = 'plate minimap';
  panel.innerHTML = '<b>FOREST WATCH · MAP</b><canvas width="180" height="180" aria-label="Minimap"></canvas><small>● CAMP · ◆ PELL · ▲ YOU · ● THREAT</small>';
  document.body.append(panel);
  const canvas = panel.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const center = 90;
  const radius = 79;
  const scale = radius / 22;
  function point(position) {
    return [center + position.x * scale, center + position.z * scale];
  }
  function dot(position, color, size, shape = 'circle') {
    const [x, y] = point(position);
    if (Math.hypot(x - center, y - center) > radius - 3) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    if (shape === 'diamond') {
      ctx.moveTo(x, y - size); ctx.lineTo(x + size, y); ctx.lineTo(x, y + size); ctx.lineTo(x - size, y);
    } else if (shape === 'arrow') {
      ctx.moveTo(x, y - size * 1.6); ctx.lineTo(x + size, y + size); ctx.lineTo(x, y + size * .5); ctx.lineTo(x - size, y + size);
    } else ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    if (shape === 'circle') {
      ctx.strokeStyle = '#fff5d8'; ctx.lineWidth = 1; ctx.stroke();
    }
  }
  return {
    update(wren, lights, pell, time) {
      ctx.clearRect(0, 0, 180, 180);
      ctx.save();
      ctx.beginPath(); ctx.arc(center, center, radius, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#213b36'; ctx.fillRect(0, 0, 180, 180);
      ctx.strokeStyle = '#78937d55'; ctx.lineWidth = 1;
      for (let grid = -20; grid <= 20; grid += 10) {
        ctx.beginPath(); ctx.moveTo(center + grid * scale, 0); ctx.lineTo(center + grid * scale, 180); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, center + grid * scale); ctx.lineTo(180, center + grid * scale); ctx.stroke();
      }
      if (time.phase === 'DUSK' || time.phase === 'NIGHT') {
        const progress = time.phase === 'NIGHT' ? 1 : Math.max(0, Math.min(1, ((time.seconds ?? 210) - 210) / 45));
        const front = 15 - progress * 24;
        const frontX = center + front * scale;
        ctx.fillStyle = '#8d48ba77'; ctx.fillRect(frontX, 0, 180 - frontX, 180);
        ctx.strokeStyle = '#eab5ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(frontX, 0); ctx.lineTo(frontX, 180); ctx.stroke();
      }
      for (const light of lights) {
        if (light.radius <= 0 || light.fuelSeconds <= 0) continue;
        const [x, y] = point(light.position);
        ctx.beginPath(); ctx.arc(x, y, light.radius * scale, 0, Math.PI * 2);
        ctx.fillStyle = '#f6b75130'; ctx.fill();
        ctx.strokeStyle = '#ffd36e'; ctx.lineWidth = 1.5; ctx.stroke();
        dot(light.position, '#ffce67', 4);
      }
      for (const node of nodes) {
        if (!node.threat || !node.mesh.visible) continue;
        dot(node.position, node.kind === 'SPOREMOTHER' ? '#f08be8' : '#ff647c', node.kind === 'SPOREMOTHER' ? 6 : 4);
      }
      if (pell?.position) dot(pell.position, '#9ff08d', 5, 'diamond');
      dot(wren.position, '#fff3bc', 6, 'arrow');
      ctx.restore();
      ctx.beginPath(); ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#e0b866'; ctx.lineWidth = 3; ctx.stroke();
    },
  };
}
