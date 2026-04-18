import React, { KeyboardEvent } from 'react';
import './SearchBar.css';
import { Language } from '../types';

interface Props {
  lang: Language;
  query: string;
  onQueryChange: (v: string) => void;
  onSearch: (q: string) => void;
}

export default function SearchBar({ lang, query, onQueryChange, onSearch }: Props) {
  const placeholder = lang === 'telugu'
    ? 'వంటకం పేరు టైప్ చేయండి... (ఉదా: పులుసు, బిర్యానీ, పప్పు)'
    : 'Search any dish... (e.g. Pesarattu, Gongura Mutton, Pulihora)';

  const btnText = lang === 'telugu' ? 'వెతకండి' : 'Get Recipe';

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') onSearch(query);
  };

  return (
    <div className="search-wrapper">
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          type="text"
          value={query}
          onChange={e => onQueryChange(e.target.value)}
          onKeyDown={handleKey}
          placeholder={placeholder}
          autoComplete="off"
        />
        {query && (
          <button className="clear-btn" onClick={() => onQueryChange('')}>✕</button>
        )}
      </div>
      <button
        className="search-btn"
        onClick={() => onSearch(query)}
        disabled={!query.trim()}
      >
        {btnText}
      </button>
    </div>
  );
}
