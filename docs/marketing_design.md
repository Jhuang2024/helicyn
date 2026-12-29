# Public marketing design

The home and public pilot pages are a plain-language introduction to Helicyn. The authenticated workspace and its original technical design remain separate. The public pages direct prospective customers to a demo or pilot, investors to the founding team, and deeper technical visitors to the login gate.

## Design rationale

- [Nielsen Norman Group: Homepage design](https://www.nngroup.com/articles/homepage-design-principles/): identify the company and its purpose, prioritize high-value next steps, and use scannable language. The hero states the audience, benefit, and product; the page then explains problem, solution, process, pilot, and product status.
- [Stanford Web Credibility Guidelines](https://credibility.stanford.edu/guidelines/index.html): make contact easy, be accurate, and show credible evidence. Explicitly distinguish the simulation-backed prototype, pilot recruitment, and future production validation. No fabricated clients, metrics, testimonials, or published savings.
- [Carbon color guidance](https://www.carbondesignsystem.com/building-blocks/foundations/color/overview) and [Atlassian color foundations](https://atlassian.design/foundations/color/): organize information with subtle neutral layers, use one prominent action color, and support dark and light themes.
- [WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): normal text pairs should meet 4.5:1. The new public palette uses the following solid-color pairs (contrast computed from WCAG relative luminance):
  - Dark text #f2f8f6 on #08151b: 17.23:1
  - Dark muted text #adc4c5 on #10242c: 8.76:1
  - Dark action text #08241e on mint #75e4bd: 10.60:1
  - Light text #10262b on #f5f8f6: 14.72:1
  - Light muted text #3e5b5b on #e8f0ed: 6.35:1
  - Light action text #ffffff on teal #006b58: 6.47:1
- Existing photographs, shared site motion, command palette, theme switching, authenticated technical content, and control-plane functionality are retained. New visual effects respect reduced motion. A native disclosure FAQ remains keyboard operable.

The palette is scoped to homepage and public pilot content plus their shared header/footer; the existing authenticated workspace retains its original tokens. Hero photography is illustrative, not a claim that Helicyn operates the depicted facilities.
