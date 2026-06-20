---
name: Intel Intelligence Terminal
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
  secondary: '#5e5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e1dfdf'
  on-secondary-container: '#626262'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1a1c1c'
  on-tertiary-container: '#838484'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2e2e2'
  primary-fixed-dim: '#c6c6c6'
  on-primary-fixed: '#1b1b1b'
  on-primary-fixed-variant: '#474747'
  secondary-fixed: '#e4e2e2'
  secondary-fixed-dim: '#c7c6c6'
  on-secondary-fixed: '#1b1c1c'
  on-secondary-fixed-variant: '#464747'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c6'
  on-tertiary-fixed: '#1a1c1c'
  on-tertiary-fixed-variant: '#454747'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  display-lg:
    fontFamily: Zalando Sans SemiExpanded
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Zalando Sans SemiExpanded
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Zalando Sans SemiExpanded
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: '0'
  body-lg:
    fontFamily: Zalando Sans SemiExpanded
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: '0'
  body-md:
    fontFamily: Zalando Sans SemiExpanded
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Zalando Sans SemiExpanded
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Zalando Sans SemiExpanded
    fontSize: 10px
    fontWeight: '500'
    lineHeight: 12px
    letterSpacing: 0.02em
  data-mono:
    fontFamily: Zalando Sans SemiExpanded
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: '0'
spacing:
  unit: 4px
  container-margin: 16px
  gutter: 1px
  cell-padding-x: 12px
  cell-padding-y: 8px
---

## Brand & Style

The design system is engineered for high-velocity information processing and editorial authority. It serves professional analysts and journalists who require a high-density environment where data clarity is paramount. 

The aesthetic is a hybrid of **Modern Minimalism** and **Precision Brutalism**. It utilizes a strict 1px grid-aligned border system to delineate content without the "fuzziness" of shadows. The interface is intentionally "unrefined" in its flatness, prioritizing the structural hierarchy of text over decorative flourishes. The emotional response is one of clinical efficiency, reliability, and immediate situational awareness.

## Colors

The palette is strictly monochromatic to ensure that "Intel" (data highlights or status alerts) remains the focus.

- **Primary:** True Black (#000000). Used for primary headers, borders, and high-emphasis text.
- **Secondary:** Industrial Grey (#636363). Used for meta-data, secondary labels, and supporting copy.
- **Tertiary:** Stroke Grey (#E5E5E5). Used for the 1px structural borders and dividers.
- **Neutral:** Surface White (#F8F8F8). A slightly off-white base to reduce eye strain during prolonged analysis while maintaining high contrast.

Functional colors (Success/Warning/Error) should be used sparingly as 1px accents or status pips, never as large surface fills.

## Typography

The typography in the design system is built for information density. We utilize **Zalando Sans SemiExpanded** across all roles to maintain a cohesive, utilitarian look that maximizes horizontal space without sacrificing legibility.

The scale is intentionally compact. Body text defaults to 13px/14px to allow for multi-column data layouts. All labels and data-points use tight line heights to minimize vertical drifting. Upper-case transformations are used for `label-md` to create clear visual anchors in dense news feeds.

## Layout & Spacing

The layout follows a **Fixed Modular Grid**. All containers are defined by 1px borders rather than negative space. 

- **Density:** We use a 4px baseline shift. Most elements are separated by 8px or 16px of padding, never more.
- **Grid:** On desktop, a 12-column grid is used. Columns are separated by 1px "Tertiary" borders.
- **Mobile:** Elements stack vertically with 1px borders acting as separators. Margins are reduced to 12px on mobile to preserve screen real estate for content.

## Elevation & Depth

This design system avoids shadows and blurs entirely. Depth is achieved through **Tonal Layering** and **Line Weight**:

1.  **Level 0 (Base):** Neutral (#F8F8F8) surface.
2.  **Level 1 (Panels):** Pure White (#FFFFFF) backgrounds with 1px Primary (#000000) borders.
3.  **Level 2 (Active/Hover):** Tertiary (#E5E5E5) fills.

When an element is "raised" (e.g., a modal), it is indicated by a thicker 2px black border and a high-contrast backdrop overlay (Solid Black at 20% opacity), not a shadow.

## Shapes

The design system uses a **Sharp (0px)** corner radius for all elements. This reinforces the technical, terminal-like nature of the "Intel Desk." Buttons, input fields, cards, and tags all feature 90-degree angles to maintain alignment with the 1px grid lines.

## Components

- **Buttons:** Primary buttons are Solid Black with White text. Secondary buttons are White with a 1px Black border. No rounded corners. Transitions should be instant (0ms) to feel responsive.
- **Input Fields:** 1px Black border, 8px internal padding. Labels are placed inside the top border or directly above using `label-md`.
- **Chips/Tags:** Rectangular boxes with 1px borders. Use `label-sm` for content. Status-based chips may use a background tint, but the border remains 1px solid.
- **Data Tables:** High-density rows (32px height). 1px dividers between all cells. Header row uses `label-md` with a Tertiary (#E5E5E5) background.
- **News Feed Cards:** Minimalist blocks with a 1px border. The headline uses `headline-md`. Meta-data (time/source) uses `label-sm` in Secondary Grey.
- **Scrollbars:** Custom thin (4px) rectangular bars with no track styling, appearing only on hover.