deploy-start:
	rsync -a production-space/views/deploy/ dist/
	git reset --hard HEAD 
	git pull
	git status
	pnpm install --strict-peer-dependencies
deploy-end:
	rsync -a build/ dist
deploy:
	make deploy-start
	pnpm run build
	make deploy-end