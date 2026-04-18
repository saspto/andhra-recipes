import React from 'react';
import './LoadingSpinner.css';
import { Language } from '../types';

export default function LoadingSpinner({ lang }: { lang: Language }) {
  const msg = lang === 'telugu' ? 'వంటకం సిద్ధం అవుతోంది...' : 'Preparing your recipe...';
  return (
    <div className="spinner-wrap">
      <div className="spinner-pots">
        <span>🫕</span>
        <span>🌶️</span>
        <span>🧄</span>
      </div>
      <div className="spinner-ring" />
      <p className="spinner-text">{msg}</p>
    </div>
  );
}
