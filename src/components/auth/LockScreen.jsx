import React, { useState } from 'react';
import { Lock, ShieldCheck, ShieldAlert, Delete, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LockScreen() {
  const { currentUser, isLocked, unlockSession } = useAuth();
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);

  if (!isLocked) return null;

  const handleDigitClick = (num) => {
    if (pinInput.length < 4) {
      const nextPin = pinInput + num;
      setPinInput(nextPin);
      setError(false);

      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setPinInput(prev => prev.slice(0, -1));
    setError(false);
  };

  const verifyPin = (pinToTest) => {
    const success = unlockSession(pinToTest);
    if (success) {
      setPinInput('');
      setError(false);
    } else {
      setError(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
      setPinInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key >= '0' && e.key <= '9') {
      handleDigitClick(e.key);
    } else if (e.key === 'Backspace') {
      handleBackspace();
    }
  };

  return (
    <div className="lockscreen-overlay" onKeyDown={handleKeyDown} tabIndex={0} autoFocus>
      {/* Background Ambient Glows */}
      <div className="lock-glow glow-1"></div>
      <div className="lock-glow glow-2"></div>

      <div className={`lockscreen-glass-card ${shaking ? 'shake-anim' : ''}`}>
        {/* Header Avatar Ring */}
        <div className="lock-avatar-ring">
          <span className="lock-avatar-icon">{currentUser?.avatar || '👤'}</span>
          <div className="lock-badge-icon">
            <Lock size={14} />
          </div>
        </div>

        <h2 className="lock-title">GestCour by Technova</h2>
        <div className="lock-user-badge">
          <span className="user-name-text">{currentUser?.fullName}</span>
          <span className="user-role-pill">{currentUser?.roleLabel}</span>
        </div>

        <p className="lock-subtext">
          Saisissez votre code PIN à 4 chiffres (Par défaut: <strong>{currentUser?.pin || '1234'}</strong>)
        </p>

        {/* PIN Indicators Dots */}
        <div className="pin-dots-container">
          {[0, 1, 2, 3].map((idx) => (
            <div 
              key={idx} 
              className={`pin-dot ${idx < pinInput.length ? 'filled' : ''} ${error ? 'error' : ''}`}
            />
          ))}
        </div>

        {error && (
          <div className="lock-error-banner">
            <ShieldAlert size={14} /> Code PIN incorrect. Réessayez.
          </div>
        )}

        {/* Numpad */}
        <div className="numpad-grid">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button 
              key={digit} 
              className="numpad-btn" 
              onClick={() => handleDigitClick(digit)}
            >
              {digit}
            </button>
          ))}
          <button className="numpad-btn numpad-btn-del" onClick={handleBackspace} title="Effacer">
            <Delete size={20} />
          </button>
          <button className="numpad-btn" onClick={() => handleDigitClick('0')}>
            0
          </button>
          <button 
            className="numpad-btn numpad-btn-submit" 
            onClick={() => verifyPin(pinInput)}
            disabled={pinInput.length !== 4}
            title="Déverrouiller"
          >
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
