GenomeLab 1.3 numerical and integration fixtures
Run from the root of the extracted reproduction archive on Linux.
node checks/compare.cjs checks
node checks/scale.cjs

To regenerate the comparison data in a new directory
mkdir regenerated
(cd regenerated && Rscript ../checks/compare.R && python3 ../checks/make.py && plink --file test --make-bed --out cohort && plink --bfile cohort --freq --hardy --out qc)
node checks/compare.cjs regenerated

To test the synthetic read fixtures in fresh folders with dependencies in dist/rna/README.txt
for layout in rtest pair; do
  mkdir "$layout" || exit 1
  (cd "$layout" && python3 ../checks/"$layout".py && mkdir index && STAR --runMode genomeGenerate --genomeDir index --genomeFastaFiles ref.fa --genomeSAindexNbases 7 --runThreadN 2 && THREADS=2 bash ../dist/rna/reads.sh reads.tsv index a.gtf 0 Control Heat) || exit 1
done
python3 checks/audit.py rtest pair
To additionally audit the panel, append a third directory containing the exact versioned RefSeq FASTA records in *.fa files. Accession.version must be the first token of each header.
