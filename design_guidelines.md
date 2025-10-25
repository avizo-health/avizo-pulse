# Health Monitoring Application - Glassmorphic Design Guidelines

## Design Approach

**Selected Approach**: Glassmorphism with Medical Interface Design Principles

Drawing inspiration from modern health apps like Apple Health, Headspace, and Calm, combined with glassmorphic design trends. This creates a clean, trustworthy medical interface with contemporary visual appeal through glass-effect cards and gradient treatments.

**Core Principles**:
- Layered transparency creating depth and hierarchy
- Soft, blurred backgrounds for comfortable viewing
- Minimal but purposeful data presentation
- Trust-building through clean, professional aesthetics

---

## Typography System

**Primary Font**: Inter (Google Fonts)
**Secondary Font**: Plus Jakarta Sans (Google Fonts)

**Hierarchy**:
- **Hero Headlines**: Plus Jakarta Sans, 48px (3rem), 600 weight, -0.02em letter-spacing
- **Section Headers**: Plus Jakarta Sans, 32px (2rem), 600 weight
- **Card Titles**: Inter, 20px (1.25rem), 600 weight
- **Body Text**: Inter, 16px (1rem), 400 weight, 1.6 line-height
- **Metrics/Data**: Plus Jakarta Sans, 28px (1.75rem), 700 weight (for health stats)
- **Labels**: Inter, 14px (0.875rem), 500 weight, uppercase, 0.05em letter-spacing
- **Small Text**: Inter, 12px (0.75rem), 400 weight

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 3, 4, 6, 8, 12, 16
- Micro spacing (3, 4): Internal card padding, icon gaps
- Component spacing (6, 8): Between related elements
- Section spacing (12, 16): Between major components

**Grid Structure**:
- Container: max-w-7xl with px-4 md:px-6 lg:px-8
- Dashboard grid: 12-column responsive (grid-cols-12)
- Card layouts: 1-2-3 column progression (mobile-tablet-desktop)

---

## Component Library

### Navigation
**Top Navigation Bar**:
- Full-width glass effect header with backdrop-blur
- Logo left, navigation center, user profile right
- Height: h-16 (64px)
- Icons from Material Icons with 24px size
- Sticky positioned (sticky top-0)

### Glass-Effect Cards
**Primary Health Cards**:
- Backdrop blur with semi-transparent background
- Rounded corners: rounded-2xl (16px)
- Padding: p-6 on mobile, p-8 on desktop
- Subtle border (1px) with low-opacity treatment
- Shadow: Custom layered shadow for depth

**Stat Cards** (for vital signs):
- Compact size: p-4
- Icon top-left (Material Icons, 32px)
- Large metric number (28px)
- Label beneath (12px)
- Grid layout: 2 columns mobile, 4 columns desktop

### Dashboard Components

**Hero Section** (Landing/Overview):
- Height: 60vh minimum
- Gradient background overlay
- Large hero image: Medical professional using tablet or abstract health visualization
- Glass-morphic content card overlaid (max-w-2xl)
- Primary CTA with blurred background treatment
- Health summary metrics in glass cards below hero

**Metrics Dashboard**:
- 4-column grid for vital signs (Heart Rate, Blood Pressure, Temperature, SpO2)
- Each metric in individual glass card
- Icon + Value + Trend indicator
- Spacing: gap-4 md:gap-6

**Charts Section**:
- Large glass cards containing data visualizations
- 2-column layout on desktop, stacked on mobile
- Chart labels using secondary font
- Padding: p-6 md:p-8

### Forms & Inputs
**Input Fields**:
- Glass-effect input boxes with backdrop blur
- Height: h-12 (48px)
- Rounded: rounded-xl
- Padding: px-4
- Focus state: Enhanced border glow
- Labels: 14px, 500 weight, mb-2

**Buttons**:
- Primary: Solid with backdrop blur when over images
- Height: h-12 for standard, h-14 for hero CTAs
- Rounded: rounded-xl
- Padding: px-8
- Font: 16px, 600 weight

### Data Visualization
**Health Timeline**:
- Vertical timeline with glass-effect nodes
- Each entry in glass card
- Date stamps with 14px text
- Icons marking event types (24px Material Icons)

**Progress Rings/Charts**:
- Circular progress indicators for goals
- 120px diameter for primary metrics
- 80px for secondary metrics
- Percentage in center (24px)

### Modals & Overlays
**Modal Windows**:
- Centered glass-effect container (max-w-2xl)
- Dark backdrop with backdrop-blur
- Rounded: rounded-3xl
- Padding: p-8 md:p-12

---

## Animations

**Minimal, purposeful animations**:
- Card hover: Subtle scale (1.02) and enhanced blur
- Page transitions: 200ms fade
- Data updates: Gentle number count-up
- Loading states: Soft pulse on glass cards

---

## Images

### Hero Section
**Primary Hero Image**:
- Description: Modern medical professional reviewing health data on tablet in bright, clean clinical environment. Soft focus, professional but approachable. Natural lighting with subtle gradient overlay.
- Placement: Full-width background in hero section (60vh height)
- Treatment: Gradient overlay (top to bottom) for text readability
- CTA buttons over image: Blurred background treatment

### Dashboard Accent Images
**Health Visualization Graphics**:
- Description: Abstract geometric representations of heartbeat, DNA strands, or wellness icons. Clean, minimal, icon-style illustrations.
- Placement: Within glass cards as decorative elements (64px-96px size)
- Treatment: Semi-transparent, complementing glass aesthetic

### Profile/Avatar Images
- Description: User profile photos, medical professional headshots
- Placement: Top navigation, patient cards
- Size: 40px (navigation), 64px (profile cards)
- Treatment: Circular with subtle border

---

## Page Structure

**Main Dashboard Layout**:
1. **Sticky Glass Navigation** (h-16)
2. **Hero Overview** (60vh with image background)
3. **Quick Stats Grid** (4 glass cards, h-32 each)
4. **Charts Section** (2-column, glass cards with p-8)
5. **Recent Activity Timeline** (glass cards in vertical layout)
6. **Footer** (Glass-effect, contact info, links)

**Responsive Breakpoints**:
- Mobile: Single column, stacked cards
- Tablet (md): 2-column grids
- Desktop (lg): Full 4-column layouts, sidebar navigation option

---

## Accessibility

- Material Icons with aria-labels for all icon-only buttons
- Focus indicators: 2px outline with offset
- Sufficient contrast for text over glass effects
- Keyboard navigation for all interactive elements
- Touch targets minimum 44px for mobile