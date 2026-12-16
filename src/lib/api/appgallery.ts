export type AppGalleryPreview = {
  app_id: string;
  name: string;
  icon_url: string;
  store_url: string;
};

export function isAppGalleryLink(query: string): boolean {
  try {
    const url = new URL(query.includes("://") ? query : `https://${query}`);
    return ["appgallery.huawei.com", "appgallery.huawei.ru", "appgallery.cloud.huawei.com"].includes(url.hostname);
  } catch {
    return false;
  }
}
