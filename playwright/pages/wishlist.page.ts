import type { Page } from '@playwright/test';
import { ProductCard } from '../components';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.wishlist;

export class WishlistPage extends BasePage {
  protected readonly ready = this.byTestId(ids.title);
  readonly title = this.byTestId(ids.title);
  readonly empty = this.byTestId(ids.empty);
  readonly count = this.byTestId(ids.count);
  readonly names = this.byTestId(ids.grid).getByTestId(testIds.productCard.name);

  constructor(page: Page) {
    super(page, '/wishlist');
  }

  card(id: number) {
    return new ProductCard(this.byTestId(testIds.productCard.byId(id)));
  }

  @step
  async browseShop() {
    await this.empty.getByRole('button', { name: 'Browse the shop' }).click();
  }
}
