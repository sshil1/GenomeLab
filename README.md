# GenomeLab

GenomeLab is a browser-based livestock genomics workbench with downloadable Linux analysis scripts. Run from the repository root with Python 3.

    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8080 in a modern browser. The HTTP server supplies static files. Uploaded study files are processed locally. External reference links leave the app. See dist/rna/README.txt for R and command-line dependencies.

## Validation

    node test.cjs
    node checks/scale.cjs

Use Node 24. The archived engine for the external cattle benchmarks is dist/evidence/reproduce.zip. Verify its SHA-256 before reuse.

    35821d05b9010971f778fdd134d8a7485323c5ae7d429ce721ab4ab9ec3eacef

The benchmark scripts test specific numerical properties. Computational candidates in the curated livestock transcript panel lack experimental validation. Results require domain review before publication. No clinical use is intended.

## Rights

Original software is distributed under the MIT licence in LICENSE. JSZip and ml-matrix retain their own notices in dist/jszip-license.txt and dist/matrix-license.txt. External records, scientific datasets and software dependencies remain subject to their respective terms. No institutional trademarks or endorsement rights are granted. The public source edition omits the hosted edition's logos and hosting configuration.

## Version 1.4

The QC dashboard scans diploid autosomal SNP-major PLINK trios in background blocks. The RNA-seq workflow adds audit and sensitivity tables. Use the 1.3 archive for historical benchmarks. The 1.4 check uses the current checkout with scan.cjs after the original benchmark runs. Extract dist/evidence/livestock.zip and follow BENCHMARK.md. Associated data sources include synbreedData cattle and NCBI GEO GSE344020. The paired contrast is observational. Data from either study must be cited independently of this software.
