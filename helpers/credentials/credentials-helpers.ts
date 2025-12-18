export interface UserCredentials {
  wooCommerceConsumerKey: string | null;
  wooCommerceConsumerSecret: string | null;
  wooCommerceStoreUrl: string | null;
  shopifyAccessToken: string | null;
  shopifyShopDomain: string | null;
}

export const hasWooCommerceCredentials = (
  credentials: UserCredentials | null
) =>
  Boolean(
    credentials?.wooCommerceConsumerKey &&
      credentials?.wooCommerceConsumerSecret &&
      credentials?.wooCommerceStoreUrl
  );

export const hasShopifyCredentials = (credentials: UserCredentials | null) =>
  Boolean(credentials?.shopifyAccessToken && credentials?.shopifyShopDomain);
