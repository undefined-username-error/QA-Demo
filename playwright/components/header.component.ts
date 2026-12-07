import type { Locator, Page } from '@playwright/test';
import { testIds } from '../utils/selectors';
import { BaseComponent } from './base.component';
import { step } from '../utils/step';

const ids = testIds.header;

/** The top bar. On phones the search is inside the side menu. */
export class Header extends BaseComponent {
  readonly cartButton: Locator;
  readonly cartBadge: Locator;
  readonly wishlistButton: Locator;
  readonly wishlistBadge: Locator;
  readonly accountMenu: Locator;
  readonly accountUser: Locator;
  readonly accountRole: Locator;
  readonly adminLink: Locator;

  constructor(private readonly page: Page) {
    super(page.getByTestId(ids.bar));
    this.cartButton = this.byTestId(ids.cartButton);
    this.cartBadge = this.byTestId(ids.cartBadge).locator('.v-badge__badge');
    this.wishlistButton = this.byTestId(ids.wishlistButton);
    this.wishlistBadge = this.byTestId(ids.wishlistBadge).locator('.v-badge__badge');
    this.accountMenu = this.byTestId(ids.accountMenu);
    // The menu opens outside the header
    this.accountUser = page.getByTestId(ids.accountUser);
    this.accountRole = page.getByTestId(ids.accountRole);
    this.adminLink = page.getByTestId(ids.menuAdmin);
  }

  @step
  async search(text: string) {
    // The search field appears only on wide screens
    if (await this.byTestId(ids.menuToggle).isVisible()) {
      await this.openDrawer();
      const input = this.page.getByTestId(ids.mobileSearch).locator('input');
      await input.fill(text);
      await input.press('Enter');
    } else {
      const input = this.byTestId(ids.search).locator('input');
      await input.fill(text);
      await input.press('Enter');
    }
  }

  /** Only on phones and tablets. */
  @step
  async openDrawer() {
    await this.byTestId(ids.menuToggle).click();
    await this.page.getByTestId(ids.mobileSearch).waitFor();
  }

  @step
  async openCart() {
    await this.cartButton.click();
  }

  @step
  async openWishlist() {
    await this.wishlistButton.click();
  }

  /** The account menu has to be open. */
  @step
  async chooseMenuItem(item: 'profile' | 'wishlist' | 'orders') {
    await this.page.getByTestId(ids.menuItem(item)).click();
  }

  @step
  async openMenuItem(item: 'profile' | 'wishlist' | 'orders') {
    await this.openAccountMenu();
    await this.chooseMenuItem(item);
  }

  @step
  async openAccountMenu() {
    await this.accountMenu.click();
    await this.accountUser.waitFor();
  }

  @step
  async logout() {
    if (!(await this.accountUser.isVisible())) await this.openAccountMenu();
    await this.page.getByTestId(ids.logout).click();
  }
}
