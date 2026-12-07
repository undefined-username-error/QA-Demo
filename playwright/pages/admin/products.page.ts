import type { Page } from '@playwright/test';
import type { NewProduct } from '../../api/clients/products.client';
import { DataTable, Dialog } from '../../components';
import { testIds } from '../../utils/selectors';
import { BasePage } from '../base.page';
import { step } from '../../utils/step';

const ids = testIds.admin;

export class AdminProductsPage extends BasePage {
  protected readonly ready = this.byTestId(ids.title);
  readonly title = this.byTestId(ids.title);
  readonly table: DataTable;
  readonly formDialog: Dialog;
  readonly deleteDialog: Dialog;

  constructor(page: Page) {
    super(page, '/admin');
    this.table = new DataTable(page.getByTestId(ids.table));
    this.formDialog = new Dialog(page, { root: ids.formDialog, confirm: ids.formSave, cancel: ids.formCancel });
    this.deleteDialog = new Dialog(page, {
      root: ids.deleteDialog,
      confirm: ids.deleteConfirm,
      cancel: ids.deleteCancel,
    });
  }

  @step
  async search(text: string) {
    await this.input(ids.search).fill(text);
  }

  @step
  async openCreate() {
    await this.byTestId(ids.add).click();
    await this.formDialog.root.waitFor();
  }

  @step
  async openEdit(name: string) {
    await this.table.row(name).getByTestId(ids.edit).click();
    await this.formDialog.root.waitFor();
  }

  @step
  async openDelete(name: string) {
    await this.table.row(name).getByTestId(ids.delete).click();
    await this.deleteDialog.root.waitFor();
  }

  @step
  async fillForm(
    product: Partial<Pick<NewProduct, 'name' | 'brand' | 'category' | 'price' | 'stock' | 'description'>>,
  ) {
    if (product.name !== undefined) await this.input(ids.formName).fill(product.name);
    if (product.brand !== undefined) await this.input(ids.formBrand).fill(product.brand);
    if (product.category !== undefined) await this.chooseCategory(product.category);
    if (product.price !== undefined) await this.fillNumber(this.input(ids.formPrice), product.price);
    if (product.stock !== undefined) await this.fillNumber(this.input(ids.formStock), product.stock);
    if (product.description !== undefined) await this.input(ids.formDescription).fill(product.description);
  }

  private async chooseCategory(category: string) {
    await this.byTestId(ids.formCategory).click();
    // Option names start with a capital letter
    await this.page.getByRole('option', { name: new RegExp(`^${category}$`, 'i') }).click();
  }
}
