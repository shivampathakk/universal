// export function toProduct(item) {
//   return {
//     id: String(item.id),
//     title: item.title,
//     subtitle: item.category,
//     price: Number(item.price),
//     image: item.image,
//     description: item.description,
//     raw: item,
//   };
// }




export function toProduct(item) {
  const firstImage =
    Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : '';

  return {
    id: String(item.id),
    title: item.title ?? '',
    subtitle: item.category?.name ?? '',     // category name
    price: Number(item.price ?? 0),
    image: firstImage,                       // UI card uses this
    images: item.images ?? [],               // details carousel (if used)
    description: item.description ?? '',
    raw: item,                               // keep slug, category object etc
  };
}
