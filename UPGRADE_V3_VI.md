# OUTLAW GEAR V3

1. Export JSON catalog and articles in existing Admin. Keep a backup of the current repository.
2. Extract ZIP and upload its contents to the root of the existing OUTLAW repository, on the production branch. Do not create a new Netlify app.
3. Keep ADMIN_PASSWORD (8-24 ASCII characters). Wait for Published. Log in again; session lasts 60 minutes and is renewed before bulk import.
4. Verify product count, article count, movie collections, images and affiliate links. Storage remains outlaw-gear-content-v1, catalog and film-articles-v1 keys unchanged.
5. In Admin use Nhap Excel + ZIP. The template has 12 original columns plus subcategory, price, brand, featured, movie. movie is optional; existing movie is retained when blank. Use image_folder matching ZIP folder. Leave update checkbox off for new products. Start with 1 hidden product. Prices must come from a permitted source; no Amazon live price synchronization.
6. If import fails, copy endpoint and HTTP status shown by Admin. Do not refresh during import. The upload may compress images over 2 MB to fit the existing API limit.

Scope: film journal and movie filters retained; category management, advanced filters, featured products, mobile Amazon button, session and bulk import added. Comparison and favorites are not included in this release. Automated tests use mock storage; browser navigation was blocked by the execution environment; live deployment not tested.
