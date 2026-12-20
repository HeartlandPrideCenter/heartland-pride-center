// Fail closed on preview hosts, local files and staging environments.
(() => {
  const live = location.protocol === 'https:' && ['heartlandpridecenter.org','www.heartlandpridecenter.org'].includes(location.hostname);
  window.HPC_DATA_URL = live ? 'https://xrunawtqotumbsztboxo.supabase.co' : '';
  window.HPC_DATA_PUBLIC_TOKEN = live ? 'sb_publishable_UyoqGKapp6Da2CNE4qqlZA_BodqSra8' : '';
  window.HPC_PUBLIC_EMAIL_ENDPOINT = live ? 'https://formsubmit.co/ajax/d707b823a032678d5049d71c9352448f' : '';
})();
