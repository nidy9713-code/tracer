import { test, expect } from '@playwright/test';

test.describe('Habit Tracker V1 Tests', () => {

  test('Пользователь регистрируется или авторизуется и попадает на вкладку Профиль', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button:has-text("Войти")');
    await expect(page).toHaveURL(/.*profile/);
  });

  test('Пользователь добавляет запись о питании, тренировках или данных профиля, она появляется в списке', async ({ page }) => {
    await page.goto('http://localhost:3000/nutrition');
    // Mock login if necessary, otherwise assume login
    await page.fill('input[placeholder="Название продукта"]', 'Яблоко');
    await page.fill('input[placeholder="Ккал"]', '52');
    await page.click('button:has-text("Добавить")');
    await expect(page.locator('text=Яблоко')).toBeVisible();
    await expect(page.locator('text=52 ккал')).toBeVisible();
  });

  test('Пользователь не может сохранить форму с пустым обязательным полем', async ({ page }) => {
    await page.goto('http://localhost:3000/nutrition');
    await page.click('button:has-text("Добавить")');
    // Check for native validation or custom error
    const input = page.locator('input[placeholder="Название продукта"]');
    const isInvalid = await input.evaluate((el: HTMLInputElement) => el.validity.valueMissing);
    expect(isInvalid).toBeTruthy();
  });

  test('Пользователь без авторизации не может попасть в ЛК и не видит данные', async ({ page }) => {
    await page.goto('http://localhost:3000/profile');
    await expect(page).toHaveURL(/.*login/);
  });

  test('Пользователь удаляет запись, она исчезает из списка', async ({ page }) => {
    await page.goto('http://localhost:3000/nutrition');
    // Assuming entry exists
    const deleteButton = page.locator('button >> nth=0'); // First delete button
    await deleteButton.click();
    await expect(page.locator('text=Яблоко')).not.toBeVisible();
  });

});
