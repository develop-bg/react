import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Captcha from '../../components/Captcha.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const onToken = useCallback((t) => setCaptcha(t), []);

  const submit = async () => {
    setError(''); setBusy(true);
    try { await login(email, password, captcha); navigate('/akaunt'); }
    catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <div className="container narrow">
      <div className="page-head"><h1>Вход</h1></div>
      <div className="admin-card" style={{ maxWidth: 440, margin: '0 auto' }}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label>Имейл</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="field"><label>Парола</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} /></div>
        <Captcha onToken={onToken} />
        <button className="btn btn-brass" onClick={submit} disabled={busy} style={{ width: '100%', justifyContent: 'center' }}>{busy ? 'Влизане…' : 'Вход'}</button>
        <p className="form-note" style={{ marginTop: 16, textAlign: 'center' }}>Нямате акаунт? <Link to="/registraciya" className="link-brass">Регистрация</Link></p>
      </div>
    </div>
  );
}
