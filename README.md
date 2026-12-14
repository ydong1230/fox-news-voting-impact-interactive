# Fox News and Voting: An Interactive Exploration

[Open the interactive website](https://fox-news-and-the-vote-ps4.tinyknack33.chatgpt.site)

The website presents DellaVigna and Kaplan (2007) using the results of our PS3 replication. It contains a study summary, an interactive regression table and coefficient chart, a state-omission and weighting comparison, and three exam-style questions with expandable answers.

## Files

- `docs/index.html` contains the page content and questions.
- `docs/styles.css` and `docs/modern.css` control the responsive layout and visual design.
- `docs/app.js` handles model selection, table filtering, CSV downloads and robustness comparisons.
- `docs/data.js` contains the checked result data used by the page. It also works when the HTML file is opened locally.
- `docs/data/` provides downloadable JSON and original PS3 result CSVs.
- `tools/export_ps4_data.py` rebuilds the website data from the existing PS3 files in `results/c/` and `results/e/`.

These files belong in the same repository as the PS3 code. The main PS3 entry point remains `main.R`.

## Local preview

Open `docs/index.html` in a browser. No build step or JavaScript packages are needed. To serve it locally instead:

```sh
python -m http.server 8000 --directory docs
```

Open http://localhost:8000. Google Fonts supplies Bricolage Grotesque and DM Sans; system fonts are used if that request is unavailable.

## Refresh the data

After running the PS3 R analysis, run the exporter from the repository root:

```sh
python tools/export_ps4_data.py
```

It uses Python's standard library. It checks the five models, 28 state omissions and two weighting specifications before writing `docs/data.js` and the downloadable data files.

## Hosting

The link above is the published public website. The same files can also be hosted on GitHub Pages by selecting the `main` branch and `/docs` folder under Settings → Pages. This does not require a paid plan for a public repository.

## What the interactions show

Model controls select precomputed Table IV columns (1)–(5). The table filter displays either all models or just the selected model. The robustness dropdown displays one state omission or the equal-weight model, with its recalculated 95% interval and sample size. The website does not fit a new regression when a control changes.

All estimates use the documented PS3 covariance adjustment. Column (5)'s SE is 0.001499 rather than the printed 0.0014, as discussed in the replication note. Equal weighting repeats a sensitivity already discussed in Appendix III. The 28 state omissions are our additional extension. The effect of availability remains conditional on the study's identifying assumptions.

## Sources

DellaVigna, S., and E. Kaplan. 2007. “The Fox News Effect: Media Bias and Voting.” *The Quarterly Journal of Economics* 122(3), 1187–1234. [Paper](https://doi.org/10.1162/qjec.122.3.1187). [Authors' data and code](https://eml.berkeley.edu/~sdellavi/data/foxnewsdata.shtml).

Website implementation and checks used AI assistance.
