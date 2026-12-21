NPM := npm --prefix src

.DEFAULT_GOAL := help
.PHONY: help show pull install test lint build dev

help: ## Zeigt diese Hilfe
	@grep -E '^[a-z]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-8s %s\n", $$1, $$2}'

show: pull install test lint build dev ## Pull, Install, Test, Lint, Build und Dev-Server

pull: ## Holt den aktuellen Stand (nur Fast-Forward)
	git pull --ff-only

install: src/node_modules/.package-lock.json ## Installiert Abhängigkeiten, wenn sich der Lockfile geändert hat

src/node_modules/.package-lock.json: src/package-lock.json
	$(NPM) ci

test: install ## Führt die Tests aus
	$(NPM) test

lint: install ## Prüft den Code mit oxlint
	$(NPM) run lint

build: install ## Baut die Seite
	$(NPM) run build

dev: install ## Startet den Dev-Server
	$(NPM) run dev
