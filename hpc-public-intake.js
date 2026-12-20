(() => {
  'use strict';
  if (window.__HPC_UNIFIED_INTAKE__) return;
  window.__HPC_UNIFIED_INTAKE__ = true;

  const API = `${window.HPC_DATA_URL || ''}/rest/v1/applications`;
  const KEY = window.HPC_DATA_PUBLIC_TOKEN || '';
  const EMAIL = window.HPC_PUBLIC_EMAIL_ENDPOINT || '';
  const ready = Boolean(window.HPC_DATA_URL && EMAIL && KEY && !KEY.includes('ADD_PUBLIC_TOKEN'));
  const value = id => (document.getElementById(id)?.value || '').trim();
  const setStatus = (id, html) => {
    const el = document.getElementById(id);
    if (el) {
      el.style.display = 'block';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.innerHTML = html;
    }
  };

  const configs = {
    contactIntakeForm: {
      status: 'contactMessageStatus',
      build() {
        const type = value('contactDepartment');
        const labels = {contact:'General Contact',resources:'Resource Request',partners:'Partnership Inquiry',volunteers:'Volunteer Interest',events:'Event Request',business:'Business / Directory Inquiry'};
        const category = labels[type] || 'General Contact';
        const message = value('contactMessage');
        return {
          payload: {type, status:'new', organization_name:value('contactName'), contact_name:value('contactName'), email:value('contactEmail'), phone:value('contactPhone'), category, city:value('contactCity'), county:'Polk', description:message, notes:`Preferred follow-up: ${value('contactFollowup')}\nRouted department: ${category}\nMessage: ${message}`},
          email: {name:value('contactName'), email:value('contactEmail'), phone:value('contactPhone'), city:value('contactCity'), department:category, preferred_follow_up:value('contactFollowup'), message},
          subject: `[HPC Contact Form] ${category}`,
          success: 'Message received.'
        };
      }
    },
    volunteerInterestForm: {
      status: 'volunteerMessage',
      build() {
        const interests = value('volInterests');
        const availability = value('volAvailability');
        const experience = value('volExperience');
        return {
          payload: {type:'volunteer', status:'new', organization_name:value('volName'), contact_name:value('volName'), email:value('volEmail'), phone:value('volPhone'), category:'Volunteer Interest', city:value('volCity'), county:'Polk', description:interests, notes:`Interests: ${interests}\nAvailability: ${availability || 'not provided'}\nExperience/notes: ${experience || 'not provided'}`},
          email: {name:value('volName'), email:value('volEmail'), phone:value('volPhone'), city:value('volCity'), interests, availability, experience_or_notes:experience},
          subject: '[HPC Volunteer Interest] New submission',
          success: 'Volunteer interest received.'
        };
      }
    },
    partnerInterestForm: {
      status: 'partnerStatus',
      build() {
        const category = value('partnerType');
        const message = value('partnerMessage');
        return {
          payload: {type:'partners', status:'new', organization_name:value('partnerOrg'), contact_name:value('partnerName'), email:value('partnerEmail'), phone:value('partnerPhone'), category, city:value('partnerCity'), county:'Polk', description:message, notes:`Partnership type: ${category}\nMessage: ${message}`},
          email: {organization:value('partnerOrg'), contact_name:value('partnerName'), email:value('partnerEmail'), phone:value('partnerPhone'), city:value('partnerCity'), partnership_type:category, message},
          subject: `[HPC Partner Interest] ${value('partnerOrg')}`,
          success: 'Partner interest received.'
        };
      }
    },
    landOfHeartsForm: {
      status: 'applicationMessage',
      build() {
        const selected = [...document.querySelectorAll('input[name="lohBadges"]:checked')].map(x => x.value);
        const description = value('lohPublicDescription');
        const notes = `Preferred contact: ${value('lohPreferredContact')}\nSelected identifiers: ${selected.join(', ') || 'none'}\nPrivate notes: ${value('lohPrivateNotes') || 'none'}\nConsent: authorized representative certified accuracy and consented to publication if approved.`;
        const website = value('lohWebsite');
        const normalizedWebsite = website && !/^https?:\/\//i.test(website) ? `https://${website}` : website;
        return {
          payload: {type:'business', status:'pending', organization_name:value('lohBusinessName'), contact_name:value('lohContactName'), email:value('lohEmail'), phone:value('lohPhone'), website:normalizedWebsite, category:value('lohCategory'), address:value('lohAddress'), city:value('lohCity'), county:'Polk', description, notes},
          email: {business_name:value('lohBusinessName'), category:value('lohCategory'), address:value('lohAddress'), city:value('lohCity'), website:normalizedWebsite, contact_name:value('lohContactName'), email:value('lohEmail'), phone:value('lohPhone'), preferred_contact:value('lohPreferredContact'), public_description:description, identifiers:selected.join(', ') || 'none', private_notes:value('lohPrivateNotes')},
          subject: `[HPC Business Network] ${value('lohBusinessName')}`,
          success: 'Application received.'
        };
      }
    }
  };

  // Request IDs are generated on the client and enforced by the database unique
  // index. Only a salted fingerprint and submission state are stored in the tab,
  // never the visitor's contact information, description or private notes.
  const storagePrefix = 'hpc-intake-v2:';
  const uniqueIndex = 'applications_hpc_intake_request_id_uidx';
  const inflight = new WeakSet();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const stateKey = formId => storagePrefix + formId;

  async function fingerprint(payload, id) {
    const bytes = new TextEncoder().encode(id + ':' + JSON.stringify(payload));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  }

  function readState(formId) {
    const raw = sessionStorage.getItem(stateKey(formId));
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (!state || !uuidPattern.test(state.id) ||
        !/^[0-9a-f]{64}$/i.test(state.fingerprint) ||
        !['unknown','rejected','saved'].includes(state.database) ||
        !['not_started','pending','accepted','unconfirmed'].includes(state.email)) {
      throw new Error('invalid local submission state');
    }
    return state;
  }

  function writeState(formId, state) {
    const serialized = JSON.stringify(state);
    sessionStorage.setItem(stateKey(formId), serialized);
    if (sessionStorage.getItem(stateKey(formId)) !== serialized) {
      throw new Error('unable to preserve submission reference');
    }
  }

  async function getState(formId, job) {
    const old = readState(formId);
    if (old) {
      if (old.fingerprint === await fingerprint(job.payload, old.id)) return old;
      // A different payload must not reuse a reference whose outcome is unknown.
      // Do not silently create a second record either.
      if (old.database === 'unknown') return { needsOriginal: true, id: old.id };
    }
    const id = crypto.randomUUID();
    const state = { id, fingerprint: await fingerprint(job.payload, id), database:'rejected', email:'not_started' };
    writeState(formId, state);
    return state;
  }

  async function saveRecord(job, state, formId) {
    // Persist unknown BEFORE calling fetch to handle refresh, timeouts, and
    // lost responses after a successful insert.
    state.database = 'unknown';
    writeState(formId, state);
    const response = await fetch(API, {
      method:'POST',
      headers:{apikey:KEY, Authorization:'Bearer ' + KEY, 'Content-Type':'application/json', Prefer:'return=minimal'},
      body:JSON.stringify({...job.payload, hpc_intake_request_id:state.id})
    });
    if (response.ok) {
      state.database = 'saved';
    } else {
      const error = await response.json().catch(() => null);
      // PostgREST returns 409 + SQLSTATE 23505 for a unique-index violation.
      // Do not accept any other conflict, even another unique constraint.
      const duplicate = response.status === 409 && error?.code === '23505' &&
        typeof error.message === 'string' &&
        error.message.includes('"' + uniqueIndex + '"');
      if (duplicate) state.database = 'saved';
      else {
        const definiteRejection = [400,401,403,404,405,413,415,422].includes(response.status) ||
          (response.status === 409 && error?.code === '23505');
        state.database = definiteRejection ? 'rejected' : 'unknown';
        writeState(formId, state);
        throw new Error('database response not confirmed');
      }
    }
    writeState(formId, state);
  }

  async function sendEmail(fields, subject, id) {
    const body = new FormData();
    Object.entries(fields).forEach(([k,v]) => body.append(k, v || ''));
    body.append('submission_reference', id);
    body.append('_subject', subject);
    body.append('_template', 'table');
    body.append('_captcha', 'false');
    const response = await fetch(EMAIL, {method:'POST', headers:{Accept:'application/json'}, body});
    if (!response.ok) throw new Error('email service did not confirm acceptance');
    const result = await response.json().catch(() => null);
    // Never treat a missing, invalid, or false response as success. The provider
    // may express its affirmative confirmation as a boolean or a string.
    if (result?.success !== true && !(typeof result?.success === 'string' &&
          result.success.trim().toLowerCase() === 'true')) {
      throw new Error('email service did not confirm acceptance');
    }
  }

  function received(config, state, form, success) {
    const reference = '<p>Reference: ' + state.id + '</p>';
    form.reset();
    if (state.email === 'accepted') {
      setStatus(config.status, '<strong>' + success + '</strong> Your information was saved and the notification service accepted the email.' + reference);
    } else {
      setStatus(config.status, '<strong>' + success + '</strong> Your information was saved. The email notification could not be confirmed. Please do not resubmit. If you need to follow up, share the reference with HPC at <a href="mailto:info@heartlandpridecenter.org">info@heartlandpridecenter.org</a>.' + reference);
    }
  }

  document.addEventListener('submit', async event => {
    const form = event.target;
    const config = configs[form?.id];
    if (!config) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (inflight.has(form)) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (form.id === 'landOfHeartsForm' && !document.getElementById('lohConsent')?.checked) {
      setStatus(config.status, '<strong>Consent is required before submitting.</strong>');
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    inflight.add(form);
    if (button) button.disabled = true;
    setStatus(config.status, '<strong>Submitting...</strong>');
    let state, job;
    try {
      if (!ready) throw new Error('intake connection unavailable');
      job = config.build();
      state = await getState(form.id, job);
      if (state.needsOriginal) {
        setStatus(config.status, '<strong>The previous submission has an unconfirmed outcome.</strong> Restore the original details and retry, or contact HPC with reference ' + state.id + '. No new record was submitted.');
        return;
      }
      if (state.database !== 'saved') await saveRecord(job, state, form.id);

      // Database receipt is authoritative. The notification is best-effort.
      // Persist "pending" first so a refresh/lost response cannot trigger a
      // second email automatically. A staff-side retry requires reconciliation.
      if (state.email === 'not_started') {
        state.email = 'pending';
        writeState(form.id, state);
        try {
          await sendEmail(job.email, job.subject, state.id);
          state.email = 'accepted';
        } catch (_) {
          state.email = 'unconfirmed';
        }
        writeState(form.id, state);
      }
      received(config, state, form, job.success);
    } catch (_) {
      if (state?.database === 'saved') {
        // Even storage trouble after the insert must not say the DB failed.
        received(config, state, form, job.success);
      } else if (state?.database === 'unknown') {
        setStatus(config.status, '<strong>Receipt not yet confirmed.</strong> Your form is still filled in. Retry the same details using this reference: ' + state.id + '. The same reference prevents duplicate records.');
      } else {
        setStatus(config.status, '<strong>Submission not completed.</strong> Your form is still filled in. Please try again or contact HPC at <a href="mailto:info@heartlandpridecenter.org">info@heartlandpridecenter.org</a>.');
      }
    } finally {
      inflight.delete(form);
      if (button) button.disabled = false;
    }
  }, true);
})();
