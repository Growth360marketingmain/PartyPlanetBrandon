# Project Architecture Rules

- Product-page Halloween Add to Cart is HalloweenCartButton: native orange button, label, slime and bag in CSS/SVG, with only the pumpkin and ghosts as small transparent PNGs; it takes the full container width (max 420px, min 56px tall) and space is reserved so the decorations never get cut off.
- Woo webhooks ingest the delivered payload directly and defer variation/category reconciliation to background work, so store edits reach the storefront in well under a second.
- Desktop shop nav styling lives in GroupedShopNavBar.css as scoped tokens (.pp-shop-nav vars); keep the TSX markup class-based so restyles stay in one file.
- Locked latex-only bouquet rules support per-product fulfillment overrides; this allows assembled-bouquet exceptions without changing loose-balloon restrictions.
