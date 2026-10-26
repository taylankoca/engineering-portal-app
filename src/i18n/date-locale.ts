let currentLocaleTag = "tr-TR";

export function setAppDateLocale(tag: string) {
  currentLocaleTag = tag || "tr-TR";
}

export function getAppDateLocale() {
  return currentLocaleTag;
}
