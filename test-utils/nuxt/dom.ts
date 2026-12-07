// happy-dom has no visualViewport, which Vuetify needs to place dialogs
if (!('visualViewport' in globalThis) || !globalThis.visualViewport) {
  const viewport = Object.assign(new EventTarget(), {
    width: 1024,
    height: 768,
    scale: 1,
    offsetLeft: 0,
    offsetTop: 0,
    pageLeft: 0,
    pageTop: 0,
  });
  Object.defineProperty(globalThis, 'visualViewport', { value: viewport, configurable: true });
}
