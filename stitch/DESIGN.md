---
name: Intel Desk Editorial
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#4c4546'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f1f1f1'
  outline: '#7e7576'
  outline-variant: '#cfc4c5'
  surface-tint: '#5e5e5e'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1b1b1b'
  on-primary-container: '#848484'
  inverse-primary: '#c6c6c6'
  secondary: '#5f5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e4e2e1'
  on-secondary-container: '#656464'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1b1c1c'
  on-tertiary-container: '#848484'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2e2e2'
  primary-fixed-dim: '#c6c6c6'
  on-primary-fixed: '#1b1b1b'
  on-primary-fixed-variant: '#474747'
  secondary-fixed: '#e4e2e1'
  secondary-fixed-dim: '#c8c6c6'
  on-secondary-fixed: '#1b1c1c'
  on-secondary-fixed-variant: '#474747'
  tertiary-fixed: '#e3e2e2'
  tertiary-fixed-dim: '#c7c6c6'
  on-tertiary-fixed: '#1b1c1c'
  on-tertiary-fixed-variant: '#464747'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  display:
    fontFamily: Source Serif 4
    fontSize: 64px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Source Serif 4
    fontSize: 40px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-lg-mobile:
    fontFamily: Source Serif 4
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Source Serif 4
    fontSize: 28px
    fontWeight: '600'
    lineHeight: '1.3'
  headline-sm:
    fontFamily: Source Serif 4
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Source Serif 4
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Source Serif 4
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-lg:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
spacing:
  unit: 4px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
  max-width: 1200px
---

## Brand & Style
This design system embodies the "Minimalist Editorial" movement, prioritizing clarity, authority, and the legacy of traditional print journalism. The brand personality is scholarly and intellectual, designed for readers who value depth over distraction. It evokes an emotional response of trust and precision, moving away from decorative elements to focus entirely on information density and typographic excellence. 

The aesthetic is characterized by high-contrast monochromatic layouts, rigorous grid alignment, and a total absence of artificial depth. It is a digital translation of a prestige broadsheet, optimized for the high-speed consumption of technical news and hardware analysis.

## Colors
The palette is strictly functional, utilizing a high-contrast monochromatic scale to ensure maximum legibility. 

- **Primary:** Pure Black (#000000) for headlines, primary actions, and structural borders.
- **Secondary:** Charcoal (#333333) for body text and secondary headings.
- **Tertiary:** Slate Grey (#767676) for metadata, captions, and deactivated states.
- **Neutral:** A range of whites and subtle greys (#F9F9F9) for backgrounds and surface differentiation.

Color is never used for decoration. It is reserved exclusively for providing visual hierarchy and indicating interactive states in a way that respects the traditional news aesthetic.

## Typography
Typography is the primary vehicle for the design system's identity. We utilize **Source Serif 4** for both headlines and body copy to achieve a traditional, authoritative literary feel. The scale follows a classic editorial ratio, emphasizing vertical rhythm and optimal line lengths (60-75 characters) for deep reading.

**Public Sans** is used sparingly as a utilitarian counterpoint for labels, categories, and UI controls. This sans-serif provides a functional clarity to the "All Intel," "AI," and "Hardware" category markers, ensuring they remain distinct from the narrative content. All labels should utilize uppercase styling with slight letter-spacing to mimic institutional metadata.

## Layout & Spacing
The design system employs a **Fixed Grid** layout for desktop, centered within the viewport to create a focused, column-based reading experience. 

- **Desktop:** A 12-column grid with 24px gutters. Content is often restricted to the central 8 columns to mimic the narrow columns of a newspaper, enhancing readability.
- **Mobile:** A 4-column fluid grid with 16px margins.
- **Rhythm:** Spacing follows a 4px baseline grid. Headlines are separated from body text by fixed increments (16px or 24px), creating a predictable and "sturdy" vertical flow.

Layout transitions are handled by snapping content to the nearest grid line, avoiding fluid scaling in favor of intentional, stepped breakpoints.

## Elevation & Depth
In keeping with the minimalist and traditional news aesthetic, the design system rejects all use of shadows or blurs. Depth is conveyed exclusively through **Tonal Layers** and **Low-Contrast Outlines**.

1. **Rule Lines:** Thin hairline borders (1px) in #E0E0E0 or #000000 are used to separate sections, articles, and navigation elements.
2. **Surface Stacking:** Different background tones (White vs. Light Grey) define the hierarchy between the main content well and the utility sidebars.
3. **Contrast:** Interaction is signaled by color inversion (black background with white text) rather than physical lifting or shadows.

## Shapes
The shape language of the design system is **Sharp (0)**. Every UI element—including buttons, input fields, and images—features 90-degree corners. This evokes the precision of a printing press and the structured nature of architectural blueprints, reinforcing the serious and authoritative brand persona.

## Components
Consistent component styling is essential for maintaining the traditional news feel:

- **Buttons:** Primary buttons are solid black rectangles with white Public Sans text. Secondary buttons are outlined (1px black) with black text. There is no rounding.
- **Chips (Categories):** Categories like "Nepal Tech" or "Smartphones" appear as small, all-caps labels in Public Sans, boxed in a thin 1px border.
- **Lists:** News lists are separated by thin horizontal rules. Each item follows a strict hierarchy: Label (Category) > Headline > Byline > Excerpt.
- **Input Fields:** Bottom-border only or full-boxed 1px borders with sharp corners. The focus state is indicated by a thicker 2px bottom border.
- **Cards:** Cards do not use shadows. They are defined by their internal padding and a single rule line at the bottom or a subtle background fill (#F9F9F9).
- **Dividers:** Traditional editorial dividers (hairline rules) are used extensively to organize the page without adding visual bulk.