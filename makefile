
deploy-start:
	rsync -a production-space/views/deploy/ dist/
deploy-end:
	rsync -a build/ dist/
deploy:
	make deploy-start
	git reset --hard HEAD 
	git pull
	git status
	npm i --legacy-peer-deps
	npm run build
	make deploy-end