# Mortgage Calculator Pro

A comprehensive mortgage analysis tool that empowers users to visualize payment schedules, understand long-term costs, and optimize their mortgage strategy through detailed calculations and interactive charts.

**Experience Qualities**:
1. **Precise** - Accurate calculations with transparent methodology that builds user confidence
2. **Insightful** - Clear visualizations that reveal hidden patterns in mortgage costs over time
3. **Interactive** - Responsive controls that allow real-time experimentation with different scenarios

**Complexity Level**: Light Application (multiple features with basic state)
- Multiple interconnected financial calculations requiring real-time updates and data persistence for user scenarios

## Essential Features

### Mortgage Input Configuration
- **Functionality**: Input form for all mortgage parameters (loan amount, interest rate, term, property tax, insurance, start date)
- **Purpose**: Establish the foundation for all calculations and scenarios
- **Trigger**: User opens the application or clicks "New Calculation"
- **Progression**: Form display → Input validation → Real-time preview → Confirm parameters → Generate analysis
- **Success criteria**: All inputs validated, calculations update in real-time, parameters persist between sessions

### Payment Schedule Visualization
- **Functionality**: Interactive table showing monthly/bi-weekly payment breakdown with principal, interest, taxes, insurance
- **Purpose**: Provide detailed visibility into how each payment is allocated over the loan term
- **Trigger**: Mortgage parameters are configured
- **Progression**: Calculate schedule → Render table → Enable sorting/filtering → Show cumulative totals
- **Success criteria**: All payments calculated correctly, table is sortable, running balances are accurate

### Interactive Charts
- **Functionality**: Multiple chart types (balance over time, payment composition, total cost comparison)
- **Purpose**: Make complex financial data immediately understandable through visual patterns
- **Trigger**: Payment schedule is generated
- **Progression**: Process payment data → Generate chart datasets → Render interactive charts → Enable hover details
- **Success criteria**: Charts update with parameter changes, tooltips show precise values, data is visually clear

### Payment Frequency Options
- **Functionality**: Toggle between monthly and bi-weekly payment schedules with automatic recalculation
- **Purpose**: Show the significant interest savings possible with bi-weekly payments
- **Trigger**: User selects payment frequency option
- **Progression**: Change frequency → Recalculate schedule → Update all visualizations → Show savings comparison
- **Success criteria**: Accurate bi-weekly calculations, clear savings display, seamless transitions

### Extra Principal Payment Modeling
- **Functionality**: Add one-time or recurring extra principal payments at any point in the schedule
- **Purpose**: Allow users to see the impact of additional payments on loan term and total interest
- **Trigger**: User clicks "Add Extra Payment" or modifies existing extra payment
- **Progression**: Select payment type → Enter amount and timing → Recalculate affected periods → Show updated totals
- **Success criteria**: Extra payments reduce principal correctly, loan term adjusts automatically, savings are highlighted

## Edge Case Handling
- **Invalid inputs**: Real-time validation with helpful error messages and suggested corrections
- **Extreme values**: Handle very large loan amounts or unusual terms gracefully with appropriate warnings
- **Date calculations**: Properly handle leap years, month-end dates, and payment timing edge cases
- **Rounding precision**: Ensure financial calculations maintain proper decimal precision throughout
- **Memory constraints**: Optimize for long-term mortgages (30+ years) without performance degradation

## Design Direction
The design should feel sophisticated and trustworthy like premium financial software, with clean data presentation that prioritizes clarity over decoration, using subtle depth and professional typography to convey expertise and reliability.

## Color Selection
Triadic color scheme using blues, greens, and warm accent colors to convey trust, growth, and financial success.

- **Primary Color**: Deep Blue (oklch(0.45 0.15 250)) - Communicates trust, stability, and financial expertise
- **Secondary Colors**: Forest Green (oklch(0.55 0.12 145)) for positive indicators and Neutral Gray (oklch(0.75 0.02 0)) for supporting elements
- **Accent Color**: Warm Orange (oklch(0.65 0.15 55)) - Attention-grabbing highlight for important metrics and CTAs
- **Foreground/Background Pairings**: 
  - Background (White oklch(1 0 0)): Dark Gray text (oklch(0.15 0.02 0)) - Ratio 15.8:1 ✓
  - Card (Light Gray oklch(0.98 0.01 0)): Dark Gray text (oklch(0.15 0.02 0)) - Ratio 14.2:1 ✓
  - Primary (Deep Blue oklch(0.45 0.15 250)): White text (oklch(1 0 0)) - Ratio 8.9:1 ✓
  - Secondary (Forest Green oklch(0.55 0.12 145)): White text (oklch(1 0 0)) - Ratio 6.2:1 ✓
  - Accent (Warm Orange oklch(0.65 0.15 55)): White text (oklch(1 0 0)) - Ratio 4.8:1 ✓

## Font Selection
Professional, highly legible typeface that conveys precision and trustworthiness, using Inter for its excellent number rendering and clear hierarchy distinction.

- **Typographic Hierarchy**: 
  - H1 (App Title): Inter Bold/32px/tight letter spacing
  - H2 (Section Headers): Inter SemiBold/24px/normal letter spacing  
  - H3 (Chart Titles): Inter Medium/18px/normal letter spacing
  - Body (Form Labels): Inter Regular/16px/normal letter spacing
  - Data (Table Numbers): Inter Medium/14px/wide letter spacing for improved number scanning
  - Caption (Helper Text): Inter Regular/12px/normal letter spacing

## Animations
Subtle and purposeful animations that guide attention without distracting from financial analysis, emphasizing smooth data transitions and responsive feedback.

- **Purposeful Meaning**: Smooth chart transitions reinforce data relationships, form validation provides immediate feedback, and loading states maintain user confidence during calculations
- **Hierarchy of Movement**: Chart updates (primary), form feedback (secondary), hover states (tertiary), with all animations serving to clarify rather than entertain

## Component Selection
- **Components**: Card for input forms and results sections, Table for payment schedules, Tabs for different analysis views, Button variants for actions, Input with proper validation states, Select for dropdowns, Dialog for extra payment configuration
- **Customizations**: Custom chart components using recharts, specialized financial input components with currency formatting, custom table with sorting and filtering capabilities
- **States**: Buttons show loading during calculations, inputs provide real-time validation feedback, charts highlight hovered data points, table rows alternate for better scanning
- **Icon Selection**: Calculator (app icon), TrendingUp (charts), Calendar (dates), DollarSign (payments), Plus (add payments), Settings (configuration)
- **Spacing**: Consistent 4-unit spacing scale (4px, 8px, 16px, 24px, 32px) with generous padding in form sections and tight spacing in data tables
- **Mobile**: Responsive table with horizontal scrolling, collapsible input sections, simplified chart views, and touch-optimized form controls with progressive enhancement for desktop precision