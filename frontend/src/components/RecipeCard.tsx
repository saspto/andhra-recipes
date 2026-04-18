import React, { useState } from 'react';
import './RecipeCard.css';
import { Language, Recipe } from '../types';

interface Props {
  recipe: Recipe;
  lang: Language;
}

const spiceLabel: Record<string, { en: string; te: string; color: string }> = {
  mild:      { en: 'Mild',     te: 'తక్కువ కారం',   color: '#2D7A3A' },
  medium:    { en: 'Medium',   te: 'మధ్యస్థ కారం',  color: '#E8A820' },
  hot:       { en: 'Hot 🌶️',   te: 'కారం 🌶️',      color: '#E74C3C' },
  'very hot':{ en: 'Very Hot 🌶️🌶️', te: 'చాలా కారం 🌶️🌶️', color: '#8B0000' },
};

export default function RecipeCard({ recipe, lang }: Props) {
  const [activeTab, setActiveTab] = useState<'ingredients' | 'instructions'>('ingredients');
  const sp = spiceLabel[recipe.spice_level] || spiceLabel['medium'];

  const t = (en: string, te: string) => lang === 'telugu' ? te : en;

  return (
    <div className="recipe-card" role="article">
      {/* Title */}
      <div className="recipe-header">
        <div>
          <h2 className="recipe-name">{recipe.name}</h2>
          {recipe.telugu_name && <p className="recipe-te-name">{recipe.telugu_name}</p>}
        </div>
        <span className="spice-badge" style={{ background: sp.color }}>
          {lang === 'telugu' ? sp.te : sp.en}
        </span>
      </div>

      {/* Description */}
      <p className="recipe-desc">{recipe.description}</p>

      {/* Meta chips */}
      <div className="recipe-meta">
        <div className="meta-chip">
          <span className="meta-icon">⏱️</span>
          <div>
            <p className="meta-label">{t('Prep', 'తయారీ')}</p>
            <p className="meta-val">{recipe.prep_time}</p>
          </div>
        </div>
        <div className="meta-chip">
          <span className="meta-icon">🍳</span>
          <div>
            <p className="meta-label">{t('Cook', 'వంట')}</p>
            <p className="meta-val">{recipe.cook_time}</p>
          </div>
        </div>
        <div className="meta-chip">
          <span className="meta-icon">🍽️</span>
          <div>
            <p className="meta-label">{t('Serves', 'వడ్డింపు')}</p>
            <p className="meta-val">{recipe.servings}</p>
          </div>
        </div>
        <div className="meta-chip">
          <span className="meta-icon">🏷️</span>
          <div>
            <p className="meta-label">{t('Type', 'రకం')}</p>
            <p className="meta-val">{recipe.category}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        <button
          className={`tab-btn ${activeTab === 'ingredients' ? 'active' : ''}`}
          onClick={() => setActiveTab('ingredients')}
        >
          {t('🥘 Ingredients', '🥘 పదార్థాలు')}
        </button>
        <button
          className={`tab-btn ${activeTab === 'instructions' ? 'active' : ''}`}
          onClick={() => setActiveTab('instructions')}
        >
          {t('📋 Instructions', '📋 తయారీ విధానం')}
        </button>
      </div>

      {/* Tab content */}
      {activeTab === 'ingredients' && (
        <div className="tab-content">
          <ul className="ingredient-list">
            {recipe.ingredients.map((ing, i) => (
              <li key={i} className="ingredient-item">
                <span className="ing-dot" />
                <span className="ing-item">{ing.item}</span>
                <span className="ing-qty">{ing.quantity}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === 'instructions' && (
        <div className="tab-content">
          <ol className="instruction-list">
            {recipe.instructions.map((step, i) => (
              <li key={i} className="instruction-step">
                <span className="step-num">{i + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Tips */}
      {recipe.tips && recipe.tips.length > 0 && (
        <div className="tips-box">
          <h4 className="tips-title">
            💡 {t("Chef's Tips", "వంట చిట్కాలు")}
          </h4>
          <ul className="tips-list">
            {recipe.tips.map((tip, i) => <li key={i}>{tip}</li>)}
          </ul>
        </div>
      )}

      {/* Regional note */}
      {recipe.regional_note && (
        <div className="regional-note">
          <span>🗺️</span>
          <p>{recipe.regional_note}</p>
        </div>
      )}
    </div>
  );
}
