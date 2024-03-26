
deploy-preview:
	sudo cp -r production-space/views/deploy/* dist/
deploy:
	make deploy-preview
	git reset --hard HEAD 
	git pull
	git status
	npm i --legacy-peer-deps
	npm run build
deploy-test:
	git reset --hard HEAD 
	git pull
	git status
	npm i --legacy-peer-deps
	npm run build:dev