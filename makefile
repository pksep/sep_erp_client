
deploy-start:
	rsync -a production-space/views/deploy/ dist/
	git reset --hard HEAD 
	git pull
	git status
	npm i --legacy-peer-deps
deploy-end:
	rsync -a build/ dist
deploy:
	make deploy-start
	npm run build
	make deploy-end
deploy-test:
	make deploy-start
	npm run build:dev
	make deploy-end