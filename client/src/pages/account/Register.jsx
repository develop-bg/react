import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Captcha from '../../components/Captcha.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [captcha, setCaptcha] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const onToken = useCallback((t) => setCaptcha(t), []);

  const submit = async () => {
    setError('');
    if (form.password.length < 6) { setError('Паролата трябва да е поне 6 знака.'); return; }
    setBusy(true);
    try { await register({ ...form, captchaToken: captcha }); navigate('/akaunt'); }
    catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <div className="container narrow">
      <div className="page-head"><h1>Регистрация</h1></div>
      <div className="admin-card" style={{ maxWidth: 440, margin: '0 auto' }}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label>Име</label><input value={form.name} onChange={set('name')} /></div>
        <div className="field"><label>Имейл</label><input type="email" value={form.email} onChange={set('email')} /></div>
        <div className="field"><label>Парола</label><input type="password" value={form.password} onChange={set('password')} /></div>
        <Captcha onToken={onToken} />
        <button className="btn btn-brass" onClick={submit} disabled={busy} style={{ width: '100%', justifyContent: 'center' }}>{busy ? 'Създаване…' : 'Създай акаунт'}</button>
        <p className="form-note" style={{ marginTop: 16, textAlign: 'center' }}>Вече имате акаунт? <Link to="/vhod" className="link-brass">Вход</Link></p>
      </div>
    </div>
  );
}
