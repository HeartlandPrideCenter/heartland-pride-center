(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const request = el('request-form'), update = el('update-form');
  const status = el('status'), heading = el('heading'), intro = el('intro');
  const auth = (window.HPC_DATA_URL || '').replace(/\/$/, '') + '/auth/v1';
  const key = window.HPC_DATA_PUBLIC_TOKEN || '';
  const fragment = new URLSearchParams(location.hash.substring(1));
  let recoveryToken = fragment.get('type') === 'recovery' ? fragment.get('access_token') : null;
  const hasRecovery = fragment.get('type') === 'recovery' || fragment.has('error_code') || fragment.has('error');
  // The token is never stored, rendered, included in a query string, or logged.
  if (location.hash) history.replaceState(null, '', location.pathname);
  function say(message) { status.textContent = message; }
  function setBusy(form, busy) { form.querySelector('button').disabled = busy; }
  function headers(token) {
    const h = {apikey: key, 'Content-Type':'application/json'};
    if (token) h.Authorization = 'Bearer ' + token;
    return h;
  }
  function requestView(message) {
    recoveryToken = null;
    request.hidden = false; update.hidden = true;
    heading.textContent = 'Forgot your password?';
    intro.textContent = 'Enter your staff email address. We’ll send a secure link to reset your password.';
    if (message) say(message);
  }
  function configurationReady() {
    return location.protocol === 'https:' && !!key && /^https:\/\/[a-z0-9]+\.supabase\.co\/auth\/v1$/.test(auth);
  }
  request.addEventListener('submit', async e => {
    e.preventDefault();
    if (!configurationReady()) return say('Password recovery is unavailable. Contact HPC for help.');
    if (request.querySelector('button').disabled) return;
    setBusy(request, true); say('Requesting a reset link…');
    try {
      const redirect = new URL('staff-recovery.html', location.href).href;
      const response = await fetch(auth + '/recover?redirect_to=' + encodeURIComponent(redirect), {
        method:'POST', headers:headers(), body:JSON.stringify({email:el('email').value.trim()})
      });
      if (!response.ok) {
        if (response.status === 429) return say('Please wait a few minutes before requesting another link.');
        throw new Error('unavailable');
      }
      say('If that address is registered, a reset link will arrive shortly. Check your inbox and spam folder.');
    } catch { say('We couldn’t request a reset link right now. Try again later or contact HPC.'); }
    finally { setBusy(request, false); }
  });
  update.addEventListener('submit', async e => {
    e.preventDefault();
    if (!recoveryToken || !configurationReady()) return requestView('This link has expired. Request another one.');
    if (el('password').value !== el('confirm-password').value) return say('The passwords do not match.');
    if (el('password').value.length < 12) return say('Use at least 12 characters.');
    if (update.querySelector('button').disabled) return;
    setBusy(update, true); say('Updating your password…');
    try {
      const result = await fetch(auth + '/user', {method:'PUT', headers:headers(recoveryToken), body:JSON.stringify({password:el('password').value})});
      if (result.status === 401 || result.status === 403) return requestView('This link is invalid or expired. Request another one.');
      if (!result.ok) return say('The password was not accepted. Choose a stronger, different password and try again.');
      // Do not reuse or persist the recovery session; require regular staff sign-in.
      try { await fetch(auth + '/logout?scope=local',{method:'POST',headers:headers(recoveryToken)}); } catch {}
      recoveryToken = null;
      try { sessionStorage.removeItem('hpcAtlasAccessToken'); } catch {}
      update.reset(); update.hidden = true; request.hidden = true;
      heading.textContent = 'Password updated';
      intro.textContent = 'Return to staff sign-in and use your new password.';
      say('Your password has been changed.');
    } catch { say('We couldn’t confirm the change. Try signing in with your new password before requesting another link.'); }
    finally { el('password').value=''; el('confirm-password').value=''; setBusy(update, false); }
  });
  async function start() {
    if (!recoveryToken) {
      if (hasRecovery) requestView('This link is invalid or expired. Request another one.');
      return;
    }
    request.hidden = true;
    heading.textContent = 'Verify recovery link';
    intro.textContent = 'Checking your secure recovery link…';
    if (!configurationReady()) return requestView('Password recovery is currently unavailable.');
    try {
      const result = await fetch(auth + '/user', {headers:headers(recoveryToken)});
      if (!result.ok) return requestView('This link is invalid or expired. Request another one.');
      heading.textContent = 'Choose a new password';
      intro.textContent = 'Use at least 12 characters. Choose a password you have not used elsewhere.';
      update.hidden = false; say('');
    } catch { requestView('We couldn’t verify the link. Request a new one.'); }
  }
  start();
})();
