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

// Offsetting two equal-area patches by opposite amounts leaves the mean unchanged.
const slider = document.querySelector('#shift');
const series = document.querySelector('.variable');
function updateCurve() {
  const offset = Number(slider.value) / 10;
  const values = [1, 1 - offset, 1, 1 + offset, 1].map(value => value.toFixed(1));
  series.querySelector('strong').textContent = offset ? 'Variable curvature' : 'Even curvature';
  series.querySelectorAll('.bars span').forEach((bar, i) => {
    bar.style.setProperty('--v', values[i]);
    bar.querySelector('b').textContent = values[i];
  });
  series.querySelector('.bars').setAttribute('aria-label', 'Curvature across five equal areas is ' + values.join(', '));
  slider.setAttribute('aria-valuetext', 'Second area ' + values[1] + ', fourth area ' + values[3] + ', mean 1.0');
}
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
