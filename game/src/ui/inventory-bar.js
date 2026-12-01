// Draws resource icons, counts, and the selected hotbar slot.
const ITEMS = ['WOOD', 'STONE', 'BERRIES', 'GLOWCAP', 'RESIN', 'LANTERN', 'STEW', 'LIGHT_BOMB'];
const COLORS = ['#d68a5e', '#9bada0', '#e65d70', '#55e4d3', '#e8b34e', '#ffc86b', '#ef9d4c', '#fff0b5'];

function drawIcon(canvas, item, color) {
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = color;
  context.strokeStyle = '#fff0d3';
  context.lineWidth = 2;
  if (item === 'WOOD') {
    context.fillRect(7, 13, 24, 10);
    context.beginPath(); context.arc(7, 18, 5, 0, Math.PI * 2); context.fill(); context.stroke();
  } else if (item === 'STONE' || item === 'CHITIN') {
    context.beginPath(); context.moveTo(6, 25); context.lineTo(10, 10); context.lineTo(22, 6);
    context.lineTo(32, 14); context.lineTo(28, 27); context.closePath(); context.fill(); context.stroke();
  } else if (item === 'BERRIES' || item === 'GLOWCAP') {
    context.beginPath(); context.arc(13, 18, 7, 0, Math.PI * 2); context.arc(24, 18, 7, 0, Math.PI * 2); context.fill(); context.stroke();
    context.fillRect(17, 7, 4, 8);
  } else {
    context.beginPath(); context.arc(19, 18, 11, 0, Math.PI * 2); context.fill(); context.stroke();
    context.fillStyle = '#fff0d3'; context.font = 'bold 12px Arial'; context.textAlign = 'center';
    context.fillText(item === 'RESIN' ? 'R' : item === 'LANTERN' ? 'L' : item === 'LIGHT_BOMB' ? 'B' : 'S', 19, 22);
  }
}

export function createInventoryBar(root) {
  const slots = root.querySelector('#slots');
  slots.innerHTML = ITEMS.map((item, index) =>
    `<div class="slot"><small>${index + 1}</small><canvas width="38" height="34" aria-label="${item}"></canvas><strong id="item${item}">0</strong></div>`,
  ).join('');
  const elements = [...slots.children];
  ITEMS.forEach((item, index) => drawIcon(elements[index].querySelector('canvas'), item, COLORS[index]));
  return {
    render(inventory) {
      ITEMS.forEach((item, index) => {
        root.querySelector(`#item${item}`).textContent = inventory.counts[item] ?? 0;
        elements[index].classList.toggle('selected', index === inventory.selected);
      });
    },
  };
}
