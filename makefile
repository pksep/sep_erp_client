docker_build:
	docker build -t npo-client .
docker_run:
	docker run -p 80:8080 -v "$(CURDIR):/usr/src/app" -d --rm --name npo-client npo-client
docker_stop: 
	docker stop npo-client
docker_rmi:
	docker rmi npo-client
copy:
	git reset --hard HEAD 
	git pull
	git status
	npm i --legacy-peer-deps
	npm run build
	sudo cp -r dist/* /var/www/html
copy-test:
	git reset --hard HEAD 
	git pull
	git status
	npm i --legacy-peer-deps
	npm run build:dev
	sudo cp -r dist/* /var/www/html