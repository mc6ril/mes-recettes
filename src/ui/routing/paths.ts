export const paths = {
  recipes: '/',
  newRecipe: '/recettes/nouvelle',
  recipe: (id: string) => `/recettes/${id}`,
  editRecipe: (id: string) => `/recettes/${id}/modifier`,
  cook: (id: string) => `/recettes/${id}/cuisine`,
  week: '/semaine',
  shopping: '/courses',
  ingredients: '/ingredients',
  household: '/foyer',
  friends: '/foyer/amis',
  book: '/foyer/carnet',
  settings: '/foyer/reglages',
  base: '/foyer/base',
  editBase: (id: string) => `/foyer/base/${id}/modifier`,
  join: (token: string) => `/rejoindre/${token}`,
  befriend: (token: string) => `/amis/${token}`,
  shared: (token: string) => `/partage/${token}`,
  signIn: '/connexion',
  signUp: '/inscription',
  forgotPassword: '/mot-de-passe',
};

export const linkTo = (path: string): string => `${window.location.origin}/#${path}`;
