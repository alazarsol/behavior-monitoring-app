# Behavior Monitoring App

A simple web-based chore management and reward system for families. Parents can create and assign chores, while kids can view their assignments and mark them complete. The app tracks points and helps manage family responsibilities.

## Features

### Parent Dashboard
- **View All Kids**: See all kids with their current points and assigned chores
- **Create Chores**: Add new chores with point values and descriptions
- **Assign Chores**: Assign chores to specific kids
- **Approve Points**: Review and approve completed chores to award points
- **Track Activity**: View recent family activity and completion status
- **Data Management**: Export/import data in CSV format

### Kid Dashboard
- **View Assigned Chores**: See all chores assigned to you
- **Mark Complete**: Submit chores as complete with optional notes
- **Track Points**: View current points balance
- **View History**: See completed chores and point transactions
- **Completion Notes**: Add notes when submitting chores

## Getting Started

### Installation

1. Clone or download this repository
2. Open `index.html` in a web browser
3. No server or installation required!

### Demo Access

The app comes with demo data pre-loaded:

**Parent Accounts:**
- Username: `alazar`, Password: `demo`, Name: Alazar
- Username: `meseret`, Password: `demo`, Name: Meseret

**Kid Accounts:**
- Username: `kid1`, Password: `demo`, Name: Abemelek
- Username: `kid2`, Password: `demo`, Name: Kaleb
- Username: `kid3`, Password: `demo`, Name: Ethiel

Or click "Parent Demo" or "Kid Demo" buttons for quick access.

## Usage

### For Parents

1. Login with parent credentials
2. Go to "Kids" to view or add children
3. Go to "Chores" to create and manage chores
4. Assign chores to specific kids
5. When kids complete chores, you'll see them in "Pending" status
6. Click "Approve Points" to award points to kids
7. Use "Data Management" to export/backup your data

### For Kids

1. Login with your kid credentials
2. View your assigned chores on the main dashboard
3. Click "Mark as Complete" to submit a chore
4. Optionally add notes about how you completed it
5. View your approved points and completed chores history
6. Check "Points History" to see all your transactions

## Data Storage

- All data is stored in browser's **LocalStorage**
- Data persists between sessions automatically
- Use "Export" feature to backup data as CSV files
- Use "Import" feature to restore from CSV files
- Data is only stored on your device, not on any server

## CSV Data Format

The app supports exporting/importing the following data:

### Kids CSV
```
KID_ID,NAME,POINTS,PARENT_ID
"kid1","Abemelek",150,"parent1"
"kid2","Kaleb",200,"parent1"
"kid3","Ethiel",100,"parent2"
```

### Chores CSV
```
CHORE_ID,NAME,DESCRIPTION,POINTS,FREQUENCY,ASSIGNED_TO,STATUS,CREATED_AT
"chore1","Clean Room","Tidy up room",50,"daily","kid1","pending","2024-01-15T10:00:00Z"
```

### Transactions CSV
```
TRANSACTION_ID,KID_ID,POINTS,CHORE_ID,TYPE,STATUS,CREATED_AT
"trans1","kid1",50,"chore1","chore_completion","approved","2024-01-15T11:00:00Z"
```

## Chore Frequencies

- **One-time**: Single chore
- **Daily**: Repeats every day
- **Weekly**: Repeats every week
- **Monthly**: Repeats every month

## Chore Status Flow

1. **Pending**: Newly created, not yet completed
2. **Completed**: Kid submitted chore, waiting for parent approval
3. **Approved**: Parent approved and awarded points
4. **Rejected**: Parent rejected the completion (back to pending)

## Creating Accounts

1. Click "Sign Up" on the login page
2. Choose your role (Parent or Kid)
3. Set username and password
4. Create account
5. Login with new credentials

## Tips

- Parents can edit kid points directly from the Kids view
- Use meaningful chore names so kids understand expectations
- Set point values that reflect chore difficulty
- Export data regularly as backup
- Start with small number of chores and scale up
- Give kids immediate feedback when approving chores

## Browser Compatibility

Works on any modern browser:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome Mobile)

## Responsive Design

The app is fully responsive:
- Desktop: Full sidebar navigation
- Tablet: Optimized layout
- Mobile: Touch-friendly interface

## Data Privacy

- All data stays on your device
- No internet connection required after loading
- No data sent to external servers
- Clear your browser data to delete all information

## Troubleshooting

**Lost my data?**
- Check if you've cleared browser cache/cookies
- Data is stored in LocalStorage per browser

**Forgot password?**
- Create a new account with different username
- Or clear all data and start fresh

**Import not working?**
- Ensure CSV file format matches export format
- Check for special characters or encoding issues

**Chores not showing?**
- Ensure you've assigned them to the correct kid
- Try refreshing the page

## Future Enhancements

Potential improvements:
- Cloud sync for multiple devices
- Recurring chores automation
- Point redemption/store
- Notifications and reminders
- Photo proof of completion
- Multi-family support
- Advanced analytics

## License

Free to use and modify for personal use.

## Support

For issues or feature requests, check the app logic or contact support.
