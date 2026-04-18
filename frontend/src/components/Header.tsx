import React from 'react';
import './Header.css';
import { Language } from '../types';

interface Props {
  lang: Language;
  onLangChange: (l: Language) => void;
}

export default function Header({ lang, onLangChange }: Props) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-icon">🌶️</span>
          <div>
            <h1 className="brand-name">
              {lang === 'telugu' ? 'ఆంధ్ర వంటలు' : 'Andhra Recipes'}
            </h1>
            <p className="brand-tagline">
              {lang === 'telugu' ? 'అసలైన తెలుగు వంటకాలు' : 'Authentic Telugu Cuisine'}
            </p>
          </div>
        </div>

        <div className="lang-switcher">
          <button
            className={`lang-btn ${lang === 'english' ? 'active' : ''}`}
            onClick={() => onLangChange('english')}
          >
            🇺🇸 English
          </button>
          <button
            className={`lang-btn ${lang === 'telugu' ? 'active' : ''}`}
            onClick={() => onLangChange('telugu')}
          >
            🇮🇳 తెలుగు
          </button>
        </div>
      </div>
    </header>
  );
}
