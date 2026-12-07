import type { Page } from '@playwright/test';
import type { NewUser } from '../api/clients/auth.client';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.register;

export class RegisterPage extends BasePage {
  protected readonly ready = this.byTestId(ids.card);
  readonly form = this.byTestId(ids.card);
  readonly error = this.byTestId(ids.error);

  constructor(page: Page) {
    super(page, '/register');
  }

  @step
  async fillForm(user: NewUser, confirm = user.password) {
    await this.input(ids.firstName).fill(user.firstName);
    await this.input(ids.lastName).fill(user.lastName);
    await this.input(ids.email).fill(user.email);
    await this.input(ids.password).fill(user.password);
    await this.input(ids.confirm).fill(confirm);
  }

  @step
  async acceptTerms() {
    await this.input(ids.terms).check();
  }

  @step
  async submit() {
    await this.byTestId(ids.submit).click();
  }
}
