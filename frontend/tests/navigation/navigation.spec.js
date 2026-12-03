import { test, expect } from '@playwright/test';
import { loginAsAdmin } from '../utils/login';
test('NV001 - Verify Admin Dashboard', async ({ page }) => {
    await loginAsAdmin(page);

    await expect(page).toHaveURL(/.*dashboard/);

    await expect(
        page.getByRole('heading', { name: 'CITY HOSPITAL' })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/navigation/NV001-Dashboard.png',
        fullPage: true
    });
});

// NV002
test('NV002 - Verify Contact Person Navigation', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', {
        name: '☰'
    }).click();

    await page.getByRole('button', {
        name: 'Contact Person'
    }).click();

    await expect(
        page.getByText('Contact Person')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/navigation/NV002-ContactPerson.png',
        fullPage: true
    });
});

// NV003
test('NV003 - Verify Theme Settings', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', {
        name: '☰'
    }).click();

    await page.getByRole('button', {
        name: 'Theme Change'
    }).click();

    await page.getByText('Soft Rose').click();

    await page.getByRole('button', {
        name: 'Save & Apply Theme'
    }).click();

    await expect(
        page.getByRole('button', {
            name: 'Restore Defaults'
        })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/navigation/NV003-ThemeSettings.png',
        fullPage: true
    });
});

// NV004
test('NV004 - Verify Analytics Navigation', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', {
        name: '☰'
    }).click();

    await page.getByRole('button', {
        name: 'Analytics'
    }).click();

    await expect(
        page.getByText('Total complaints')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/navigation/NV004-Analytics.png',
        fullPage: true
    });
});

// NV005
test('NV005 - Verify Logout', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', {
        name: '☰'
    }).click();

    await page.getByRole('button', {
        name: 'Logout'
    }).click();

    await expect(page).toHaveURL(/.*login/);

    await page.screenshot({
        path: 'screenshots/navigation/NV005-Logout.png',
        fullPage: true
    });
});