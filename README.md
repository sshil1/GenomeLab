# GenomeLab 1.4.2

Independently developed by Dr Sharadindu Shil. CLART is the developer’s professional affiliation. No institutional endorsement is implied.

Documentation release, 15 December 2026. [Open the site](https://genomelab-helixlab.wildboat2.chatgpt.site) · [Benchmark archive 1.4.1](https://doi.org/10.5281/zenodo.25196404). This edition adds research navigation, citations, a documentation centre and four interactive case studies. Analytical engines and the 1.4.1 Linux workflow are unchanged. Cite the exact edition and underlying tools used. No separate DOI is assigned here to 1.4.2. See dist/publication for the tables and guidance. Verify static files inside dist with sha256sum -c SHA256SUMS.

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

## 1.4.1 · Scientific Validation and Reproducibility Release

Read [the test record](dist/evidence/validation-141.txt) for the evidence and its limits. This patch preserves the earlier archived engines. The 1.4.0 archive DOI identifies that earlier version only.

- **PLINK**. Use verified diploid cattle or goat autosomes 1–29, two distinct A/C/G/T SNP alleles, positive positions and unique identifiers. Sex chromosomes, indels and missing allele labels are outside this reader's scope. Use HTTPS or localhost. Download the three SHA-256 digests in Study dashboards and supply the trusted file on subsequent runs. BED decoding uses 256-marker blocks. Hashing also reads one complete file at a time.
- **RNA-seq**. The browser checks the design matrix and residual degrees of freedom before export. R checks again and writes design_matrix.tsv. For matched or batch studies, run reads.sh with COUNTS_ONLY=1, curate work/samples.tsv and use the count entry point. The original automatic read-to-fit route assumes two independent groups.
- **Reports**. The two TSV exports separate adjusted-P calls from the additional absolute fold-change filter. The Word report includes both. Retain the full DESeq2 output, model and sample metadata.

Run from this directory with Node 24 and Bash.

    node test.cjs
    node checks/compare.cjs checks
    node checks/validation.cjs
    bash -n dist/rna/reads.sh
    bash checks/scale141.sh

### Reproducing the external-data comparisons

Work in a fresh copy on Linux. Original dependencies include R 4.5.0, DESeq2 1.46.0, edgeR 4.4.2, plink1.9 b7.7, curl, unzip and Python 3.12 with pandas, numpy, scipy, xlrd, openpyxl and matplotlib. The following procedure downloads study inputs and checks the original hashes. Review data terms before reuse. Stop on any mismatch. Use the archived engine for the historical fits, then replay the changed functions. The second genotype run writes new tables inside the working copies.

    set -eu
    root=$PWD
    mkdir replication
    unzip -q dist/evidence/reproduce.zip -d replication/engine
    unzip -q dist/evidence/livestock.zip -d replication/livestock
    cp -R checks/feeding replication/feeding
    export G=$root/replication/engine
    (cd replication/feeding && bash run.sh)
    (cd replication/livestock/scripts && bash benchmark.sh)
    export G=$root
    (cd replication/feeding && cp results/genotypes.tsv old.tsv && node compare.cjs && cmp old.tsv results/genotypes.tsv)
    (cd replication/livestock/scripts && cp results/genotypes.tsv old.tsv && node native.cjs && cmp old.tsv results/genotypes.tsv && node scan.cjs)
    node checks/validation.cjs replication/feeding/results/grass/deseq2.tsv replication/livestock/scripts/results/paired/deseq2.tsv

For a fresh patch-level model check, run the current analyze.R on those counts with the original sample sheets and contrasts in new output directories. Compare gene identities, missing patterns and all six estimates. Retain session versions and logs. See dist/rna/README.txt for command arguments. This step still needs an R-equipped environment.
