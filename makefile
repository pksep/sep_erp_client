BRANCH ?= main

git:
	git reset --hard origin/$(BRANCH)
	git fetch
	git checkout $(BRANCH)
	git pull origin $(BRANCH)
	git status

deploy-start:
	rsync -a production-space/views/deploy/ dist/
	make git
	pnpm install --strict-peer-dependencies

deploy-end:
	rsync -a build/ dist

deploy:
	make deploy-start
	pnpm run build
	make deploy-end