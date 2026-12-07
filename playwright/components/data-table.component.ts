import { BaseComponent } from './base.component';

/** A Vuetify v-data-table. Phones show each row as a card, but the markup is still a table row. */
export class DataTable extends BaseComponent {
  readonly rows = this.root.locator('tbody tr');

  row(text: string) {
    return this.rows.filter({ hasText: text });
  }
}
