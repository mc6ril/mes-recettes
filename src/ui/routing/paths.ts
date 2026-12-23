export const paths = {
  recipes: '/',
  newRecipe: '/recettes/nouvelle',
  recipe: (id: string) => `/recettes/${id}`,
  editRecipe: (id: string) => `/recettes/${id}/modifier`,
  cook: (id: string) => `/recettes/${id}/cuisine`,
  shopping: '/courses',
  ingredients: '/ingredients',
  household: '/foyer',
  join: (token: string) => `/rejoindre/${token}`,
  signIn: '/connexion',
  signUp: '/inscription',
  forgotPassword: '/mot-de-passe',
};
