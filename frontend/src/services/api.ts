import axios from 'axios';
import { Language, Recipe } from '../types';

const API_BASE = process.env.REACT_APP_API_URL || 'https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com/prod';

export async function fetchRecipe(query: string, lang: Language): Promise<Recipe> {
  const response = await axios.post(`${API_BASE}/recipe`, {
    query: query.trim(),
    language: lang
  }, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 30000
  });
  return response.data;
}
