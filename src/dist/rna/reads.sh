#!/usr/bin/env bash
set -euo pipefail
# Bulk livestock mRNA only. Run inside a new analysis directory with a matching prebuilt STAR index.
# bash reads.sh reads.tsv STAR_index genes.gtf 0 Control Heat
[[ $# == 6 && $4 =~ ^[012]$ ]] || { echo 'Expected manifest, STAR directory, GTF, strand (0/1/2), reference and comparison'; exit 1; }
manifest=$1; index=$2; gtf=$3; strand=$4; threads=${THREADS:-4}
[[ -r "$manifest" && -r "$gtf" && -r "$index/Genome" && "$threads" =~ ^[1-9][0-9]*$ ]]
for cmd in STAR samtools fastp featureCounts Rscript python3; do command -v "$cmd" >/dev/null; done
[[ "${COUNTS_ONLY:-0}" =~ ^[01]$ ]] || exit 1
mkdir work
exec > >(tee work/pipeline.log) 2>&1
STAR --version; samtools --version; featureCounts -v; fastp --version
printf 'index=%s\nannotation=%s\nstrand=%s\n' "$index" "$gtf" "$strand"
sha256sum "$manifest" "$gtf" "$index/genomeParameters.txt" >work/reference.sha256
printf 'sample\tcondition\n' >work/samples.tsv
bams=(); mode=""; fc=()
[[ $(head -1 "$manifest") == $'sample\tcondition\tread1\tread2' ]] || { echo 'Use the exact TSV header and Unix line endings'; exit 1; }
while IFS=$'\t' read -r sample group r1 r2 extra || [[ -n "$sample" ]]; do
 [[ "$sample" =~ ^[A-Za-z0-9_][A-Za-z0-9_.-]*$ && -z "$extra" && -n "$r2" && -r "$r1" && ( "$group" == "$5" || "$group" == "$6" ) ]] || { echo 'Invalid manifest line'; exit 1; }
 d=work/$sample; mkdir "$d"
 printf '%s\t%s\n' "$sample" "$group" >> work/samples.tsv
 reads=("$d/R1.fq.gz"); args=(); layout=single
 if [[ "$r2" != "." ]]; then
  [[ -r "$r2" && "$r1" != "$r2" ]]; layout=paired
  args=(-I "$r2" -O "$d/R2.fq.gz"); reads+=("$d/R2.fq.gz"); fc=(-p --countReadPairs -B -C)
 fi
 [[ -z "$mode" || "$mode" == "$layout" ]] || { echo 'Do not mix paired and single layouts'; exit 1; }
 mode=$layout
 fastp -i "$r1" -o "$d/R1.fq.gz" "${args[@]}" -w "$threads" -h "$d/qc.html" -j "$d/qc.json" </dev/null
 STAR --genomeDir "$index" --runThreadN "$threads" --readFilesCommand zcat --readFilesIn "${reads[@]}" --outFileNamePrefix "$d/" --outSAMtype BAM SortedByCoordinate </dev/null
 bam="$d/Aligned.sortedByCoord.out.bam"
 samtools quickcheck "$bam"; samtools index "$bam"; samtools flagstat "$bam" >"$d/flagstat.txt"
 bams+=("$bam")
done < <(tail -n +2 "$manifest")
featureCounts -T "$threads" -s "$strand" "${fc[@]}" -t exon -g gene_id -a "$gtf" -o work/featurecounts.tsv "${bams[@]}"
python3 - <<'PY'
import csv
with open('work/samples.tsv') as f: samples=[row['sample'] for row in csv.DictReader(f,delimiter='\t')]
with open('work/featurecounts.tsv') as f,open('work/counts.tsv','w') as out:
 rows=csv.reader((x for x in f if not x.startswith('#')),delimiter='\t')
 head=next(rows)
 if head[6:]!=['work/'+s+'/Aligned.sortedByCoord.out.bam' for s in samples]:raise ValueError('Check featureCounts sample order')
 print('gene',*samples,sep='\t',file=out)
 for r in rows: print(r[0],*r[6:],sep='\t',file=out)
PY
if [[ "${COUNTS_ONLY:-0}" == 1 ]]; then
 echo "Counts ready. Add subject or batch to work/samples.tsv before fitting."
 exit 0
fi
Rscript "$(dirname "$0")/analyze.R" work/counts.tsv work/samples.tsv "$5" "$6" work/results
