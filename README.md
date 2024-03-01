# sep_erp_client

## License
This project is licensed under the terms of the [SEP_ERP_CLIENT License](./LICENSE_EN.txt).


## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### Lints and fixes files
```
npm run lint
```

# Code Styles
* Табы = 2 пробела
* css стили пишутся без отступов от ктрая
* Основные страницы в папке **views**
* Компоненты(и страницы которые относятся к странице в **views**)  в одноименных папках в папке **components** 
* Папка **components** содержит другие компоненты которые часто используются в приложении, например модальные окна, они находятся в корне папки **components**.
* Поочередность наименование методов vue в компонентах
	* props
	* data()
	* watch
	* computed | components - между ними любая очередность
	* любые другие 
	* methods
	* mounted
* структура файла в компонентах ВСЕГДА:
	* html
	* script
	* css
> Docker используется для запуска в тестовом режиме на проде
> Проект билдится с помощью make файла и загружается в директорию `/var/www/html` автоматически

# Настройки путей Apache 

> Файл /etc/apache2/apache2.conf потому что .htaccess здесь бесполезен
```
<Directory /var/www/html/>
	RewriteEngine On
	RewriteBase /
	RewriteRule ^index\.html$ - [L]
	RewriteCond %{REQUEST_FILENAME} !-f
	RewriteCond %{REQUEST_FILENAME} !-d
	RewriteRule . /index.html [L]
</Directory>
```
> sudo a2enmod rewrite && sudo service apache2 restart

## Code Style Git
1. Оставляйте пустую строку между заголовком и описанием.
2. Указываем тип коммита.
    - feature — используется при добавлении новой функциональности уровня приложения
    - fix — если исправили какую-то серьезную багу
    - docs — всё, что касается документации
    - style — исправляем опечатки, исправляем форматирование
    - refactor — рефакторинг кода приложения
    - test — всё, что связано с тестированием
    - chore — обычное обслуживание кода
3. Указываем область действия коммита
Сразу после типа коммита без всяких пробелов указываем в скобках область, на которую распространяется наш коммит.
После этого пишем наш стандартный коммит.
Например при добавлении нового функционала в код модуля:
```
refactor(audio-controls) use common library for all controls
```
или в файле:
```
chore(Gruntfile.js) add watch task
```
Если областей несколько указываем их через запятую.

С новыми ветками наименование так же с коммитами:
```
refactor(audio-controls)_new_branch
```
