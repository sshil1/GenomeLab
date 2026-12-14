#!/usr/bin/env bash
set -euo pipefail
: "${G:?Set G to the absolute GenomeLab 1.3 folder containing dist}"
export G
test ! -d results || { echo "Use a clean copy of the scripts folder";exit 1; }
mkdir -p raw results
base=https://ftp.ncbi.nlm.nih.gov/geo/series/GSE70nnn/GSE70248
for f in suppl/GSE70248_BovMuscle{CountRaw,Sigensembl_edgeRGLM}_2.xls.gz matrix/GSE70248_series_matrix.txt.gz; do
  test -s raw/"${f##*/}" || curl -fLsS --retry 2 "$base/$f" -o raw/"${f##*/}"
done
test -s raw/microbov.rda || curl -fLsS --retry 2 https://raw.githubusercontent.com/cran/adegenet/master/data/microbov.rda -o raw/microbov.rda
sha256sum -c input.sha256
(cd "$G" && sha256sum -c "$OLDPWD/engine.sha256")
python extract.py
Rscript cattle.R
plink1.9 --file cow --make-bed --out bov
plink1.9 --bfile bov --freq --hardy --out cmp
node compare.cjs >results/check.log
grep -qx 'mismatch 0 failed 0' results/check.log
Rscript "$G/dist/rna/analyze.R" counts.tsv samples.tsv Grain Grass results/grass
Rscript "$G/dist/rna/analyze.R" counts.tsv samples.tsv Grass Grain results/reverse
Rscript direct.R
Rscript edge.R
Rscript sensitivity.R
Rscript "$G/dist/rna/analyze.R" filtered.tsv samples.tsv Grain Grass results/filtered
python summary.py >results/summary.txt
python figure.py
cat results/summary.txt
