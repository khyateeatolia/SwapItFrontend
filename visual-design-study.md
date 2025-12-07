# Visual Design Study: SwapIt

## Evolution to Final Design

### Overview

This document tracks the evolution of the visual design system from initial
concepts to the final specific implementation used in the SwapIt marketplace.

### Branding Evolution

- **Initial:** "CampusCloset" - Generic, functional
- **Pivot:** "thrift.edu" - Playful but informal
- **Final:** "**SwapIt**" - Action-oriented, memorable, clear value proposition

---

## 1. Card Component Design

### The "Amazon-Style" Layout

**Goal:** Maximize scanning efficiency for price-conscious students.

**Initial Design:**

- Large title first
- Image full width but variable height
- Price bottom right

**Current Implementation:**

1. **Price First:** Large, bold price ($25) immediately visible at top
2. **Visuals:** Strict 1:1 aspect ratio container for consistent grid
3. **Information:** Title truncated to 2 lines, followed by category
4. **Seller:** Discrete `@username` below divider

**Rationale:** In a marketplace, **price** is the primary decision factor.
Putting it first aligns with e-commerce best practices (like Amazon/eBay) where
users scan for deals.

**Visual Specs:**

- **Border Radius:** 4px (Clean, sharp, modern)
- **Shadow:** None default, subtle hover lift
- **Spacing:** Compact 8px padding
- **Typography:** Helvetica for neutral, professional readability

---

## 2. Typography System

### Font Selection

**Primary Family: Helvetica / Arial / sans-serif**

**Why Helvetica?**

- **Neutrality:** Like Instagram or standard e-commerce, the UI should recede to
  let product photos shine.
- **Legibility:** Proven readability at small sizes (metadata, tags).
- **Speed:** System fonts load instantly (no CLS).

### Hierarchy

1. **Price Tags:** `text-lg font-bold text-gray-900`
2. **Product Titles:** `text-sm font-medium text-gray-900`
3. **Metadata (Size/Category):** `text-xs text-gray-500`
4. **Status Badges:** Uppercase, tracking-wide, `text-xs font-bold`

---

## 3. Color Palette

### Brand Colors

| Role        | Color            | Hex       | Usage                                    |
| ----------- | ---------------- | --------- | ---------------------------------------- |
| **Primary** | **Royal Purple** | `#6B46C1` | Primary buttons, active tabs, brand logo |
| **Hover**   | **Deep Purple**  | `#553C9A` | Interaction states                       |
| **Accent**  | **Soft Lilac**   | `#E9D8FD` | Selected backgrounds, focus rings        |

### UI Colors

| Role               | Color          | Hex       | Usage                                |
| ------------------ | -------------- | --------- | ------------------------------------ |
| **Background**     | **Off-White**  | `#F9FAFB` | Page background (reduces eye strain) |
| **Surface**        | **Pure White** | `#FFFFFF` | Cards, modals, sidebars              |
| **Text Primary**   | **Near Black** | `#111827` | Headings, prices                     |
| **Text Secondary** | **Cool Gray**  | `#6B7280` | Descriptions, metadata               |

### Status Indicators

- **Active:** Green (`bg-green-100 text-green-800`) - Signal "Available"
- **Sold:** Gray (`bg-gray-100 text-gray-800`) - Signal "Inactive/Archived"
- **Withdrawn:** Yellow (`bg-yellow-100 text-yellow-800`) - Signal "Caution"

---

## 4. Component Library

### Listing Detail View

**Layout Strategy:**

- **Two-Column Grid:** Large image left (sticky), details right (scrollable)
- **Bid History Overlay:** Modal instead of new page (keeps context)
- **Price Slider:** Dual-handle range slider (better than text inputs)

**Key Interaction Patterns:**

- **Hover States:** Subtle lift on cards
- **Transitions:** Smooth fade-ins for modals
- **Feedback:** Toast notifications for success/error

### Navigation

- **Header:** Minimalist. Logo left, simplified "Buy/Sell" nav center, User
  Profile right.
- **Profile Dropdown:** Consolidates clutter (Messages, Logout, Settings).

---

## 5. Accessibility Considerations

- **Contrast:** All primary text meets WCAG AA standards (4.5:1 ratio)
- **Focus States:** Purple outline ring (`ring-2 ring-purple-500`) on all
  interactive elements
- **Semantic HTML:** Proper use of `<button>`, `<nav>`, `<h1>` tags
- **Alt Text:** Generated `alt` descriptions for AI images (e.g., "Product photo
  of vintage jacket")

---

## 6. Iconography

**Set:** Material Symbols / Lucide (via Vue components) **Style:** Outlined,
1.5px stroke width **Usage:** Minimal. Used only where text labels are
insufficient (e.g., Close 'X', Trash can, Edit pencil).

---

## Conclusion

The final design moves away from the "boxy" assignment wireframes towards a
**commercial-ready aesthetic**. It prioritizes **content density** and
**scan-ability** (Amazon style) over decorative elements, fitting the "SwapIt"
utility-first brand promise.
