import { Page, APIRequestContext } from '@playwright/test';
import logger from './logger';
import { ENV, SELECTORS } from '../config'; // Assuming there's a config file for configuration

/**
 * AbstractPage serves as a base class for other page objects to inherit from.
 * It contains the common functionality for interacting with web pages.
 */
export abstract class AbstractPage {
    protected page: Page;

    /**
     * Initializes the page object with a Playwright page instance.
     * @param page - Экземпляр Playwright Page для взаимодействия с браузером.
     */
    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Abstract method for opening a page URL. 
     * This must be implemented by subclasses that inherit from AbstractPage.
     * @param url - URL для открытия.
     */
    abstract open(url: string): Promise<void>;

    /**
     * Authenticate the user by logging in.
     * @param requestContext - Playwright APIRequestContext for making API requests.
     * @param login - The login username.
     * @param password - The login password.
     */
    async authenticate(requestContext: APIRequestContext, login: string, password: string): Promise<void> {
        const result = await requestContext.post('/', {
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json'
            },
            data: { login, password }
        });
console.log(result);
        const data = await result.json();

        await this.page.goto('/');

        await this.page.evaluate(data => {
            localStorage.setItem('auth', JSON.stringify(data));
        }, data);

        await this.page.context().storageState({ path: 'e2e/temp/.auth-state.json' });
    }

    /**
     * Simulate mouseover and read tooltip.
     * @param hoverSelector - CSS селектор элемента, на который нужно навести курсор.
     * @param tooltipSelector - CSS селектор тултипа, который появляется при наведении.
     * @returns Текст тултипа.
     */
    async readTooltip(hoverSelector: string, tooltipSelector: string): Promise<string | null> {
        await this.page.hover(hoverSelector); // Наводим курсор на элемент
        await this.page.waitForSelector(tooltipSelector); // Ожидаем появления тултипа
        const tooltipText = await this.page.locator(tooltipSelector).textContent(); // Читаем текст тултипа
        return tooltipText;
    }

    /**
     * Navigate to the specified selector or URL.
     * @param selectorKey - Ключ селектора для навигации.
     */
    async nav(dataTestId: string): Promise<true | string> {
        try {
            const elementHandles = await this.page.$$(`[data-testid="${dataTestId}"]`);
            const elementCount = elementHandles.length;
            console.log(dataTestId);
            if (elementCount === 0) {
                const errorMessage = `Navigation failed: Element with data-testid "${dataTestId}" not found.`;
                logger.error(errorMessage);
                return errorMessage;
            }

            if (elementCount > 1) {
                const errorMessage = `Navigation failed: Multiple elements with data-testid "${dataTestId}" found. Expected only one.`;
                logger.error(errorMessage);
                return errorMessage;
            }

            await elementHandles[0].click();
            await this.page.waitForLoadState('load');
            const pageUrl = this.page.url();
            const pageTitle = await this.page.title();
            const pageBreadcrumb = await this.page.innerText('.breadcrumb');

            logger.info(`Navigated to: ${pageUrl}`);
            logger.info(`Page Title: ${pageTitle}`);
            logger.info(`Breadcrumb: ${pageBreadcrumb}`);
            return true;
        } catch (error) {
            const errorMessage = `Navigation failed: ${error.message}`;
            logger.error(errorMessage);
            return errorMessage;
        }
    }

    /**
     * Verify that the current URL matches the expected URL.
     * @param expectedPath - Ожидаемый путь URL.
     */
    async checkUrl(expectedPath: string): Promise<true | string> {
        try {
            const actualURL = new URL(this.page.url());
            const actualPath = actualURL.pathname;
            if (actualPath !== expectedPath) {
                const errorMessage = `URL path does not match. Expected: ${expectedPath}, Actual: ${actualPath}`;
                logger.error(errorMessage);
                return errorMessage;
            }
            logger.info(`URL path verification passed: ${actualPath}`);
            return true;
        } catch (error) {
            const errorMessage = `URL path verification failed: ${error.message}`;
            logger.error(errorMessage);
            return errorMessage;
        }
    }

    /**
     * Verify that the page title matches the expected title.
     * @param expectedTitle - Ожидаемый заголовок.
     */
    async checkTitle(expectedTitle: string): Promise<void> {
        const actualTitle = await this.page.title();
        if (actualTitle !== expectedTitle) {
            throw new Error(`Title does not match. Expected: ${expectedTitle}, Actual: ${actualTitle}`);
        }
        logger.info(`Title verification passed: ${actualTitle}`);
    }

    /**
     * Verify the user's language selection on the page.
     * @param expectedLanguage - Ожидаемый язык.
     */
    async checkLanguage(expectedLanguage: string): Promise<void> {
        const languageElement = await this.page.$('selector-for-language-element'); // Замените на актуальный селектор
        const language = await languageElement.textContent();
        if (language !== expectedLanguage) {
            throw new Error(`Language does not match. Expected: ${expectedLanguage}, Actual: ${language}`);
        }
        logger.info(`Language verification passed: ${language}`);
    }

    /**
     * Verify that the breadcrumb matches the expected breadcrumb.
     * @param expectedBreadcrumb - Ожидаемый хлебный крошка.
     */
    async checkBreadCrumb(expectedBreadcrumb: string): Promise<void> {
        const actualBreadcrumb = await this.page.innerText('.breadcrumb');
        if (actualBreadcrumb !== expectedBreadcrumb) {
            throw new Error(`Breadcrumb does not match. Expected: ${expectedBreadcrumb}, Actual: ${actualBreadcrumb}`);
        }
        logger.info(`Breadcrumb verification passed: ${actualBreadcrumb}`);
    }

    /**
     * Capture a screenshot.
     * @param filename - Имя файла для сохранения скриншота.
     */
    async captureScreenshot(filename: string): Promise<void> {
        logger.info(`Capturing screenshot: ${filename}`);
        await this.page.screenshot({ path: filename });
    }
}
