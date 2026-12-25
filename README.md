# AlerteLib

Application web de détection des vulnérabilités des dépendances logicielles.

## MVP — Sprint 1

- Saisie manuelle de dépendances npm au format `nom@version`, une par ligne.
- API REST Node.js/TypeScript interrogeant OSV.
- Affichage des vulnérabilités retournées par OSV.
- Aucun compte, paiement, e-mail, import SBOM ou surveillance planifiée dans ce sprint.
- Les tests automatisés simulent OSV et ne dépendent jamais du service externe.

## Stack

- Frontend : React + Vite + TypeScript.
- API : Node.js + Express + TypeScript.
- Base : PostgreSQL via Docker Compose (infra prête au Sprint 1 ; pas de persistance des scans dans le MVP initial).
- Conteneurs : Docker / Docker Compose.
- CI : GitHub Actions.
- Tests : Vitest, Supertest, Playwright.

## Structure cible

```text
frontend/       React UI
backend/        Express REST API
tests/e2e/      Playwright
.github/        GitHub Actions
docker-compose.yml
```

## Démarrage

Prérequis : Node.js 22+, npm et Docker Desktop.

```bash
npm install
npm run dev
```

Frontend : http://localhost:5173  
API : http://localhost:3000/health

Démarrer PostgreSQL et les conteneurs :

```bash
docker compose up --build
```

## Contrat API initial

`POST /api/scans`

```json
{ "packages": ["express@4.18.2", "lodash@4.17.20"] }
```

Le backend associe chaque dépendance à l'écosystème OSV `npm`. Une erreur du fournisseur est distinguée d'une réponse sans vulnérabilité.

## Qualité

- Validation côté client et serveur.
- OSV mocké dans les tests unitaires, API et E2E.
- Les tests n'appellent pas `api.osv.dev`.
- Une absence de résultat OSV n'est pas une garantie de sécurité.
- Ne pas inventer une sévérité si OSV ne la fournit pas.
- La suite QA complète est la dernière étape de validation du workflow CI.

## Pilotage

Jira : [AlerteLib — projet CYBER](https://gophishgophish00.atlassian.net/jira/software/projects/CYBER/boards/36)

Le projet Jira a actuellement la clé **CYBER** (et non ALIB). Les sprints et tickets du MVP sont suivis dans ce projet.
