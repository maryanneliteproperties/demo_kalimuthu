(() => {
  'use strict';
  const SUPABASE_URL = 'https://hnxynndrarzruewchmfh.supabase.co';
  const PUBLISHABLE_KEY = "sb_publishable_jJcWF0Do2v_29T0wGdsX4A_-H80ZcfK";
  const LANDING_PAGE = 'mary-ann-elite-farmland';
  const form = document.getElementById('visit-form');
  const name = document.getElementById('name');
  const phone = document.getElementById('phone');
  const date = document.getElementById('date');
  const interest = document.getElementById('interest');
  const button = form.querySelector('button[type="submit"]');
  const note = form.querySelector('.note');
  note.textContent = 'We save your enquiry securely for our sales team to contact you, then open WhatsApp for you to send the details.';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.style.margin = '12px 0 0';
  form.append(status);
  name.maxLength = 100;
  const indiaDate = (value) => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(value);
    const get = (type) => parts.find(part => part.type === type).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  };
  date.min = indiaDate(new Date());
  date.max = indiaDate(new Date(Date.now() + 365 * 86400000));
  let savedSignature = null;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const payload = {
      customer_name: name.value.trim(),
      mobile_number: phone.value.trim(),
      preferred_visit_date: date.value,
      interested_in: interest.value,
      landing_page: LANDING_PAGE
    };
    if (!payload.customer_name || !/^[6-9][0-9]{9}$/.test(payload.mobile_number) || !form.reportValidity()) {
      status.textContent = 'Please enter a valid name, mobile number and visit date.';
      status.style.color = '#9a241b';
      return;
    }
    button.disabled = true;
    button.textContent = 'Saving enquiry…';
    status.style.color = '#123d30';
    status.textContent = 'Submitting your enquiry…';
    const signature = JSON.stringify(payload);
    try {
      if (savedSignature !== signature) {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/landingpage_enquiries`, {
          method: 'POST',
          headers: { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: signature,
          signal: AbortSignal.timeout(15000)
        });
        if (!response.ok) throw new Error('Enquiry could not be saved');
        savedSignature = signature;
      }
      status.textContent = 'Enquiry saved successfully. Opening WhatsApp…';
      const message = `Hello Mary Ann Elite Properties! I would like to enquire about your Poonjuthi farmland.\nName: ${payload.customer_name}\nMobile: ${payload.mobile_number}\nPreferred visit date: ${payload.preferred_visit_date}\nInterest: ${payload.interested_in}`;
      window.location.href = `https://wa.me/919676222700?text=${encodeURIComponent(message)}`;
    } catch {
      status.style.color = '#9a241b';
      status.textContent = 'Unable to save your enquiry. Please try again or call our team.';
    } finally {
      button.disabled = false;
      button.textContent = 'Send enquiry on WhatsApp';
    }
  });
})();
