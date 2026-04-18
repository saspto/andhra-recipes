import React from 'react';
import './SuggestedDishes.css';
import { Language } from '../types';

interface Props {
  lang: Language;
  onSelect: (dish: string) => void;
}

const suggestions = [
  { en: 'Pesarattu', te: 'పెసరట్టు' },
  { en: 'Gongura Mutton', te: 'గోంగూర మటన్' },
  { en: 'Pulihora', te: 'పులిహోర' },
  { en: 'Gutti Vankaya', te: 'గుట్టి వంకాయ' },
  { en: 'Andhra Chicken Curry', te: 'ఆంధ్ర చికెన్ కర్రీ' },
  { en: 'Pappu Charu', te: 'పప్పు చారు' },
  { en: 'Majjiga Pulusu', te: 'మజ్జిగ పులుసు' },
  { en: 'Bobbatlu', te: 'బొబ్బట్లు' },
  { en: 'Kodi Vepudu', te: 'కోడి వేపుడు' },
  { en: 'Rasam', te: 'రసం' },
];

export default function SuggestedDishes({ lang, onSelect }: Props) {
  const label = lang === 'telugu' ? 'జనప్రియ వంటకాలు:' : 'Popular dishes:';

  return (
    <div className="suggestions">
      <span className="suggestions-label">{label}</span>
      <div className="chips">
        {suggestions.map(s => (
          <button
            key={s.en}
            className="chip"
            onClick={() => onSelect(s.en)}
          >
            {lang === 'telugu' ? s.te : s.en}
          </button>
        ))}
      </div>
    </div>
  );
}
