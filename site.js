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

// Load Meta Pixel once per document, only with permission.
(() => {
  const key = 'rony-meta-choice';
  const pixel = '1010239685177896';
  const panel = document.createElement('aside');
  panel.className = 'ad-choice';
  panel.setAttribute('aria-label', 'Ad measurement');
  panel.innerHTML = '<span>Allow Meta Pixel cookies to measure page views and Telegram button clicks? <a href="privacy.html">Privacy Policy</a></span><div><button type="button" value="no">Decline</button><button type="button" value="yes">Allow</button></div>';
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'ad-settings';
  settings.textContent = 'Ad preferences';
  document.querySelector('.legal').append(settings);
  document.querySelector('header').after(panel);
  let choice = null;
  let initialized = false;
  try { choice = localStorage.getItem(key); } catch {}
  panel.hidden = choice === 'yes' || choice === 'no';
  settings.onclick = () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
    panel.scrollIntoView({block:'center'});
  };
  function choose(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch {}
    panel.hidden = true;
    syncPixel();
  }
  panel.querySelectorAll('button').forEach(button => {
    button.onclick = () => choose(button.value);
  });
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    choice = event.newValue;
    panel.hidden = choice === 'yes' || choice === 'no';
    syncPixel();
  });
  function syncPixel() {
    if (initialized) {
      window.fbq('consent', choice === 'yes' ? 'grant' : 'revoke');
      return;
    }
    if (choice !== 'yes') return;
    !function(f,b,e,v,n,t,s){
      if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)
    }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('set', 'autoConfig', false, pixel);
    window.fbq('init', pixel);
    initialized = true;
    window.fbq('track', 'PageView');
  }
  syncPixel();
  function trackClick() {
    if (initialized && choice === 'yes') window.fbq('trackCustom', 'TelegramClick');
  }
  document.querySelectorAll('a.button[href="https://t.me/RonyGoldTrader"]').forEach(link => {
    link.addEventListener('click', trackClick);
  });
})();
