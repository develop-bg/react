import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

// Renders a Cloudflare Turnstile or Google reCAPTCHA v3 widget — but ONLY if a site key
// is configured in the backend. If none is set, it renders nothing and reports no token,
// so forms work normally (the "off when empty, on when filled" behaviour).
export default function Captcha({ onToken }) {
  const [cfg, setCfg] = useState(null);
  const ref = useRef(null);

  useEffect(() => { api.security().then(setCfg).catch(() => setCfg({ captchaEnabled: false })); }, []);

  useEffect(() => {
    if (!cfg || !cfg.captchaEnabled || !cfg.captchaSiteKey) return;
    const provider = cfg.captchaProvider === 'recaptcha' ? 'recaptcha' : 'turnstile';
    const scriptId = 'captcha-script-' + provider;

    const render = () => {
      if (provider === 'turnstile' && window.turnstile && ref.current) {
        ref.current.innerHTML = '';
        window.turnstile.render(ref.current, { sitekey: cfg.captchaSiteKey, callback: (t) => onToken(t) });
      } else if (provider === 'recaptcha' && window.grecaptcha) {
        window.grecaptcha.ready(() => {
          window.grecaptcha.execute(cfg.captchaSiteKey, { action: 'submit' }).then((t) => onToken(t));
        });
      }
    };

    if (!document.getElementById(scriptId)) {
      const s = document.createElement('script');
      s.id = scriptId;
      s.src = provider === 'turnstile'
        ? 'https://challenges.cloudflare.com/turnstile/v0/api.js'
        : 'https://www.google.com/recaptcha/api.js?render=' + cfg.captchaSiteKey;
      s.async = true; s.defer = true;
      s.onload = render;
      document.head.appendChild(s);
    } else {
      render();
    }
  }, [cfg, onToken]);

  if (!cfg || !cfg.captchaEnabled || !cfg.captchaSiteKey) return null;
  if (cfg.captchaProvider === 'recaptcha') return null; // v3 is invisible
  return <div ref={ref} style={{ margin: '12px 0' }} />;
}
