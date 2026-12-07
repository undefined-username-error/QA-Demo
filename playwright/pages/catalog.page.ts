import type { Page } from '@playwright/test';
import { ProductCard } from '../components';
import { parsePrice } from '../utils/helpers';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.catalog;

export class CatalogPage extends BasePage {
  protected readonly ready = this.byTestId(ids.grid).or(this.byTestId(ids.empty));
  readonly hero = this.byTestId(ids.hero);
  readonly grid = this.byTestId(ids.grid);
  readonly results = this.byTestId(ids.results);
  readonly empty = this.byTestId(ids.empty);
  readonly error = this.byTestId(ids.error);
  readonly skeletons = this.byTestId(ids.skeleton);
  readonly categories = this.byTestId(ids.categories);
  readonly pagination = this.byTestId(ids.pagination);
  readonly cards = this.grid.getByTestId(testIds.productCard.card);
  readonly names = this.grid.getByTestId(testIds.productCard.name);
  readonly brands = this.grid.getByTestId(testIds.productCard.brand);

  constructor(page: Page) {
    super(page, '/');
  }

  /** Opens the catalog with filters in the URL, for example { category: 'audio' }. */
  @step
  async gotoWith(query: Record<string, string>) {
    await this.open(`/?${new URLSearchParams(query)}`);
  }

  /** Opens a catalog address without waiting for the products. */
  @step
  async visitWithoutWaiting(path: string) {
    await this.page.goto(path);
  }

  @step
  async retry() {
    await this.byTestId(ids.retry).click();
  }

  card(id: number) {
    return new ProductCard(this.byTestId(testIds.productCard.byId(id)));
  }

  @step
  async selectCategory(id: string) {
    await this.byTestId(ids.category(id)).click();
  }

  @step
  async filterByBrand(brand: string) {
    await this.showFilters();
    await this.input(ids.filterBrand(brand)).check();
  }

  @step
  async filterInStock() {
    await this.showFilters();
    await this.input(ids.filterInStock).check();
  }

  @step
  async resetFilters() {
    await this.showFilters();
    await this.byTestId(ids.filtersReset).click();
  }

  @step
  async sortBy(option: string) {
    await this.byTestId(ids.sort).click();
    await this.page.getByRole('option', { name: option }).click();
  }

  @step
  async openPage(number: number) {
    await this.pagination.getByRole('button', { name: `Go to page ${number}` }).click();
  }

  /** Displayed prices, after discounts. */
  async prices() {
    const texts = await this.grid.getByTestId(testIds.productCard.price).allInnerTexts();
    return texts.map(parsePrice);
  }

  /** Phones hide the filters behind a button. */
  async showFilters() {
    if (await this.byTestId(ids.filters).isVisible()) return;
    await this.byTestId(ids.filtersToggle).click();
  }
}
