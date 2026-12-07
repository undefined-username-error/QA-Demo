import type { Page } from '@playwright/test';
import { DataTable } from '../components';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.profile;

export class ProfilePage extends BasePage {
  protected readonly ready = this.byTestId(ids.header);
  readonly name = this.byTestId(ids.name);
  readonly email = this.byTestId(ids.email);
  readonly orderCount = this.byTestId(ids.orderCount);
  readonly totalSpent = this.byTestId(ids.totalSpent);
  readonly firstNameField = this.byTestId(ids.firstName);
  readonly passwordError = this.byTestId(ids.passwordError);
  readonly orders: DataTable;

  constructor(page: Page) {
    super(page, '/profile');
    this.orders = new DataTable(page.getByTestId(ids.ordersTable));
  }

  @step
  async gotoTab(tab: 'orders' | 'security') {
    await this.open(`${this.path}?tab=${tab}`);
  }

  @step
  async fillName(firstName: string, lastName: string) {
    await this.input(ids.firstName).fill(firstName);
    await this.input(ids.lastName).fill(lastName);
  }

  @step
  async save() {
    await this.byTestId(ids.save).click();
  }

  @step
  async searchOrders(text: string) {
    await this.input(ids.ordersSearch).fill(text);
  }

  @step
  async changePassword(current: string, next: string, confirm = next) {
    await this.input(ids.currentPassword).fill(current);
    await this.input(ids.newPassword).fill(next);
    await this.input(ids.confirmPassword).fill(confirm);
    await this.byTestId(ids.changePassword).click();
  }
}
