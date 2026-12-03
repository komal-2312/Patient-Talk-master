import { test, expect } from '@playwright/test';
import { loginAsSuperAdmin } from '../utils/login';

test('SF001 - Verify View Forms Navigation', async ({ page }) => {

    await loginAsSuperAdmin(page);

await page.getByRole('button', { name: 'View Forms' }).first().click();
    await expect(page.getByText('Department')).toBeVisible();

    await page.screenshot({
        path: 'screenshots/forms/SF001-ViewForms.png'
    });

});
test('SF002 - Verify Forms List', async ({ page }) => {
    await loginAsSuperAdmin(page);

    await page.getByRole('button', { name: 'View Forms' }).nth(4).click();

    await expect(
        page.getByText('Emergency Department')
    ).toBeVisible();

    await expect(
        page.getByText('Others')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/forms/SF002-FormsList.png'
    });
});

test('SF003 - Verify Form Details', async ({ page }) => {
    await loginAsSuperAdmin(page);

    await page.getByRole('button', { name: 'View Forms' }).nth(4).click();

    await page.getByText('Others').click();

    await expect(
        page.getByRole('button', {
            name: 'Back to Forms List'
        })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/forms/SF003-FormDetails.png'
    });
});

test('SF004 - Verify Response Details', async ({ page }) => {
    await loginAsSuperAdmin(page);

    await page.getByRole('button', { name: 'View Forms' }).nth(4).click();

    await page.getByText('Others').click();

    await page.getByRole('img').nth(4).click();

    await expect(
        page.getByRole('button', {
            name: 'Back to Forms List'
        })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/forms/SF004-Response.png'
    });
});

test('SF005 - Verify Multiple Responses', async ({ page }) => {
    await loginAsSuperAdmin(page);

    await page.getByRole('button', { name: 'View Forms' }).nth(4).click();

    await page.getByText('Emergency Department').click();

    await page.getByRole('img').nth(4).click();

    await page.getByRole('img').nth(5).click();

    await page.screenshot({
        path: 'screenshots/forms/SF005-MultipleResponses.png'
    });
});

test('SF006 - Verify Back Navigation', async ({ page }) => {
    await loginAsSuperAdmin(page);

    await page.getByRole('button', { name: 'View Forms' }).nth(4).click();

    await page.getByText('Others').click();

    await page.getByRole('button', {
        name: 'Back to Forms List'
    }).click();

    await expect(
        page.getByText('Emergency Department')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/forms/SF006-BackNavigation.png'
    });
});

test('SF007 - Verify Forms Page Visibility', async ({ page }) => {
    await loginAsSuperAdmin(page);

    await page.getByRole('button', { name: 'View Forms' }).nth(4).click();

    await expect(
        page.getByText('Emergency Department')
    ).toBeVisible();

    await expect(
        page.getByText('Others')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/forms/SF007-FormsPage.png'
    });
});