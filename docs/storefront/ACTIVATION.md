# Payment activation checklist

**Blocked.** This repository contains no live switch. The optional offline simulator is single-operator and disposable. The private Sandbox service uses workstation role links and a local test ledger. Neither is suitable for deployment. Keep evidence, credentials, private locations, buyer details, prices under negotiation and operational logs outside the public repository.

## Owner and regulatory approval

- [ ] Complete the [commercial launch review](../phase6/LAUNCH.md). Record registration, tax and insurance decisions and effective written authority for each species, product, waterbody, destination and activity. Resolve live transport, processing, bait and attractant rules separately. A pending petition grants no permission.
- [ ] Verify food safety, facilities, labels, handling, temperatures, tested product claims, packaging, weights and traceability. Review bycatch and conservation controls. Use only authorized and documented harvest.
- [ ] Approve actual pricing, minimums, units, taxes, delivery fees and area, lead times, substitution rules, quote expiry, refunds, buyer terms, privacy and contact procedures. No automatic repeat fulfillment. Require explicit stock and owner approval for each occurrence.
- [ ] Confirm [Square eligibility and fees](SQUARE.md), seller verification, settlement arrangements, ACH support and offline tender policy. No enrollment, upgrades, billing or purchases without separate owner approval.
- [ ] Confirm [hosting terms and cutover](HOSTING.md). Keep the informational fallback free of all purchasing paths.

## Private implementation and verification

- [ ] Build a separately reviewed service with authenticated buyer and owner roles, account isolation, rate limits, least privilege, encrypted storage, restricted backups, retention rules and audit history. Use a secret manager. Never accept raw payment credentials. Redact logs and notifications.
- [ ] Default every SKU and destination to denied. Enforce permissions, expiry, units, quantity, stock, approved wholesale terms, taxes and final amounts on the server. Reject stale prices, duplicate operations, unavailable harvest and expired holds. Revoke abandoned links and drafts before releasing stock.
- [ ] Privately link harvest lot → species verification and authorization → receiving weight → processing batch and yield → packaged SKU → buyer order → handoff. Record custody, storage checks, spoilage and corrections. Test forward and reverse recalls. Do not expose locations.
- [ ] Reconcile receipts minus sales, shrinkage and holds against physical counts and per-location Square stock. Resolve differences before sale. Do not deduct a sale twice. Quarantine returns, including refunded perishables, until reviewed.
- [ ] Complete Sandbox and private staging tests for hosted checkout, invoice lifecycle, pending and failed ACH, authorized manual receipts, status reconciliation, webhook signing and replay, refunds, disputes, cancellation, simultaneous buyers, outages, accessibility and recovery. Document unsupported tests and obtain separate sign-off.
- [ ] Reconcile provider payments, refunds, fees, transfers and bank receipts daily. Train the owner to suspend new checkout immediately while preserving support for existing obligations. Verify rollback and recovery. Obtain explicit final owner approval before any live transaction.
