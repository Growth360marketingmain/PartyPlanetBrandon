Connect products to Facebook/Instagram Shopping

## Goal
Push the store’s products from the WooCommerce catalog to Facebook and Instagram Shopping so customers can browse and buy there.

## Important context
- There is **no Facebook or Instagram connector** in this Lovable workspace (neither App connector nor App User connector).
- The single source of truth for products is the WooCommerce backend at `backendpartyplanetbrandon.com`. The Lovable frontend already reads from it via the linked WooCommerce connector.
- The standard way to put WooCommerce products on Facebook/Instagram Shops is the official **Meta for WooCommerce** extension on the WordPress/WooCommerce backend. That plugin syncs the catalog to Meta Commerce Manager and does not require custom code in this Lovable project.
- A custom Lovable Cloud → Meta Commerce Catalog sync could be built, but it is more complex and ongoing work.

## Recommended approach: Meta for WooCommerce plugin (backend)

1. **Confirm backend access**
   - Verify you can log in as an admin to `backendpartyplanetbrandon.com/wp-admin`.

2. **Install Meta for WooCommerce**
   - In WordPress admin, go to **Plugins → Add New** and search for “Meta for WooCommerce”.
   - Install and activate it.

3. **Connect to Meta**
   - In the new plugin settings, click **Get Started** and connect a Facebook Business account.
   - Select or create a **Commerce Manager catalog** for Party Planet.
   - Choose the Facebook Page and Instagram account you want to shop-enable.

4. **Sync products**
   - Choose the product categories to sync (or sync all).
   - Map fields such as availability, condition, brand, and Google product category.
   - Sync the catalog and confirm products appear in Meta Commerce Manager.

5. **Enable checkout**
   - In Commerce Manager, choose checkout on Facebook/Instagram or direct to website, depending on eligibility.

## Alternative approach: custom Lovable Cloud sync (if plugin cannot be used)

If the backend plugin cannot be installed (e.g., managed host restrictions), build the following:

1. **New edge function: `meta-catalog-sync`**
   - Read active products from WooCommerce via the existing linked connector.
   - Transform them into Meta Commerce Catalog `Product` items.
   - Push to `https://graph.facebook.com/vXX.X/{catalog_id}/products` using a Meta access token.

2. **Secrets required**
   - `META_ACCESS_TOKEN` with `catalog_management` and `business_management` scopes.
   - `META_CATALOG_ID` for the target catalog.

3. **Scheduler or webhook trigger**
   - Add a cron or run-on-demand endpoint to keep the catalog current when WooCommerce products change.

4. **Frontend badges**
   - Add an Instagram/Facebook Shopping link in the footer or product pages to direct traffic to the shops.

## Recommendation
Proceed with the **Meta for WooCommerce plugin** on the backend first. It is the native, lowest-maintenance path, it is approved by Meta, and it keeps the WooCommerce catalog as the single source of truth.

If backend access is not available, switch to the custom Lovable Cloud sync approach and build the `meta-catalog-sync` edge function.
