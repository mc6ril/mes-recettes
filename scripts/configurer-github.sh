#!/usr/bin/env bash
# Règle le dépôt GitHub comme celui de « Mes finances ». Peut être relancé sans risque.
# Usage : scripts/configurer-github.sh [clé-du-compte-de-service.json]
set -euo pipefail

REPO="mc6ril/mes-recettes"
OWNER="mc6ril"
KEY_TITLE="Release"
SERVICE_ACCOUNT="${1:-}"
cd "$(dirname "$0")/.."

fail() {
  echo "✗ $1" >&2
  exit 1
}

command -v gh >/dev/null || fail "GitHub CLI manquant : brew install gh"
LOGIN=$(gh api user --jq .login) || fail "Non connecté : gh auth login"
[ "$LOGIN" = "$OWNER" ] || fail "Compte « $LOGIN » actif, « $OWNER » attendu : gh auth switch --user $OWNER"
[ -f .env.local ] || fail ".env.local introuvable"
[ -z "$SERVICE_ACCOUNT" ] || [ -f "$SERVICE_ACCOUNT" ] || fail "Fichier introuvable : $SERVICE_ACCOUNT"
gh api "repos/$REPO/branches/main-dev" --silent 2>/dev/null || fail "Branche main-dev absente : git push -u origin main-dev"

echo "• Branche par défaut main-dev, branches supprimées après fusion"
gh repo edit "$REPO" --default-branch main-dev --delete-branch-on-merge

echo "• Environnement release, réservé à main-dev"
gh api --silent -X PUT "repos/$REPO/environments/release" --input - <<'JSON'
{ "deployment_branch_policy": { "protected_branches": false, "custom_branch_policies": true } }
JSON
POLICIES=$(gh api "repos/$REPO/environments/release/deployment-branch-policies" --jq '.branch_policies[].name')
if ! grep -qx main-dev <<<"$POLICIES"; then
  gh api --silent -X POST "repos/$REPO/environments/release/deployment-branch-policies" -f name=main-dev
fi

echo "• Configuration web Firebase"
for NAME in VITE_FIREBASE_API_KEY VITE_FIREBASE_AUTH_DOMAIN VITE_FIREBASE_PROJECT_ID VITE_FIREBASE_APP_ID; do
  VALUE=$(sed -n "s/^$NAME=//p" .env.local)
  [ -n "$VALUE" ] || fail "$NAME vide dans .env.local"
  printf '%s' "$VALUE" | gh secret set "$NAME" --repo "$REPO" --env release
done

if [ -n "$SERVICE_ACCOUNT" ]; then
  echo "• Compte de service Firebase"
  gh secret set FIREBASE_SERVICE_ACCOUNT --repo "$REPO" --env release <"$SERVICE_ACCOUNT"
fi

SECRETS=$(gh secret list --repo "$REPO" --env release --json name --jq '.[].name')
if ! grep -qx RELEASE_DEPLOY_KEY <<<"$SECRETS"; then
  echo "• Clé de déploiement, seule autorisée à pousser sur main"
  WORK=$(mktemp -d)
  trap 'rm -rf "$WORK"' EXIT
  ssh-keygen -q -t ed25519 -N '' -C "release mes-recettes" -f "$WORK/release"
  gh repo deploy-key add "$WORK/release.pub" --repo "$REPO" --title "$KEY_TITLE" --allow-write
  gh secret set RELEASE_DEPLOY_KEY --repo "$REPO" --env release <"$WORK/release"
fi

echo "• Règles de branches"
for FILE in .github/rulesets/*.json; do
  NAME=$(sed -n 's/^  "name": "\(.*\)",$/\1/p' "$FILE")
  ID=$(gh api "repos/$REPO/rulesets" --jq ".[] | select(.name == \"$NAME\") | .id")
  if [ -n "$ID" ]; then
    gh api --silent -X PUT "repos/$REPO/rulesets/$ID" --input "$FILE"
  else
    gh api --silent -X POST "repos/$REPO/rulesets" --input "$FILE"
  fi
  echo "  $NAME"
done

echo "• Alertes de sécurité"
gh api --silent -X PUT "repos/$REPO/vulnerability-alerts"
gh api --silent -X PUT "repos/$REPO/automated-security-fixes"
gh api --silent -X PUT "repos/$REPO/private-vulnerability-reporting"

if ! grep -qx FIREBASE_SERVICE_ACCOUNT <<<"$SECRETS" && [ -z "$SERVICE_ACCOUNT" ]; then
  echo "⚠ Il manque la clé du compte de service : relancer avec son fichier en argument."
else
  echo "✔ GitHub est prêt. Supprime maintenant le fichier de clé de ton ordinateur."
fi
