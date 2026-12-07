import { testIds } from '../utils/selectors';
import { BaseComponent } from './base.component';
import { step } from '../utils/step';

const ids = testIds.productCard;

export class ProductCard extends BaseComponent {
  readonly name = this.byTestId(ids.name);
  readonly brand = this.byTestId(ids.brand);
  readonly price = this.byTestId(ids.price);
  readonly stock = this.byTestId(ids.stock);
  readonly wishlistButton = this.byTestId(ids.wishlist);
  readonly addButton = this.byTestId(ids.addToCart);

  @step
  async addToCart() {
    await this.addButton.click();
  }

  /** Clicks the place of the button like a user would. A disabled button cannot be clicked directly. */
  @step
  async clickDisabledButton() {
    await this.addButton.scrollIntoViewIfNeeded();
    const box = await this.addButton.boundingBox();
    if (!box) throw new Error('The button is not visible');
    await this.root.page().mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }

  @step
  async toggleWishlist() {
    await this.wishlistButton.click();
  }

  @step
  async open() {
    await this.name.click();
  }
}
