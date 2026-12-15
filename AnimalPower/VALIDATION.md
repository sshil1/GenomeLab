# AnimalPower 1.0.0-rc.1 verification record

## Numerical verification

The application at revision `6a151797f0bf20ae5d692eac1dd383c39a218fe1` was evaluated against separate reference code. Each model was evaluated at ten sample sizes (8, 12, 16, 20, 25, 32, 45, 64, 80 and 100), four per-test significance levels (0.01, 0.025, 0.05 and 0.10) and five effect inputs (0.10, 0.20, 0.35, 0.50 and 0.75). The Cartesian product yielded 200 comparisons per model. The test used an absolute power tolerance of 0.00001. The SD was one for continuous outcomes. Each row in benchmark.csv reports the model, analysable units per arm, significance level, effect input, calculated power, reference power and absolute difference.

| Design | Meaning of effect input e | Maximum absolute difference |
| --- | --- | ---: |
| Two groups | Standardised mean difference | 9.518 × 10⁻⁷ |
| One sample | Standardised departure from reference | 1.08639 × 10⁻⁶ |
| Paired | Mean change divided by SD of changes | 1.08639 × 10⁻⁶ |
| Interaction | Difference of differences divided by residual SD | 5.270 × 10⁻⁸ |
| ANOVA | Three means of −e, 0 and e | 1.416 × 10⁻¹¹ |
| Regression | Two predictors and R² = e/2 | 1.3902 × 10⁻¹¹ |
| Proportions | Probabilities 0.25 and 0.25 + e/2 | 8.710 × 10⁻⁷ |
| Correlation | Population Pearson correlation | 8.413 × 10⁻⁷ |

The t and one-degree-of-freedom interaction references integrate over the square root of a chi-squared random variable. At each integration point the two normal tails are evaluated conditional on the variance estimate. Composite Simpson integration uses 800 intervals from zero to the square root of the denominator degrees of freedom plus 11. The critical value is determined by bisection under the null. For the ANOVA and regression grid, two numerator degrees of freedom permit a separate gamma-tail recurrence using the Laplace transform of the denominator. For the two normal approximations, the reference uses a polynomial normal-tail approximation and algebraically equivalent expressions for the transformed effects. All reference and application calculations used JavaScript double precision.

All 1,600 absolute differences fell below the tolerance. The maximum was 0.00000108639 in the one-sample and paired cases. These are fixed-n comparisons. Agreement tests numerical implementation under shared model assumptions. It does not evaluate empirical type I error, real-world power, all sample-size minima, or performance of normal approximations for sparse events. Reference code was written in the same development exercise. Independent external replication remains outstanding.

## Document verification

A fictional record produced 38 proposed animals, zero specimens and zero recommended animals in a deferred scenario. Six schedule types were populated in a test harness. It checked fallback labels on synthetic coordinates, presence of record values, and Office ZIP signatures. Those checks do not exercise the official PDF bytes, browser rendering, physical alignment, Office interoperability, validity of declarations or regulatory acceptance. The browser suite and visual review remain pending.
