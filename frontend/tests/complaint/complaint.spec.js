import { test, expect } from '@playwright/test';
import { loginAsAdmin } from '../utils/login';

// CP001
test('CP001 - Verify Complaint Management Page', async ({ page }) => {
    await loginAsAdmin(page);

    await page.locator('div')
        .filter({ hasText: /^Outpatient Department$/ })
        .click();

    await expect(
        page.getByRole('textbox', { name: 'Enter question text' })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/complaint/CP001-ComplaintPage.png',
        fullPage: true
    });
});

// CP002
test('CP002 - Verify Add Complaint Question', async ({ page }) => {
    await loginAsAdmin(page);

    await page.locator('div')
        .filter({ hasText: /^Outpatient Department$/ })
        .click();

    await page.getByRole('textbox', {
        name: 'Enter question text'
    }).fill('How was your experience?');

    await page.getByRole('button', {
        name: 'Add Question'
    }).click();

    await expect(
        page.getByText('How was your experience?')
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/complaint/CP002-AddQuestion.png',
        fullPage: true
    });
});

// CP003
test('CP003 - Verify Complaint Status Update', async ({ page }) => {
    await loginAsAdmin(page);

    await page.locator('div')
        .filter({ hasText: /^Outpatient Department$/ })
        .click();

    await page.getByRole('button')
        .filter({ hasText: /^$/ })
        .nth(5)
        .click();

    await page.getByRole('button', {
        name: 'Manage'
    }).first().click();

    await page.getByRole('combobox')
        .selectOption('Under Review');

    await page.getByRole('textbox', {
        name: 'Add remarks visible to the'
    }).fill('Complaint is under review.');

    await page.screenshot({
        path: 'screenshots/complaint/CP003-StatusUpdate.png',
        fullPage: true
    });

    await page.getByRole('button', {
        name: 'Save Status Update'
    }).click();

    await page.getByRole('button', {
        name: 'Okay'
    }).click();
});

// CP004
test('CP004 - Verify Delete Complaint Response', async ({ page }) => {
    await loginAsAdmin(page);

    await page.locator('div')
        .filter({ hasText: /^Outpatient Department$/ })
        .click();

    await page.getByRole('button')
        .filter({ hasText: /^$/ })
        .nth(5)
        .click();

    await page.getByRole('button', {
        name: 'Manage'
    }).first().click();

    await expect(
        page.getByRole('button', {
            name: 'Delete Response'
        })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/complaint/CP004-DeleteResponse.png',
        fullPage: true
    });
});

test('CP005 - Verify Save Complaint Changes', async ({ page }) => {
    await loginAsAdmin(page);

    await page.locator('div')
        .filter({ hasText: /^Outpatient Department$/ })
        .click();

    await page.getByRole('button')
        .filter({ hasText: /^$/ })
        .nth(5)
        .click();

    await page.getByRole('button', {
        name: 'Save Changes'
    }).click();

    await expect(
        page.getByRole('button', {
            name: 'Okay'
        })
    ).toBeVisible();

    await page.screenshot({
        path: 'screenshots/complaint/CP005-SaveChanges.png',
        fullPage: true
    });

    await page.getByRole('button', {
        name: 'Okay'
    }).click();
});