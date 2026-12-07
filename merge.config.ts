// Used by `playwright merge-reports` in CI. The jobs run in different folders (in and outside
// the Playwright container), so the merged report needs one shared test folder.
export default {
  testDir: './playwright',
}
