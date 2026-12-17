// Each cuboid comparison has independent controls and a static fallback.
document.querySelectorAll('.model, .cuboid-demo').forEach(model => {
  const choices = model.querySelectorAll('.switch button');
  model.querySelector('.compare').hidden = false;
  choices.forEach(button => {
    button.addEventListener('click', () => {
      choices.forEach(choice => {
        const selected = choice === button;
        const image = document.getElementById(choice.getAttribute('aria-controls'));
        choice.setAttribute('aria-pressed', String(selected));
        image.hidden = !selected;
        if (selected) model.querySelector('[aria-live]').textContent = image.alt;
      });
    });
  });
});

// Join five circular arcs of equal length. Each value determines how far its arc turns.
// Rotating the entire profile to level the endpoints leaves all curvatures unchanged.
const svgNS = 'http://www.w3.org/2000/svg';
function svgNode(tag, props) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(props)) node.setAttribute(name, value);
  return node;
}
function drawProfile(element, values) {
  const segmentLength = 80, turn = Math.PI * 2 / 15;
  function trace(angle, x, y) {
    const arcs = [];
    for (const value of values) {
      const radius = segmentLength / (turn * value);
      const next = angle + turn * value;
      const point = a => [x + radius * (Math.sin(a) - Math.sin(angle)), y + radius * (Math.cos(angle) - Math.cos(a))];
      const end = point(next), middle = point((angle + next) / 2);
      arcs.push({start:[x,y], end, middle, radius, value, tangent:(angle + next) / 2});
      [x,y] = end;
      angle = next;
    }
    return arcs;
  }
  const [dx, dy] = trace(0, 0, 0).at(-1).end;
  const arcs = trace(-Math.atan2(dy, dx), (390 - Math.hypot(dx, dy)) / 2, 106);
  const svg = svgNode('svg', {viewBox:'0 0 390 124', class:'profile-curve', 'aria-hidden':'true'});
  for (const {start,end,middle,radius,value,tangent} of arcs) {
    const type = value < 1 ? 'flat' : value > 1 ? 'sharp' : 'even';
    const group = svgNode('g', {class:type});
    const path = svgNode('path',{d:'M '+start+' A '+radius+' '+radius+' 0 0 1 '+end, pathLength:80});
    const label = svgNode('text', {
      x:middle[0] - 31 * Math.sin(tangent), y:middle[1] + 31 * Math.cos(tangent) + 5
    });
    label.textContent = value.toFixed(1);
    group.append(path,label);
    svg.append(group);
  }
  const bars = element.querySelector('.bars');
  bars.setAttribute('aria-label', 'Curvature across five equal sections is ' + values.map(v => v.toFixed(1)).join(', '));
  bars.replaceChildren(svg);
  bars.classList.add('profile-plot');
}
const slider = document.querySelector('#shift');
const series = document.querySelector('.variable');
function updateCurve() {
  const offset = Number(slider.value) / 10;
  const values = [1, 1 - offset, 1, 1 + offset, 1];
  series.querySelector('strong').textContent = offset ? 'Variable curvature' : 'Even curvature';
  drawProfile(series, values);
  slider.setAttribute('aria-valuetext','Second section ' + values[1].toFixed(1) + ', fourth section ' + values[3].toFixed(1) + ', mean 1.0');
}
drawProfile(document.querySelector('.series'), [1,1,1,1,1]);
slider.addEventListener('input', updateCurve);
updateCurve();
document.querySelector('.vary').hidden = false;

// Links still open full-size figures if JavaScript or native dialogs are unavailable.
const dialog = document.querySelector('#figure-dialog');
if (dialog.showModal) {
  const image = dialog.querySelector('img');
  document.querySelectorAll('.plate').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      dialog.querySelector('#figure-caption').textContent = link.dataset.caption;
      dialog.showModal();
    });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const {left, right, top, bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
}
