import { expect } from '@playwright/test';

export async function loginAsSuperAdmin(page) {

    await page.goto('http://localhost:5173/');

    await page.getByRole('button', { name: 'Hospital Admin' }).click();

    await page.getByRole('textbox', { name: 'Email' }).fill('admin@gmail.com');

    await page.getByRole('textbox', { name: 'Password' }).fill('123456');

    await page.getByRole('checkbox', { name: 'Super Admin' }).check();

    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/.*dashboard/);

    await page.waitForLoadState('networkidle');
}

export async function loginAsAdmin(page) {

    await page.goto('http://localhost:5173/');

    await page.getByRole('button', { name: 'Hospital Admin' }).click();

    await page.getByRole('textbox', { name: 'Email' }).fill('komal@mail.com');

    await page.getByRole('textbox', { name: 'Password' }).fill('komal123');

    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/.*dashboard/);

    await page.waitForLoadState('networkidle');
}
