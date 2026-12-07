import type { Page } from '@playwright/test';
import type { Credentials } from '../api/clients/auth.client';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.login;

export class LoginPage extends BasePage {
  protected readonly ready = this.byTestId(ids.card);
  readonly form = this.byTestId(ids.card);
  readonly email = this.input(ids.email);
  readonly password = this.input(ids.password);
  readonly emailField = this.byTestId(ids.email);
  readonly passwordField = this.byTestId(ids.password);
  readonly submitButton = this.byTestId(ids.submit);
  readonly error = this.byTestId(ids.error);
  readonly registerLink = this.byTestId(ids.registerLink);

  constructor(page: Page) {
    super(page, '/login');
  }

  @step
  async login({ email, password }: Credentials) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit();
  }

  @step
  async submit() {
    await this.submitButton.click();
  }

  @step
  async useDemoAccount(account: 'customer' | 'admin' | 'locked') {
    await this.byTestId(ids.demo(account)).click();
  }
}
