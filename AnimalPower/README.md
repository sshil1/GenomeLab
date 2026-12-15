# AnimalPower

[Open the pinned research preview](https://rawcdn.githack.com/sshil1/GenomeLab/f8735eb6cc17b50465e5f244379dec60ef677085/AnimalPower/index.html) · [Official forms](https://ccsea.gov.in/Content/53_1_FORMS.aspx)

If the preview is unavailable, download **index.html** from this folder using the GitHub **Download raw file** control and open it in a current desktop browser. No build is needed. PDF.js and pdf-lib load from jsDelivr when you open the PDF workspace. The original templates are requested from CCSEA. If the server blocks cross-origin reads, download the blank PDFs using the official links and select them locally.

## Try a teaching case

1. The initial two-arm comparison uses a difference of 5, SD 5, two-sided alpha 0.05 and power 80%. It returns 17 analysable animals per arm. With a 10% loss allowance, the proposal contains 19 per arm and 38 in total.
2. In Protocol, open Animal requirements. Enter 2027=38 for a single-year example. Changing the assumptions can invalidate that allocation. Update the year entries before exporting.
3. Open CCSEA forms. Review the totals in Form B on page 3, the checklist procurement row and the proposed column of the minutes. The independent statistical annex contains the calculation. Historical rodent data, committee recommendations, sanctions, signatures and member biodata are never inferred from prospective power.
4. Review every blue label on every page. Text detection is approximate. Drag labels or use the menu and click to position missing fields. Long responses and additional fields are included in a separate appended schedule. Preserve the original declarations. Review all required attachments, decisions and signatures with your institution.
5. Save a local JSON project before leaving. Reopen blank PDFs as needed. Use fictional data for testing. Files are unencrypted. Do not commit real projects, personal data, credentials or completed forms to this public repository.

## Scope

Independent research preview. No regulator endorsement or automatic submission. Browser printing covers the data schedule. Use Generate populated PDF for the original template with overlays and the linked schedule. PDF export currently requires Helvetica-compatible Latin text. Template placement, pagination, and browser downloads need visual verification before operational use. Use an institutionally reviewed copy with locally audited dependencies before handling confidential information.

Run `node AnimalPower/test.cjs` for numerical and mapping smoke tests. This suite does not render PDFs or verify regulatory acceptance.
