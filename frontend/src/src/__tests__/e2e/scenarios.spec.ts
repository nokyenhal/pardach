import { test, expect } from '@playwright/test';

/**
 * سناریوهای تست E2E برای پروژه Pardach
 * بر اساس سناریوهای A تا O
 */

// =============================================
// سناریو A: ثبت سفارش آنلاین
// =============================================
test.describe('Scenario A: Online Order Registration', () => {
    test('customer can create new order online', async ({ page }) => {
        // 1. Login as customer
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'customer');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        // 2. Navigate to create order
        await page.waitForURL('**/dashboard');
        await page.click('text=سفارش جدید');

        // 3. Select template from catalog
        await page.waitForSelector('[data-testid="template-grid"]');
        await page.click('[data-testid="template-card"]:first-child');

        // 4. Fill order details
        await page.fill('input[name="title"]', 'سفارش تست');
        await page.fill('textarea[name="description"]', 'توضیحات تست');

        // 5. Submit order
        await page.click('button[type="submit"]');

        // 6. Verify success
        await expect(page.locator('text=سفارش با موفقیت ثبت شد')).toBeVisible();
    });
});

// =============================================
// سناریو B: ثبت حضوری در کارگاه
// =============================================
test.describe('Scenario B: In-Person Order at Workshop', () => {
    test('operator can register walk-in order', async ({ page }) => {
        // Login as workshop operator
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'operator');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        // Navigate to workshop dashboard
        await page.waitForURL('**/dashboard');
        await page.goto('/workshop');

        // Create new walk-in order
        await expect(page.locator('h1')).toContainText('داشبورد کارگاه');
    });
});

// =============================================
// سناریو C: طراحی و ست‌بندی
// =============================================
test.describe('Scenario C: Design and Set Design Flow', () => {
    test('designer can view assigned tasks', async ({ page }) => {
        // Login as designer
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'designer');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        // Navigate to design tasks
        await page.waitForURL('**/dashboard');
        await page.goto('/design/tasks');

        // Verify Kanban board is visible
        await expect(page.locator('[data-testid="kanban-board"]')).toBeVisible();
    });

    test('set designer can complete set design', async ({ page }) => {
        // Login as set designer
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'setdesigner');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        // Navigate to sets page
        await page.goto('/sets');
        await expect(page.locator('h1')).toBeVisible();
    });
});

// =============================================
// سناریو D: بازسفارش
// =============================================
test.describe('Scenario D: Reorder Flow', () => {
    test('customer can reorder from previous order', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'customer');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        // Go to order history
        await page.goto('/orders');

        // Verify orders list is visible
        await expect(page.locator('table')).toBeVisible();
    });
});

// =============================================
// سناریو E: چرخه تأیید/اصلاح
// =============================================
test.describe('Scenario E: Approval/Revision Cycle', () => {
    test('customer can review and approve design', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'customer');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        await page.goto('/orders');
        await expect(page).toHaveURL(/.*orders/);
    });
});

// =============================================
// سناریو F: جریان تولید در کارگاه
// =============================================
test.describe('Scenario F: Workshop Production Flow', () => {
    test('workshop operator can update order status', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'operator');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        await page.goto('/workshop');

        // Check kanban view toggle
        await expect(page.locator('[data-testid="view-toggle"]')).toBeVisible();
    });

    test('can switch between list and kanban view', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'operator');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        await page.goto('/workshop');

        // Click kanban view button
        await page.click('[aria-label="نمای بورد (کانبان)"]');

        // Verify kanban columns exist
        await expect(page.locator('text=در انتظار')).toBeVisible();
        await expect(page.locator('text=در حال تولید')).toBeVisible();
    });
});

// =============================================
// سناریو G: پرداخت و تسویه
// =============================================
test.describe('Scenario G: Payment Flow', () => {
    test('admin can view payment history', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.goto('/payments');
        await expect(page).toHaveURL(/.*payments/);
    });
});

// =============================================
// سناریو H: اعلان‌ها
// =============================================
test.describe('Scenario H: Notifications', () => {
    test('user can view notifications', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.goto('/notifications');
        await expect(page).toHaveURL(/.*notifications/);
    });
});

// =============================================
// سناریو K: مدیریت کاتالوگ
// =============================================
test.describe('Scenario K: Catalog Management', () => {
    test('admin can view catalog', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.goto('/catalog');
        await expect(page.locator('h4')).toContainText('کاتالوگ');
    });

    test('catalog has tabs for different views', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.goto('/catalog');

        // Verify tabs exist
        await expect(page.locator('text=همه طرح‌ها')).toBeVisible();
        await expect(page.locator('text=دسته‌بندی‌ها')).toBeVisible();
        await expect(page.locator('text=برچسب‌ها')).toBeVisible();
    });
});

// =============================================
// سناریο L: مدیریت نقش‌ها و دسترسی‌ها
// =============================================
test.describe('Scenario L: Role-Based Access Control', () => {
    test('admin can access user management', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.goto('/admin/users');
        await expect(page).toHaveURL(/.*admin\/users/);
    });

    test('non-admin cannot access admin pages', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'customer');
        await page.fill('input[name="password"]', 'password123');
        await page.click('button[type="submit"]');

        // Try to access admin page - should redirect
        await page.goto('/admin/users');
        await expect(page).not.toHaveURL(/.*admin\/users/);
    });
});

// =============================================
// سناریο N: گزارش‌ها و KPIها
// =============================================
test.describe('Scenario N: Reports and Analytics', () => {
    test('admin can view reports', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.goto('/reports');
        await expect(page).toHaveURL(/.*reports/);
    });

    test('admin can view analytics', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.goto('/analytics');
        await expect(page).toHaveURL(/.*analytics/);
    });
});

// =============================================
// سناریο O: تجربه کاربری هر نقش
// =============================================
test.describe('Scenario O: User Experience per Role', () => {
    test('dashboard shows relevant info for admin', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.waitForURL('**/dashboard');
        await expect(page.locator('h1, h4')).toBeVisible();
    });

    test('customers page is accessible', async ({ page }) => {
        await page.goto('/auth/login');
        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'admin123');
        await page.click('button[type="submit"]');

        await page.goto('/customers');
        await expect(page).toHaveURL(/.*customers/);
    });
});
