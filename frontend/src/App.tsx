import React, { useState, useCallback } from 'react';
import './App.css';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import RecipeCard from './components/RecipeCard';
import SuggestedDishes from './components/SuggestedDishes';
import LoadingSpinner from './components/LoadingSpinner';
import { fetchRecipe } from './services/api';
import { Language, Recipe } from './types';

export default function App() {
  const [lang, setLang] = useState<Language>('english');
  const [query, setQuery] = useState('');
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError('');
    setRecipe(null);
    try {
      const result = await fetchRecipe(searchQuery, lang);
      setRecipe(result);
    } catch (e: any) {
      setError(lang === 'telugu'
        ? 'వంటకం వివరాలు తీసుకురావడంలో సమస్య ఉంది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
        : 'Failed to fetch recipe. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [lang]);

  const handleSuggestion = (dish: string) => {
    setQuery(dish);
    handleSearch(dish);
  };

  React.useEffect(() => {
    document.body.className = lang === 'telugu' ? 'lang-telugu' : '';
  }, [lang]);

  return (
    <div className="app">
      <Header lang={lang} onLangChange={setLang} />
      <main className="main">
        <div className="hero">
          <div className="hero-text">
            <h2 className="hero-title">
              {lang === 'telugu'
                ? 'అసలైన ఆంధ్ర వంటలు'
                : 'Authentic Andhra Recipes'}
            </h2>
            <p className="hero-sub">
              {lang === 'telugu'
                ? 'మీకు ఇష్టమైన వంటకం పేరు అడగండి'
                : 'Ask for any dish and get the authentic recipe'}
            </p>
          </div>
          <div className="spice-dots">
            <span className="dot red" />
            <span className="dot orange" />
            <span className="dot yellow" />
            <span className="dot green" />
          </div>
        </div>

        <SearchBar
          lang={lang}
          query={query}
          onQueryChange={setQuery}
          onSearch={handleSearch}
        />

        <SuggestedDishes lang={lang} onSelect={handleSuggestion} />

        {loading && <LoadingSpinner lang={lang} />}

        {error && (
          <div className="error-box">
            <span className="error-icon">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {recipe && !loading && <RecipeCard recipe={recipe} lang={lang} />}
      </main>

      <footer className="footer">
        <p>
          {lang === 'telugu'
            ? '🌶️ అసలైన ఆంధ్ర వంటల రుచి మీకోసం'
            : '🌶️ Bringing the authentic taste of Andhra to your kitchen'}
        </p>
      </footer>
    </div>
  );
}
