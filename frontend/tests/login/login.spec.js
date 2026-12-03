import { test, expect } from '@playwright/test';

// LG001 - Valid Login
test('LG001 - Valid Super Admin Login', async ({ page }) => {

    await page.goto('http://localhost:5173/');

    await page.getByRole('button', { name: 'Hospital Admin' }).click();

    await page.getByRole('textbox', { name: 'Email' }).fill('admin@gmail.com');

    await page.getByRole('textbox', { name: 'Password' }).fill('123456');

    await page.getByRole('checkbox', { name: 'Super Admin' }).check();

    await page.getByRole('button', { name: 'Login' }).click();

    // Wait until dashboard URL is loaded
    await expect(page).toHaveURL(/.*dashboard/);
    // Verify dashboard element is visible
    await expect(
        page.getByRole('button', { name: 'System Logs' })
    ).toBeVisible();

   await page.waitForLoadState('networkidle');

await page.screenshot({
    path: 'screenshots/LG001-ValidLogin.png'
});

});

// LG002 - Invalid Password
test('LG002 - Invalid Password', async ({ page }) => {
    await page.goto('http://localhost:5173/login');

    await page.getByRole('textbox', { name: 'Email' }).fill('admin@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('wrongpassword');
    await page.getByRole('checkbox', { name: 'Super Admin' }).check();
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Invalid email or password')).toBeVisible();

    await page.screenshot({
        path: 'screenshots/LG002-InvalidPassword.png',
        fullPage: true
    });
});

// LG003 - Invalid Email
test('LG003 - Invalid Email', async ({ page }) => {
    await page.goto('http://localhost:5173/login');

    await page.getByRole('textbox', { name: 'Email' }).fill('wrong@gmail.com');
    await page.getByRole('textbox', { name: 'Password' }).fill('123456');
    await page.getByRole('checkbox', { name: 'Super Admin' }).check();
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Invalid email or password')).toBeVisible();

    await page.screenshot({
        path: 'screenshots/LG003-InvalidEmail.png',
        fullPage: true
    });
});

// LG004 - Empty Email
test('LG004 - Empty Email', async ({ page }) => {
    await page.goto('http://localhost:5173/login');

    await page.getByRole('textbox', { name: 'Password' }).fill('123456');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Email and password are required')).toBeVisible();

    await page.screenshot({
        path: 'screenshots/LG004-EmptyEmail.png',
        fullPage: true
    });
});

// LG005 - Empty Password
test('LG005 - Empty Password', async ({ page }) => {
    await page.goto('http://localhost:5173/login');

    await page.getByRole('textbox', { name: 'Email' }).fill('admin@gmail.com');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Email and password are required')).toBeVisible();

    await page.screenshot({
        path: 'screenshots/LG005-EmptyPassword.png',
        fullPage: true
    });
});

// LG006 - Empty Email and Password
test('LG006 - Empty Email and Password', async ({ page }) => {
    await page.goto('http://localhost:5173/login');

    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Email and password are required')).toBeVisible();

    await page.screenshot({
        path: 'screenshots/LG006-EmptyCredentials.png',
        fullPage: true
    });
});