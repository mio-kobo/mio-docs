/** @typedef {'legacy'|'v2.1'} MioPlaygroundVersion */

/** @param {string|undefined} docVersion @returns {MioPlaygroundVersion | undefined} */
export function playgroundVersion(docVersion) {
  if (docVersion === undefined || docVersion === 'v1.0' || docVersion === 'v2.0') return 'legacy';
  if (docVersion === 'v2.1') return 'v2.1';
}

/** @param {MioPlaygroundVersion} version */
export function playgroundAssetPath(version) {
  return version === 'v2.1' ? '/wasm/v2.1' : '/wasm';
}
