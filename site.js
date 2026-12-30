const toggle = document.querySelector('.toggle');
const menu = document.getElementById('menu');
const expand = (open) => {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
};
toggle.addEventListener('click', () => expand(toggle.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) expand(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    expand(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.mast')) expand(false);
});
const copyButton = document.querySelector('[data-copy]');
if (copyButton) {
  const label = copyButton.querySelector('span');
  const initial = label.textContent;
  const manual = document.getElementById('manual');
  const input = document.getElementById('handle');
  const status = document.getElementById('status');
  let reset;
  input.addEventListener('click', () => input.select());
  copyButton.addEventListener('click', async () => {
    clearTimeout(reset);
    const handle = copyButton.dataset.copy;
    let copied = false;
    try {
      await navigator.clipboard.writeText(handle);
      copied = true;
    } catch {
      manual.hidden = false;
      input.focus({preventScroll:true});
      input.select();
      try { copied = document.execCommand('copy'); } catch { /* Leave the username selected. */ }
    }
    manual.hidden = copied;
    if (!copied) {
      status.textContent = 'Your browser blocked automatic copying. Copy the selected username.';
      return;
    }
    copyButton.focus({preventScroll:true});
    copyButton.classList.add('copied');
    label.textContent = 'Username copied';
    status.textContent = handle + ' copied to the clipboard.';
    reset = setTimeout(() => {
      label.textContent = initial;
      copyButton.classList.remove('copied');
      status.textContent = '';
    }, 2500);
  });
}
