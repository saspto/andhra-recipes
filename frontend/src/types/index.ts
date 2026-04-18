export type Language = 'english' | 'telugu';

export interface Ingredient {
  item: string;
  quantity: string;
}

export interface Recipe {
  name: string;
  telugu_name?: string;
  description: string;
  servings: string;
  prep_time: string;
  cook_time: string;
  spice_level: 'mild' | 'medium' | 'hot' | 'very hot';
  category: string;
  ingredients: Ingredient[];
  instructions: string[];
  tips?: string[];
  regional_note?: string;
}
