import type { Page } from '@playwright/test';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.product;

export class ProductPage extends BasePage {
  protected readonly ready = this.byTestId(ids.name).or(this.byTestId(ids.notFound));
  readonly name = this.byTestId(ids.name);
  readonly brand = this.byTestId(ids.brand);
  // Related products have prices and stock too, so take the first ones
  readonly price = this.byTestId(testIds.productCard.price).first();
  readonly stock = this.byTestId(testIds.productCard.stock).first();
  readonly addButton = this.byTestId(ids.addToCart);
  readonly wishlistButton = this.byTestId(ids.wishlist);
  readonly notFound = this.byTestId(ids.notFound);
  readonly reviewItems = this.byTestId(ids.reviewItem);

  constructor(page: Page) {
    super(page, '/products');
  }

  @step
  async gotoProduct(id: number) {
    await this.open(`${this.path}/${id}`);
  }

  @step
  async setQuantity(quantity: number) {
    await this.fillNumber(this.input(ids.quantity), quantity);
  }

  @step
  async addToCart() {
    await this.addButton.click();
  }

  @step
  async toggleWishlist() {
    await this.wishlistButton.click();
  }

  @step
  async openReviews() {
    await this.byTestId(ids.tabReviews).click();
  }

  @step
  async writeReview(rating: number, comment: string) {
    await this.openReviews();
    await this.byTestId(ids.writeReview).click();
    await this.byTestId(ids.reviewRating)
      .getByRole('button')
      .nth(rating - 1)
      .click();
    await this.input(ids.reviewComment).fill(comment);
    await this.byTestId(ids.reviewSubmit).click();
  }
}
