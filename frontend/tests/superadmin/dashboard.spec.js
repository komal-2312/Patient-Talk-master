import { test, expect } from '@playwright/test';
import { loginAsSuperAdmin } from '../utils/login';

test('SA001 - Verify Super Admin Dashboard', async ({ page }) => {

    await loginAsSuperAdmin(page);

    await expect(page).toHaveURL(/.*dashboard/);

    await expect(
        page.getByText('SuperAdmin Dashboard')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/SA001-Dashboard.png'
    });

});

test('SA002 - Verify Hospital List', async ({ page }) => {

    await loginAsSuperAdmin(page);

    await page.getByRole('button', {
        name: 'List of Hospitals'
    }).click();

    await expect(
        page.getByPlaceholder('Search by Name or City/Location...')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/SA002-HospitalList.png'
    });

});

test('SA003 - Search Hospital', async ({ page }) => {

    await loginAsSuperAdmin(page);

    // Verify search box is visible
    const searchBox = page.getByPlaceholder('Search by Name or City/Location...');

    await expect(searchBox).toBeVisible();

    // Search for hospital
    await searchBox.fill('YCCE');

    // Verify hospital appears in search results
    await expect(
        page.getByText('YCCE Hospital')
    ).toBeVisible();

    // Capture screenshot
    await page.screenshot({
        path: 'screenshots/SA003-SearchHospital.png'
    });

});

test('SA004 - Logout', async ({ page }) => {

    await loginAsSuperAdmin(page);

    await page.getByRole('button', {
        name: 'Logout'
    }).click();

    await expect(page).toHaveURL(/.*login/);

    await page.screenshot({
        path: 'screenshots/SA004-Logout.png'
    });

});