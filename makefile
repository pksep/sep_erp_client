BRANCH ?= main

git:
	@BRANCH=$(BRANCH); \
	if git ls-remote --exit-code --heads origin $$BRANCH; then \
		echo "Branch $$BRANCH exists, proceeding..."; \
	else \
		echo "Branch $$BRANCH does not exist, defaulting to 'main'"; \
		BRANCH=main; \
	fi; \
	git reset --hard origin/$$BRANCH; \
	git fetch; \
	git checkout $$BRANCH; \
	git pull origin $$BRANCH; \
	git status

deploy-start:
	rsync -a production-space/views/deploy/ dist/
	make git
	pnpm i @sep-erp-server/zod-shared@latest
	pnpm install --strict-peer-dependencies --ignore-scripts
	git add .
	git commit -m "Publish changes"
	git push origin $(BRANCH)

deploy-end:
	rsync -a build/ dist

deploy:
	make deploy-start
	pnpm run build
	make deploy-end