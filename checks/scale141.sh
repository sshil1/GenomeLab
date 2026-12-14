set -eu
printf 'genes\tsamples\tms\tbytes\tpeakRSS_KiB\tnode\n'
for n in 1000 10000 100000; do for i in 1 2 3 4 5; do node checks/scale141.cjs $n;done;done
