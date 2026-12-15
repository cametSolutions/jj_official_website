const legacyThumbnails = /^\/images\/product-(or11122|or1134|or0589-23r|or69020|or7109|hf5888-03|or1829|or4590)\.jpg$/i;

export function hasListingPhoto(product) {
  return Boolean(product.image && !legacyThumbnails.test(product.image));
}

export function withCleanProductPhoto(product) {
  const legacy = product.image?.match(legacyThumbnails);
  if (!legacy) return product;
  return { ...product, image: `/images/jj-isolated/${legacy[1].toLowerCase()}.svg` };
}
