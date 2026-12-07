import { seedProducts } from '../../../data/products';
import { expect, test, asCustomer } from '../../../fixtures';
import { slowDownNavigation } from '../../../utils/helpers';

test.use(asCustomer);

test.describe('Catalog search and filters', { tag: '@regression' }, () => {
  test('finds a product by name', { tag: ['@smoke', '@critical'] }, async ({ catalogPage }) => {
    await catalogPage.goto();
    await catalogPage.header.search(seedProducts.searchable.name);

    await expect(catalogPage.names).toHaveText([seedProducts.searchable.name]);
    await expect(catalogPage.results).toContainText(`Results for "${seedProducts.searchable.name}"`);
  });

  test('shows an empty state when nothing matches', async ({ catalogPage }) => {
    await catalogPage.goto();
    await catalogPage.header.search('no such product');

    await expect(catalogPage.empty).toContainText('No products found');
  });

  test('filters by category', { tag: '@smoke' }, async ({ page, catalogPage }) => {
    await catalogPage.goto();
    await catalogPage.selectCategory('monitors');

    await expect(page).toHaveURL(/category=monitors/);
    await expect(catalogPage.names).toHaveText(['UltraView 27" 4K', 'Velocity 24" 180Hz', 'Panorama 34" Curved']);
  });

  test('filters by brand', async ({ page, catalogPage }) => {
    await catalogPage.goto();
    await catalogPage.filterByBrand('Kingbyte');

    await expect(page).toHaveURL(/brand=Kingbyte/);
    await expect(catalogPage.brands).toHaveText(['Kingbyte', 'Kingbyte']);
  });

  test('hides products that are out of stock', async ({ page, catalogPage }) => {
    await catalogPage.gotoWith({ category: 'laptops' });
    await expect(catalogPage.card(seedProducts.outOfStock.id).root).toBeVisible();
    await catalogPage.filterInStock();

    await expect(page).toHaveURL(/inStock=true/);
    await expect(catalogPage.card(seedProducts.outOfStock.id).root).toBeHidden();
  });

  test('opens a filtered view from the URL', async ({ catalogPage }) => {
    await catalogPage.gotoWith({ category: 'laptops', brand: 'Nimbus', inStock: 'true' });

    await expect(catalogPage.names).toHaveText([seedProducts.searchable.name]);
  });

  test('resets the filters', async ({ page, catalogPage }) => {
    await catalogPage.gotoWith({ category: 'monitors', brand: 'Lumex' });
    await catalogPage.resetFilters();

    await expect(page).toHaveURL('/');
  });

  test('resets the filters when the navigation is slow', async ({ page, catalogPage }) => {
    await catalogPage.gotoWith({ category: 'monitors', brand: 'Lumex' });
    // Longer than the delay before filter changes reach the URL
    await slowDownNavigation(page, 800);
    await catalogPage.resetFilters();

    await expect(page).toHaveURL('/');
    await expect(catalogPage.cards).toHaveCount(12);
  });

  for (const { option, value, compare } of [
    { option: 'Price: low to high', value: 'price-asc', compare: (a: number, b: number) => a - b },
    { option: 'Price: high to low', value: 'price-desc', compare: (a: number, b: number) => b - a },
  ]) {
    test(`sorts by ${option}`, async ({ page, catalogPage }) => {
      await catalogPage.gotoWith({ category: 'laptops' });
      await catalogPage.sortBy(option);
      await expect(page).toHaveURL(new RegExp(`sort=${value}`));

      await expect(async () => {
        const prices = await catalogPage.prices();
        expect(prices.length).toBeGreaterThan(1);
        expect(prices).toEqual([...prices].sort(compare));
      }).toPass();
    });
  }

  test('goes to the next page', async ({ page, catalogPage }) => {
    await catalogPage.gotoWith({ category: 'laptops', limit: '3' });
    await expect(catalogPage.cards).toHaveCount(3);
    await catalogPage.openPage(2);

    await expect(page).toHaveURL(/page=2/);
    await expect(catalogPage.cards).toHaveCount(2);
  });
});
