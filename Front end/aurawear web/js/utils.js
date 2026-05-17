function cpw(item) {
  return Math.round(item.price / Math.max(item.worn,1));
}