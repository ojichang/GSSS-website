(() => {
  const form = document.querySelector('.inquiry-form');
  if (!form) return;

  // Public form ID only. The recipient and any secrets belong in the service settings.
  const formId = 'myejdybb';
  // Formspree also restricts submissions on the server. Local previews never send.
  const enabled = location.origin === 'https://gs-spatial.studio' ||
    location.origin === 'https://www.gs-spatial.studio';
  const ja = document.documentElement.lang === 'ja';
  const fallback = document.querySelector('.form-fallback');
  const button = form.querySelector('.form-submit');
  const result = form.querySelector('.form-result');
  const mode = form.querySelector('.form-mode');
  const privacy = form.querySelector('.form-provider');
  const fields = ['name', 'email', 'organization', 'message'].map(key => form.elements.namedItem(key));
  const label = button.textContent;
  const invalid = ja ? '空白以外の文字を入力してください。' : 'Please enter more than spaces.';
  const failure = ja
    ? '送信を確認できませんでした。入力内容は残っています。しばらくしてからもう一度お試しください。'
    : 'We could not confirm your submission. Your message is still here. Please try again later.';

  mode.hidden = enabled;
  privacy.hidden = !enabled;
  if (!enabled) button.textContent = ja ? '入力内容をチェック' : 'Check entries';
  for (const field of fields) {
    field.addEventListener('input', () => {
      field.setCustomValidity('');
      result.textContent = '';
    });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    for (const field of fields) {
      field.setCustomValidity(field.required && !field.value.trim() ? invalid : '');
    }
    if (!form.reportValidity()) return;
    if (form.elements.namedItem('_gotcha').value) {
      result.textContent = failure;
      return;
    }
    if (!enabled) {
      result.textContent = ja ? '必須項目の入力を確認しました。メールは送信していません。'
        : 'Required fields are complete. No email was sent.';
      return;
    }

    const data = new FormData(form);
    for (const field of fields) data.set(field.name, field.value.trim());
    data.set('subject', ja ? 'GSSS｜お問い合わせ' : 'GSSS | Project inquiry');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    button.disabled = true;
    button.textContent = ja ? '送信中…' : 'Sending…';
    for (const field of fields) field.readOnly = true;
    result.textContent = '';
    try {
      const response = await fetch('https://formspree.io/f/' + formId, {
        method: 'POST', headers: { Accept: 'application/json' }, body: data,
        redirect: 'error', credentials: 'omit', signal: controller.signal
      });
      if (response.status === 429) {
        result.textContent = ja ? '現在、送信を受け付けられません。時間をおいてもう一度お試しください。'
          : 'Too many requests. Please try again later.';
        return;
      }
      if (!response.ok) throw new Error('Not accepted');
      const reply = await response.json();
      if (reply.error || reply.errors || reply.ok === false ||
          (reply.ok !== true && typeof reply.next !== 'string')) {
        throw new Error('Unexpected response');
      }
      form.reset();
      result.textContent = ja ? 'お問い合わせありがとうございます。送信が完了しました。'
        : 'Thank you. Your inquiry has been submitted.';
    } catch {
      result.textContent = failure;
    } finally {
      clearTimeout(timer);
      button.disabled = false;
      button.textContent = label;
      for (const field of fields) field.readOnly = false;
    }
  });
  button.disabled = false;
  fallback.hidden = true;
  form.hidden = false;
})();
