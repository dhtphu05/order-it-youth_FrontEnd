# Dệt Nắng Miền Quế

The public landing is at `/`. Previous links to `/2027` redirect to the homepage. The original 2026 site is at `/2026` and the recap is at `/showcase-2026`. Photography and results on the 2027 page are explicitly dated 2026. Publish 2027 dates, locations and results only once the organizer confirms them.

Edit the three 2027 activity chapters in `components/campaign-2027/program.ts`. The proposed timeline is in `components/campaign-2027/participation.tsx`. The chapter captions identify archive photography from 2026.

The `#khoanh-khac` gallery uses the existing A Lưới archive and its photo captions. The campaign uses anchor links for section navigation and respects reduced-motion preferences.

## Artwork

- The [official Canva design](https://canva.link/sl7oh3g1jvrnl5w) supplies the artwork. The hero uses the valley from page 7 as a full-width landscape. The supplied reference matches page 1, whose full poster supplies the social preview. Both preserve the marks from Canva's PNG export.
- The orange title lines from page 1 share an aligned transparent canvas so they can move independently. The edition label and full slogan are transparent cuts from the same poster. Exports of each organizer text line are available as `organizer-name.webp` and `university-name.webp`.
- The hero and footer follow the five-logo order on page 2. The Bách khoa Đà Nẵng and Đoàn Trường marks were cut from its full-size PNG export. The organizer section displays the IT Faculty, IT Media and campaign marks.
- The ribbon from page 10, clouds from page 11, foliage from page 8, and stone from page 9 were cut from the exported component sheets and given transparent edges.
- Web derivatives are in `public/media/campaign-2027/canva/`. Their paths are in `components/campaign-2027/content.ts`. Keep source marks and use the supplied official exports when replacing these assets.

## Donation service

The 2027 landing shows the VietQR donation section at `/#ung-ho` and the public ledger at `/#sao-ke`. The form opens when the API config returns `enabled: true`. Set `CAMPAIGN_2027_SHOW_DONATIONS=0` and rebuild to hide both sections and their navigation links.

When the API enables donations, the open letter shows a static transfer QR with no preset amount. It uses the organizer's published receiving account. Update the static PNG and the displayed recipient details together if the receiving account changes. The online volunteering disclosure uses individually issued VietQR codes for reconciliation and student credit review. The website's ledger shows confirmed receipts created through that individual QR flow.

The 2027 section uses `https://api-xtn.lcdkhoacntt-dut.page` by default. Set `NEXT_PUBLIC_CAMPAIGN_2027_API_BASE_URL` to use a different backend origin for testing. Include the public site origin `https://tinhnguyen.lcdkhoacntt-dut.page` and any preview or admin origins in use in the backend's `CORS_ORIGINS`. Keep the existing entries when updating the list.

The separate campaign module lives in the sibling `order-it-youth-api` repository. The manual reconciliation page lives at `/admin/campaigns/2027/donations` in `Order_IT_Youth_ADMIN`. It uses the existing administrator sign-in.

Back-end settings belong in the deployment environment:

- `CAMPAIGN_2027_DONATIONS_ENABLED` starts disabled. Turn it on only after the organizer verifies the recipient configuration.
- Configure `CAMPAIGN_2027_VIETQR_BANK_CODE`, `CAMPAIGN_2027_VIETQR_BANK_NAME`, `CAMPAIGN_2027_VIETQR_ACCOUNT_NO` and `CAMPAIGN_2027_VIETQR_ACCOUNT_NAME` for the approved 2027 destination.
- Set `CAMPAIGN_2027_STATUS_SECRET` to a strong backend-only secret of at least 32 bytes. Keep the same secret while issued receipt codes are in use.

New student receipts use `MSSV_Lop_HoTen_UngHoXTN2027` as the bank memo. The API normalizes the text for bank transfer and creates the QR locally. The page shows and copies the same memo. Guest receipts and receipts that were issued before this change use their stored transfer codes. Admins reconcile using the amount, bank memo and unique bank transaction reference.

A student can create multiple receipts with the same amount and memo. Each bank transaction reference can confirm one receipt. If the details match multiple pending receipts, ask the donor for their bank transfer receipt and compare the transaction and donation creation times before confirming.

The student form shows the voluntary contribution tiers. The school determines official PVCĐ credit after review.

When the campaign API config advertises `studentEmailSupported: true`, the student form requests `studentEmail` for certificate delivery after confirmation. The address is used by campaign administrators and does not appear in the public ledger or bank memo.

The public ledger at `/#sao-ke` reads `GET /api/campaigns/2027/donations/ledger` from the same campaign API. Each page shows up to 20 confirmed contributions with the bank transfer date, Vietnam-local confirmation time, amount and a donor label such as `*** An`. A missing name appears as `Ẩn danh`. To supply a missing transfer date, use the date shown on the bank statement during reconciliation. The ledger does not expose payment or receipt references.

The link in the donation section opens the ledger search at `/#tra-cuu-ung-ho`. `POST /api/campaigns/2027/donations/ledger/search` matches a complete student ID or full name exactly, ignoring case, and returns the same masked ledger fields.

## Fundraising shop

The shop is on the landing page at `/#gian-hang`, before the 2027 activities. The old `/2027/gian-hang` link redirects there. Update the products, prices and Google Forms order link in `components/campaign-2027/shop-catalog.ts`. Optimized product photos live in `public/media/campaign-2027/shop/`. For two-sided products, list the front photo first and the back photo second.

## Demo preview

Build with `CAMPAIGN_2027_DEMO=1 pnpm build` to preview sample donations and ledger entries, then serve with `pnpm start`. The demo uses local fixtures and a text-only QR. With `CAMPAIGN_2027_DEMO` unset, the visible section uses the live donation integration. The approved shop catalog and order link are the same in both builds.

## Deploy and verify

1. Apply the additive campaign-donations migration to a test database, then deploy the API and admin UI to staging.
2. Run the frontend build, lint, typecheck and Playwright suite. Use synthetic data and mocked requests for public and admin browser tests.
3. Review the frontend in Vercel Preview. Verify that preview CORS is restricted to the intended origins and that the form stays closed when the backend config is incomplete. With Web Analytics enabled in the Vercel project, verify that the root layout loads the Analytics script on the public site.
4. Check desktop and mobile navigation, 2026 certificate regression, duplicate submissions, unauthorized confirmation and the manual status transition. At the API edge, verify separate rate-limit buckets for separate clients through the trusted reverse proxy. Confirm the organizer's bank details in the admin environment before opening production donations.

### Production rollout

1. Keep production receipt creation disabled with `CAMPAIGN_2027_DONATIONS_ENABLED=false`. Apply the additive migration that stores the bank memo.
2. Deploy the compatible public and admin clients and the API. Verify on staging that the QR uses the approved recipient and memo, then confirm a test receipt from the admin page with a unique bank transaction reference.
3. Verify CORS for the production website and enable `CAMPAIGN_2027_DONATIONS_ENABLED=true` on the API. Reload campaign pages opened before the public client update before creating a new receipt.
