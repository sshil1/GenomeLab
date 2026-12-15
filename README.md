# GenomeLab 1.4.1 | SoftwareX submission

GenomeLab is a browser-based workbench for livestock genotype quality control, RNA-seq study design checks and reporting. This branch packages the evaluated release for peer review. It contains no changes to the analytical code.

- [Source and full installation guide](src/README.md)
- [Archived release](https://doi.org/10.5281/zenodo.25196404) and [GitHub tag](https://github.com/sshil1/GenomeLab/tree/v1.4.1)
- [Public website](https://genomelab.shilbioinformatics.in/) — documentation edition 1.4.2. Use the code below for the manuscript benchmarks.

## Run the browser application

Clone this branch and work inside `src`. References to the repository root in the original release documentation mean this directory.

```sh
git clone --single-branch --branch softwarex-submission https://github.com/sshil1/GenomeLab.git
cd GenomeLab/src
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Visit http://127.0.0.1:8080 in a modern browser. No compilation is required. Stop the local server with Ctrl+C. Analysis inputs are processed locally. The optional Linux and R workflows have [separate requirements](src/dist/rna/README.txt).

## Check the release

The Git tree under `src/` is the complete release tree `30bd1315e5ad6b46f32112e22dd956481b79e5af` from commit `7aa8cd1680db1ba314b730d4020025af9de123c6`. From the root of a clean clone, check it with `git rev-parse HEAD:src`. Run the following inside `src` on a disposable copy with Node.js 24 and Bash. Tests may rewrite evidence tables.

```sh
node test.cjs
node checks/compare.cjs checks
node checks/validation.cjs
bash -n dist/rna/reads.sh
```

Expect 32 reference comparisons with zero failures and viewer counts 87, 80 and 87. The shell check tests syntax only. The [validation record](src/dist/evidence/validation-141.txt) describes reuse of prepared inputs and archived fits. These are internal tests. They do not establish independent replication, clinical validity or experimental performance.

## Licence and support

The original code is MIT licensed. See [Licence.txt](Licence.txt). Third-party code and data retain their own terms. See [JSZip](src/dist/jszip-license.txt) and [ml-matrix](src/dist/matrix-license.txt). Report problems using [GitHub issues](https://github.com/sshil1/GenomeLab/issues) with synthetic examples. Do not post confidential data.
