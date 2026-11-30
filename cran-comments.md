## Resubmission

This is a resubmission. In this version I have:

- Removed non-ASCII characters (U+2212 minus sign, em dashes, arrows, degree
  sign) from the Rd files, which caused the LaTeX error when building the PDF
  manual on r-devel-linux-x86_64-debian-gcc and r-devel-windows-x86_64.

## R CMD check results

0 errors | 0 warnings | 1 note

### Breaking changes: 
- Now all function are `snake_case` named

### Adding new functions:
- `pulse_grid`
- `gauge_chart`
- `bullet_chart`
- `beeswarm_plot`
- `dumbbell_chart`
- `waterfall_chart`
- `liquid_chart`
