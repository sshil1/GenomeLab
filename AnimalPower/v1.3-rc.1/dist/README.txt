AnimalPower 1.3-rc.1  |  17 December 2026
Study planning, IAEC screening and statistical assurance
https://animalpower.shilbioinformatics.in

The kit contains no protocol records. For offline use extract the entire ZIP and serve it on your own machine with python -m http.server 8000 --bind 127.0.0.1 and open http://127.0.0.1:8000. For official templates choose local copies. Blank-template retrieval and linked documentation can require internet access.

Reproduce from this directory in order
python verify.py
Rscript replicate.R
node extended.cjs
Rscript extended.R

Test environment used Node 24, SciPy 1.17.0 and R 4.5.0. Output CSVs are overwritten. Results may differ slightly by platform.
The quick grid uses equal and unequal t tests, paired changes and balanced three-group ANOVA. The full grid covers eight models. For regression the input e represents twice R squared, for proportions the second rate is 0.25 + e/2, for ANOVA means are -e, 0, e at SD 1. Simulations use independent normal data. No clinical or regulatory endorsement. External review pending.
Screening is rule based. Verify every passage, allocation and denominator. Do not upload confidential documents to remote services. Files and reports on your device are unencrypted.
Citation suggestion
Shil S. AnimalPower. Version 1.3-rc.1. 2026. https://animalpower.shilbioinformatics.in
Third-party libraries retain their original licences. See bundled licence files and QR script notice.

For the cluster and linear trend comparison run
node summary.cjs
Rscript summary.R
Checks use an explicit covariance matrix for each summary and confirm the minimum integer sample size at 80% power, and power at eight units per arm.

Independent review requested before institutional use
Select independent cases prior to looking at AnimalPower results. Record design, estimand, units, alpha, sidedness, expected variability, meaningful effect and software version. Compare unrounded power and integer thresholds. Record any disagreement and the reviewer's decision. For screening, review unseen de-identified forms independently, retaining unresolved results in the denominator. Do not submit real protocols with public bug reports.


Multicentre evaluation
Give reviewer.zip only to blinded reviewers. Do not share the predictions until independent records are frozen. The separate coordinator.zip contains the validation kit and reconciliation utilities. Accept only authorised de-identified PDFs. No real data or investigator details are bundled. A coordinator can combine site exports using the Multicentre evaluation tab. Retain case IDs and use locked reference labels. Online downloads of these packs remain available from the hosted site.

The event calculator uses a Schoenfeld approximation for equal allocation. The trend planner compares fitted slopes for complete equally spaced observations with a random slope variance. Run node models.cjs followed by Rscript models.R. These scripts do not perform an external review.

Source release
AnimalPower/v1.3-rc.1 on the dedicated release branch of sshil1/GenomeLab. Package version 1.3.0-rc.1, displayed as 1.3-rc.1. See CITATION.cff. Original software MIT. PDF.js, pdf-lib and the QR library carry their own notices.
