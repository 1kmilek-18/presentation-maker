import { test, expect } from '@playwright/test';

test.describe('ホーム', () => {
  test('タイトルとプロジェクト一覧が表示される', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Presentation Builder' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'プロジェクト一覧' })).toBeVisible();
    await expect(page.getByRole('button', { name: '新規作成' })).toBeVisible();
  });

  test('新規作成でプロジェクトが作成されメイン作業画面に遷移する', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '新規作成' }).click();
    await expect(page).toHaveURL(/\/project\/[a-f0-9-]+/);
    await expect(page.getByRole('button', { name: '保存' })).toBeVisible();
    await expect(page.getByText('フェーズ1: 5Wレビュー')).toBeVisible();
  });
});
