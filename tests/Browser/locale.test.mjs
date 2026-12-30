import { expect, test } from 'playwright/test';

test('reselecting a history-restored language persists it for the next visit', async ({
    page,
    context,
}) => {
    async function checkPage(text, locale) {
        await expect(page.getByText(text, { exact: true })).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
    }

    const forgot = page.getByRole('link', { name: 'Forgot your password?' });
    const language = page.getByRole('button', { name: 'Language' });

    await page.goto('/login?lang=en');
    await forgot.click();
    await checkPage('Forgot password', 'en');
    await language.click();
    await page.getByRole('menuitemradio', { name: 'Deutsch' }).click();
    await checkPage('Passwort vergessen', 'de');

    await page.goBack();
    await checkPage('Remember me', 'en');
    await page.goForward();
    await checkPage('Passwort vergessen', 'de');
    await page.goBack();
    await checkPage('Remember me', 'en');

    // A fresh page uses the server preference, not Inertia's history.
    const fresh = await context.newPage();
    await fresh.goto('/login');
    await expect(
        fresh.getByText('Angemeldet bleiben', { exact: true }),
    ).toBeVisible();
    await fresh.close();

    await language.click();
    const english = page.getByRole('menuitemradio', { name: 'English' });
    await expect(english).toHaveAttribute('aria-checked', 'true');
    await Promise.all([
        page.waitForResponse('**/login?lang=en'),
        english.click(),
    ]);
    await forgot.click();
    await checkPage('Forgot password', 'en');
    expect(new URL(page.url()).searchParams.has('lang')).toBe(false);
});
