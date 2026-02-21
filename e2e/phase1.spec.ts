import { test, expect } from '@playwright/test';

test.describe('フェーズ1', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '新規作成' }).click();
    await expect(page).toHaveURL(/\/project\/.+/);
  });

  test('5W入力フォームとAIレビュー実行ボタンが表示される', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'フェーズ1: 5W初期案レビュー' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'AIレビューを実行' })).toBeVisible();
    await expect(page.getByPlaceholder('例: 経営会議資料')).toBeVisible();
    await expect(page.getByPlaceholder('例: 新規事業提案')).toBeVisible();
  });

  test('AIレビュー実行でエラー時はメッセージが文字列で表示される', async ({ page }) => {
    await page.getByPlaceholder('例: 経営会議資料').fill('方針説明');
    await page.getByPlaceholder('例: 新規事業提案').fill('テスト');
    await page.getByRole('button', { name: 'AIレビューを実行' }).click();
    const errorBox = page.getByTestId('phase1-error');
    await expect(errorBox).toBeVisible({ timeout: 15000 });
    const text = await errorBox.textContent();
    expect(text?.trim()).toBeTruthy();
    expect(text).not.toContain('[object Object]');
  });
});
