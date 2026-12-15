# GenomeLab 1.3 for livestock genomics
## Technical note for author review
Dr Sharadindu Shil · Centre for Laboratory Animal Research and Training (CLART), WBLDCL, West Bengal, India

### Scope
GenomeLab combines browser-based exploration of summary tables with downloadable workflows for Linux. We evaluated selected outputs using synthetic data and audited candidate oligonucleotide coordinates against versioned host transcripts. These checks address arithmetic agreement and software behaviour. They do not establish biological accuracy in a target population.

### Numerical agreement
We compared 20 scalar outputs with R and vegan (2.6-10), including selected diversity, distance and statistical summaries. For 96 simulated individuals and three biallelic markers, we compared allele frequency, observed and expected heterozygosity and exact Hardy–Weinberg probabilities with PLINK 1.9. All 32 comparisons fell within absolute tolerances of 1e−8 for R and 5.01e−5 for rounded PLINK output. The comparison table reports the individual errors. These examples do not test every estimator or input distribution.

### Transcriptomics
Two synthetic experiments used 120 single-exon genes and six libraries each. Reads were processed with fastp 0.24.0 and STAR 2.7.11b. Alignment files were checked with samtools 1.21. Subread featureCounts 2.0.8 assigned reads or paired fragments by gene. All 720 entries per layout matched the generating counts. This benchmark omits splice ambiguity, annotation errors, multimapping and realistic contamination.

In a separate eight-library demonstration, all 600 genes had at least ten counts across samples. DESeq2 1.46.0 used positive-count size factors, a condition-only design and a two-sided Wald test comparing Heat with Control. Independent filtering and Benjamini–Hochberg adjustment yielded 87 genes with adjusted p ≤ 0.05 before a descriptive fold-change cutoff. No biological finding is inferred. See methods.txt for the fitted model and software environment.

### Computational scope
On Node.js 24.24.0, the input checker processed a 100,000 by 50 synthetic matrix with exactly 98,000 retained rows and 2,450,000 counts in each column. This is a parser test. RNA alignment and statistical fitting require separate compute resources. Record peak memory, elapsed time, processor and input size for each real workload.

### Host transcript candidates
Primer3 2.6.1 produced 940 SYBR pairs and 483 hydrolysis-probe designs from 30 cattle and goat RefSeq transcripts. We verified accession sequence hashes, binding coordinates, orientation, single exact matches on the intended strand of the selected transcript and product length. Multiple designs may overlap. The sequence manifest contains the SHA-256 of each unwrapped transcript. No claims are made about genomic specificity, alternative transcripts, variants, efficiency or experimental performance.

### Before submission
Use independent biological benchmarks, evaluate sensitivity to filtering and model choice, document negative results and release a citable software snapshot. Replace simulated examples with study-specific methods, report sample selection and ethics where applicable, and verify author contributions, funding and conflicts. No public archive DOI has been assigned here.

### References
- Love MI, Huber W, Anders S. Genome Biology (2014). https://doi.org/10.1186/s13059-014-0550-8
- Dobin A et al. Bioinformatics (2013). https://doi.org/10.1093/bioinformatics/bts635
- Liao Y, Smyth GK, Shi W. Bioinformatics (2014). https://doi.org/10.1093/bioinformatics/btt656
- Untergasser A et al. Nucleic Acids Research (2012). https://pubmed.ncbi.nlm.nih.gov/22730293/
- MIQE 2.0 (2025). https://pubmed.ncbi.nlm.nih.gov/40272429/
- Chang CC et al. GigaScience (2015). https://doi.org/10.1186/s13742-015-0047-8
