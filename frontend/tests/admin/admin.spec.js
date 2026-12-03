import { test, expect } from '@playwright/test';
import { loginAsAdmin } from '../utils/login';

test('AD001 - Verify Admin Dashboard', async ({ page }) => {
    await loginAsAdmin(page);

    await expect(
        page.getByRole('img', { name: 'Cleanliness' })
    ).toBeVisible();

    await page.waitForLoadState('networkidle');

    await page.screenshot({
        path: 'screenshots/admin/AD001-Dashboard.png',
        fullPage: true
    });
});

test('AD002 - Open Department Form', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('img', { name: 'Cleanliness' }).click();

    await expect(
        page.getByRole('button', { name: 'Save Changes' })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/admin/AD002-DepartmentForm.png'
    });
});

test('AD003 - Add New Question', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('img', { name: 'Cleanliness' }).click();

    await page.getByRole('textbox', {
        name: 'Enter question text'
    }).fill('Automation Test Question');

    await page.getByRole('button', {
        name: 'Add Question'
    }).click();

    await expect(
        page.getByText('Automation Test Question')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/admin/AD003-AddQuestion.png'
    });
});

test('AD004 - Change Complaint Status', async ({ page }) => {
    await loginAsAdmin(page);

    // Open a department
    await page.getByRole('img', {
        name: 'Cleanliness'
    }).click();

    // Open first complaint
    await page.getByRole('button', {
        name: 'Manage'
    }).first().click();

    // Change complaint status
    await page.getByRole('combobox').selectOption('Closed');

    // Save the updated status
    await page.getByRole('button', {
        name: 'Save Status Update'
    }).click();

    // Verify success popup
    await expect(
        page.getByText('Complaint status updated successfully')
    ).toBeVisible();

    // Capture screenshot of success popup
    await page.screenshot({
        path: 'screenshots/admin/AD004-Status.png',
        fullPage: true
    });

    // Close popup
    await page.getByRole('button', {
        name: 'Okay'
    }).click();
});

test('AD005 - Download QR Code', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('img', {
        name: 'Emergency Department'
    }).click();

    await expect(
        page.getByRole('button', { name: 'Download QR' })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/admin/AD005-QRDownload.png',
        fullPage: true
    });

    const downloadPromise = page.waitForEvent('download');

    await page.getByRole('button', {
        name: 'Download QR'
    }).click();

    await downloadPromise;
});

test('AD006 - Create Feedback Form', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', { name: '+' }).click();

    await page.getByRole('textbox', {
        name: 'Department Name'
    }).fill('Automation Department');

    await page.getByRole('textbox', {
        name: 'Enter question text'
    }).fill('Test Question');

    await page.getByRole('button', {
        name: 'Add Question'
    }).click();

    await expect(
        page.getByRole('button', {
            name: 'Create Feedback'
        })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/admin/AD006-CreateFeedback.png'
    });
});

test('AD007 - Verify Analytics Page', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', { name: '☰' }).click();

    await page.getByRole('button', {
        name: 'Analytics'
    }).click();

    await expect(
        page.getByText('Total complaints')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/admin/AD007-Analytics.png'
    });
});

test('AD008 - Verify Theme Change', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', { name: '☰' }).click();

    await page.getByRole('button', {
        name: 'Theme Change'
    }).click();

    await expect(
        page.getByText('Soft Rose')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/admin/AD008-Theme.png'
    });
});

test('AD009 - Logout', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', { name: '☰' }).click();

    await page.getByRole('button', {
        name: 'Logout'
    }).click();

    await expect(page).toHaveURL(/.*login/);

    await page.screenshot({
        path: 'screenshots/admin/AD009-Logout.png'
    });
});