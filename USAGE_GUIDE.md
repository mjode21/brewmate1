# BrewMate Usage Guide

## Getting Started

### 1. First Visit
When you first open BrewMate, you'll see the authentication screen.

**Create an Account:**
1. Enter your email address
2. Enter a password (minimum 6 characters)
3. Click "Sign Up"
4. Check your email for confirmation (if email confirmation is enabled)

**Sign In:**
1. Enter your email and password
2. Click "Sign In"

### 2. Migrating Existing Data
If you were using BrewMate before with localStorage:

1. Click the 👤 profile icon in the top-right corner
2. Click "Migrate Local Data"
3. Wait for the migration to complete
4. You'll see a summary of imported data
5. The "⚠ Not synced" indicator will change to "✓ Synced"

Your old beans, recipes, sessions, and equipment are now safely stored in the cloud!

## Features

### 📦 Beans Management

**Adding a Bean:**
1. Go to the "Beans" page
2. Click "+ Add Bean"
3. Fill in details:
   - Name (required) - e.g., "Ethiopian Guji"
   - Roaster - e.g., "Local Coffee Co"
   - Roast Date - Pick from calendar
   - Origin - e.g., "Ethiopia"
   - Process - e.g., "Washed", "Natural"
   - Initial Weight - e.g., 250g
   - Notes - Tasting notes, brewing tips
4. Click "Add"

**Inventory Tracking:**
- Each bean shows current inventory in grams
- "LOW STOCK" badge appears when < 50g remaining
- Inventory automatically decreases when you log brewing sessions

**Editing a Bean:**
1. Click "Edit" on any bean card
2. Update the information
3. Click "Update"

### 📖 Recipes Management

**Creating a Recipe:**
1. Go to the "Recipes" page
2. Click "+ Add Recipe"
3. Fill in details:
   - Name - e.g., "Morning V60"
   - Brewer - Select from V60, AeroPress, Chemex, etc.
   - Type - Hot or Iced
   - Dose - Coffee amount in grams
   - Water - Water amount in grams
   - Ratio - e.g., "1:15"
4. Click "Add"

**Duplicating a Recipe:**
1. Find the recipe you want to copy
2. Click "Duplicate"
3. A copy is created with "(Copy)" added to the name
4. Edit the copy to make variations

**Editing/Deleting:**
- Click "Edit" to modify
- Click "Delete" to remove (with confirmation)

### 📊 Analytics

View your brewing insights:

**Overall Stats:**
- Total number of brewing sessions
- Average rating across all sessions
- Number of active beans

**Per-Bean Performance:**
- How many times you've brewed each bean
- Average rating for each bean
- Last brewed date
- Visual progress bars showing quality

**Recent Activity:**
- Your last 5 brewing sessions
- Session ratings and notes
- Quick overview of what you've been brewing

### 👤 Profile Menu

Click the profile icon (👤) to:
- View your email
- Check sync status
- Migrate local data (first time only)
- Sign out

## Tips & Best Practices

### Inventory Management
- Add initial weight when registering new beans
- The system tracks usage automatically
- Low stock warnings help you reorder in time
- Update weight if you top up a bean

### Recipe Organization
- Use descriptive names like "Daily V60" or "Weekend Pourover"
- Duplicate recipes to create variations
- Note grind settings in the recipe name or steps
- Tag iced vs hot recipes for easy filtering

### Session Logging
- Rate your brews consistently (0-10 scale)
- Add detailed notes about taste
- Include extraction variables (TDS, brew time)
- Reference water profiles used

### Analytics Usage
- Check bean performance before reordering
- Identify your favorite origins/processes
- Track improvement in ratings over time
- See which beans work best for you

## PWA Features

### Installing on Mobile
**iOS (iPhone/iPad):**
1. Open BrewMate in Safari
2. Tap the Share button
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add"

**Android:**
1. Open BrewMate in Chrome
2. Tap the menu (⋮)
3. Tap "Add to Home screen"
4. Tap "Add"

### Offline Usage
- Core app functionality works offline
- View your beans, recipes, and past sessions
- Changes sync when you're back online
- Service worker caches app assets

## Data Sync

### How It Works
- All changes save automatically to Supabase
- No manual sync needed
- Data persists across all your devices
- Sign in from any device to access your data

### Data Safety
- Your data is stored securely in Supabase
- Row Level Security ensures privacy
- Only you can access your data
- Regular backups recommended

## Troubleshooting

### Can't Sign In
- Check your email and password
- Ensure you confirmed your email (if required)
- Try resetting your password

### Migration Not Working
- Ensure you're signed in
- Check that old localStorage data exists
- Try refreshing the page and migrating again

### Low Stock Not Showing
- Ensure initial weight was set when adding bean
- Check that inventory events are being created
- Inventory must be < 50g for badge to appear

### Analytics Not Updating
- Ensure sessions have bean_id set
- Check that ratings are being saved
- Refresh the analytics page

## Support

For issues or questions:
1. Check the IMPLEMENTATION.md file for technical details
2. Verify environment variables are set correctly
3. Check browser console for error messages
4. Ensure Supabase connection is working

## Security

### Best Practices
- Use a strong, unique password
- Don't share your account credentials
- Sign out on shared devices
- Keep your email secure

### What's Protected
- All your data is user-scoped
- Other users cannot see your data
- Authentication required for all operations
- Database enforces Row Level Security

## What's Next

Future features to look forward to:
- Real-time collaboration
- Community recipe sharing
- Advanced brew tracking
- Photo uploads for beans
- Brew timer integration
- Export data to CSV/JSON

Enjoy tracking your coffee journey with BrewMate! ☕
