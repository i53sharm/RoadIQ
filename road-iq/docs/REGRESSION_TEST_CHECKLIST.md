# Regression Test Checklist

## ✅ PHASE 1: Home Page & Navigation
- [ ] Home page loads at `/`
- [ ] "Enter App" button navigates to `/streetview`
- [ ] Home page has proper styling and animations

## ✅ PHASE 2: Street View Page (New Design)
- [ ] Street View page loads at `/streetview`
- [ ] Dark map theme displays correctly
- [ ] Top search bar appears and functions
- [ ] Search for location updates map position
- [ ] Clicking on map updates position
- [ ] "Open Street View" FAB appears when map is shown
- [ ] Clicking "Open Street View" opens Street View panorama
- [ ] Street View displays without black screen
- [ ] "Back to Map" FAB appears when Street View is open
- [ ] Clicking "Back to Map" returns to map view
- [ ] "Controls" panel toggle works (opens/closes side panel)
- [ ] Side panel displays when Street View is open
- [ ] Heading/Pitch/FOV controls update Street View in real-time
- [ ] "Analyze This View" button triggers analysis
- [ ] Analysis completes and navigates to `/analysis/:imageId`
- [ ] Error message displays if Street View unavailable
- [ ] "Upload" FAB navigates to `/upload`

## ✅ PHASE 3: Upload Page
- [ ] Upload page loads at `/upload`
- [ ] Drag & drop functionality works
- [ ] File selection works
- [ ] Optional fields (road name, lat/lon) work
- [ ] "Use current location" button works
- [ ] "Analyze Image" button triggers analysis
- [ ] Analysis completes and navigates to `/analysis/:imageId`
- [ ] Navigation bar shows Upload page as active

## ✅ PHASE 4: Analysis Page
- [ ] Analysis page loads at `/analysis/:imageId`
- [ ] Image displays with detections overlay
- [ ] Score card shows animated score
- [ ] Recommendations display correctly
- [ ] Impact analysis displays correctly
- [ ] "Delete Analysis" button works
- [ ] Delete navigates back to dashboard
- [ ] Navigation bar accessible

## ✅ PHASE 5: Dashboard Page
- [ ] Dashboard page loads at `/dashboard`
- [ ] All analyzed images display in table
- [ ] Score column shows values correctly
- [ ] Severity badges display correctly
- [ ] "View" links navigate to analysis pages
- [ ] "×" delete buttons work
- [ ] Delete confirmation dialog appears
- [ ] After delete, table refreshes correctly
- [ ] Navigation bar shows Dashboard as active

## ✅ PHASE 6: Navigation & Deep Links
- [ ] Direct navigation to `/upload` works
- [ ] Direct navigation to `/dashboard` works
- [ ] Direct navigation to `/streetview` works
- [ ] Direct navigation to `/analysis/:imageId` works
- [ ] Navigation bar links work from all pages
- [ ] Browser back/forward buttons work
- [ ] No page refresh required for navigation

## ✅ PHASE 7: API Functionality (Backend)
- [ ] Image upload API works
- [ ] Street View analysis API works
- [ ] Analysis results API works
- [ ] Image list API works
- [ ] Delete image API works
- [ ] All API calls maintain same contracts

## Notes
- All existing functionality must work exactly as before
- Only UI/UX has changed, not backend logic
- Street View page is now full-screen without Layout wrapper
- Other pages still use Layout wrapper with navigation
