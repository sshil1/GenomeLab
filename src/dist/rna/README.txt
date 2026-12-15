GenomeLab 1.4.1 | Bulk livestock RNA-seq
Dr Sharadindu Shil · CLART, WBLDCL · Exploratory research
Choose one entry point. Run commands in the extracted directory on Linux. Keep original sample sheets and file checksums. Use independent biological replicates and resolve sample swaps before analysis.

1. Raw reads
Use matching genome FASTA, GTF and STAR index from the same assembly and annotation release. Record accession, release and index options. For a mammalian genome, build an index only if needed.
mkdir STAR_index
STAR --runMode genomeGenerate --runThreadN 8 --genomeDir STAR_index --genomeFastaFiles genome.fa --sjdbGTFfile genes.gtf --sjdbOverhang 149
The example overhang assumes 150 bp reads. Set it to read length minus one. Ensure memory and scratch capacity for the chosen reference.
Create reads.tsv using reads-template.tsv. Supply one row per sample, tab separators and Unix line endings. Use . for read2 on single-end runs. Never mix layouts. File paths are relative to the current working directory or absolute. Confirm library strandedness from the protocol. Set the fourth argument to 0 for unstranded, 1 for stranded or 2 for reverse stranded.
THREADS=8 bash reads.sh reads.tsv STAR_index genes.gtf 0 Control Heat
Requires fastp, STAR, samtools, Subread featureCounts, Python 3, R and DESeq2. Uses fastp defaults, STAR coordinate sorting and exon counts by gene_id. Paired counting requires both ends mapped and excludes chimeric fragments. The raw workflow produces work/samples.tsv for two independent groups. For matched or batch-adjusted studies, prefix the reads command with COUNTS_ONLY=1 to skip the simple fit. Add subject and/or batch to work/samples.tsv. Keep the original sample and condition columns. Check the count matrix and the amended sheet in the browser before fitting. The worker and R both check rank. A full-rank design does not prove independence.
Review fastp reports, Log.final.out, flagstat, featureCounts summary, strandedness, replicate consistency and sample identity. No automatic acceptance threshold is implied. Run in a fresh directory. Existing work folders are protected.

2. Raw integer counts
Rscript analyze.R counts.tsv samples.tsv Control Heat results
Use the exact condition labels in your metadata. Columns are gene then sample IDs. Metadata starts with sample and condition. Optional subject indicates matched pairs and batch is a fixed effect. One row per gene and one row per biological sample. Do not supply normalized expression or technical replicates as independent animals. Inspect design rank, residual degrees of freedom and variance before interpreting.
Optional R installation in your own project environment
if (!requireNamespace("BiocManager", quietly=TRUE)) install.packages("BiocManager")
BiocManager::install("DESeq2")

3. Results
Inspect diagnostics.pdf, library_qc.tsv, filter.tsv, size_factors.tsv and pca.tsv. PCA uses log2(normalized counts + 1) for exploratory QC. Positive log2FoldChange means higher expression in comparison relative to reference. The Wald test uses raw counts in a negative binomial model. NA adjusted p-values are excluded from discovery totals. See methods.txt for session information. Review independent filtering, dispersion fit, outliers, covariates and confounding. Significance does not imply biological importance.
References
https://doi.org/10.1186/s13059-014-0550-8
https://doi.org/10.1093/bioinformatics/bts635
https://doi.org/10.1093/bioinformatics/btt656
https://doi.org/10.1093/bioinformatics/bty560

The subject column can encode a matched pair of distinct animals. Use the same pair ID for exactly one animal in each group. Do not enter a unique animal ID per row in that column. Inspect audit.txt for input fingerprints, replication and sparse hits. sensitivity.tsv reports nonzero library counts and BH values computed on the full set of nonmissing raw tests as a sensitivity check. The primary analysis still uses independent filtering.
