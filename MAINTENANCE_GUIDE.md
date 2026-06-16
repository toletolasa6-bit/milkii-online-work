# Milkii Admin Dashboard - Maintenance & Operations Guide

## 🔧 Regular Maintenance Tasks

### Daily Tasks
- [ ] Check admin dashboard for errors
- [ ] Monitor system performance
- [ ] Review recent transactions
- [ ] Check pending deposits/withdrawals

### Weekly Tasks
- [ ] Review admin activity logs
- [ ] Check database growth
- [ ] Review security alerts
- [ ] Test backup restoration

### Monthly Tasks
- [ ] Analyze performance metrics
- [ ] Review and update security rules
- [ ] Update dependencies
- [ ] Audit user access levels

### Quarterly Tasks
- [ ] Security audit
- [ ] Performance optimization
- [ ] Update documentation
- [ ] Plan feature improvements

## 🐛 Debugging Common Issues

### Database Issues

**Issue**: Slow database queries
```javascript
// Solution: Use Firebase Realtime Database profiler
firebase database:profile

// Add indexes for frequently queried fields
// Go to Firebase Console > Database > Indexes
```

**Issue**: Data inconsistency
```javascript
// Solution: Verify data structure
function validateData(data, schema) {
  for (let key in schema) {
    if (!data.hasOwnProperty(key)) {
      throw new Error(`Missing required field: ${key}`);
    }
  }
}
```

### Authentication Issues

**Issue**: Admin cannot login
```
Solution:
1. Verify admin exists in Firebase Authentication
2. Check admin record exists in Realtime Database
3. Verify database rules allow admin access
4. Check browser console for specific error
```

**Issue**: Token expired
```javascript
// Solution: Implement automatic token refresh
auth.onAuthStateChanged((user) => {
  if (!user) {
    window.location.href = '/login';
  }
});
```

## 📊 Performance Optimization

### Database Optimization

```javascript
// 1. Add indexes for common queries
// Firebase Console > Database > Indexes
// Example: Index on 'status' and 'timestamp'

// 2. Use pagination instead of fetching all data
const limit = 50;
const data = await service.getAllRecords(limit);

// 3. Use offline persistence
firebase.database.enableLogging(true);
```

### UI Optimization

```javascript
// 1. Use React.memo for expensive components
const StatCard = React.memo(({ title, value }) => {
  return <div>{title}: {value}</div>;
});

// 2. Implement pagination
<DataTable
  data={data}
  pagination={true}
  itemsPerPage={10}
/>

// 3. Use lazy loading for large lists
const LazyList = React.lazy(() => import('./LazyComponent'));
```

### Network Optimization

```javascript
// 1. Enable caching in firebase.json
"headers": [
  {
    "source": "**/*.@(js|css)",
    "headers": [
      {
        "key": "Cache-Control",
        "value": "public, max-age=31536000"
      }
    ]
  }
]

// 2. Gzip compression (automatic with Firebase Hosting)

// 3. Use CDN for static assets
// Already included with Firebase Hosting
```

## 🔐 Security Maintenance

### Monthly Security Checklist

```
[ ] Verify all admins are still active
[ ] Review and rotate service account keys
[ ] Check for suspicious activity in logs
[ ] Review database access patterns
[ ] Update security rules if needed
[ ] Enable/update backups
[ ] Review failed login attempts
[ ] Verify HTTPS is enforced
[ ] Check for outdated dependencies
[ ] Review API rate limits
```

### Update Security Rules

```bash
# 1. Test new rules locally
firebase emulators:start

# 2. Update firebase/database-rules.json

# 3. Deploy rules
firebase deploy --only database

# 4. Monitor for access denials
firebase database:profile
```

### Backup and Recovery

```bash
# 1. Create manual backup
firebase database:get / > backup.json

# 2. Restore from backup
firebase database:set / < backup.json

# 3. Verify backup integrity
firebase database:get / --shallow
```

## 📈 Monitoring and Alerts

### Setup Monitoring

```javascript
// 1. Monitor authentication errors
auth.onAuthStateChanged(
  (user) => console.log('User logged in'),
  (error) => {
    console.error('Auth error:', error);
    // Send alert to admin
    sendAlert('Authentication Error', error.message);
  }
);

// 2. Monitor database errors
database.ref().on('error', (error) => {
  console.error('Database error:', error);
  sendAlert('Database Error', error.message);
});

// 3. Monitor app crashes
window.onerror = (msg, url, lineNo, columnNo, error) => {
  console.error('App error:', error);
  sendAlert('App Error', msg);
};
```

### Create Alerts

```javascript
// Email alert function
async function sendAlert(subject, message) {
  await fetch('/api/send-alert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject, message })
  });
}

// Telegram alert
async function sendTelegramAlert(message) {
  const settings = await SettingsService.getSetting('telegram');
  await fetch(`https://api.telegram.org/bot${settings.botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: settings.chatId,
      text: `🚨 Alert: ${message}`
    })
  });
}
```

## 🛠️ Troubleshooting Guide

### App Won't Start

```bash
# 1. Clear cache
rm -rf node_modules
npm install

# 2. Rebuild
npm run build

# 3. Check for errors
npm start 2>&1 | tee error.log
```

### Firebase Connection Issues

```javascript
// Check Firebase config
import { database } from './firebase-config';
database.ref('.info/connected').on('value', (snap) => {
  if (snap.val() === true) {
    console.log('Connected');
  } else {
    console.log('Disconnected');
  }
});
```

### Slow Performance

```bash
# 1. Profile database
firebase database:profile

# 2. Check network tab in DevTools (F12)

# 3. Monitor CPU usage
firebase functions:log

# 4. Analyze bundle size
npm install -g webpack-bundle-analyzer
npm run analyze
```

## 📚 Documentation Maintenance

### Update Documentation

```bash
# 1. Keep README.md current
# 2. Update API_REFERENCE.md when adding features
# 3. Document any custom modifications
# 4. Maintain INSTALLATION_GUIDE.md

# 5. Create CHANGELOG.md for version tracking
```

### Version Control

```bash
# 1. Create meaningful commit messages
git commit -m "feat: Add referral statistics export"

# 2. Tag releases
git tag -a v1.0.0 -m "Version 1.0.0"

# 3. Maintain branches
# main - production code
# develop - staging code
# feature/* - new features
```

## 🚀 Deployment Checklist

Before deploying to production:

```
[ ] All tests passing
[ ] No console errors
[ ] Security rules reviewed
[ ] Backup created
[ ] Rollback plan documented
[ ] Performance tested
[ ] Mobile responsive check
[ ] All features tested
[ ] Documentation updated
[ ] Team notified
```

## 📞 Support Contacts

```
Firebase Support: https://firebase.google.com/support
Firebase Documentation: https://firebase.google.com/docs
React Documentation: https://react.dev
GitHub Issues: https://github.com/your-repo/issues
```

## 🔄 Update Process

```bash
# 1. Create feature branch
git checkout -b feature/new-feature

# 2. Make changes and test
npm start
npm test

# 3. Build and verify
npm run build

# 4. Create pull request
git push origin feature/new-feature

# 5. Merge after review
git checkout main
git merge feature/new-feature

# 6. Deploy
npm run deploy

# 7. Tag release
git tag -a v1.1.0 -m "Version 1.1.0"
git push origin v1.1.0
```

## 📋 Incident Response

### If System is Down

1. **Check Status**
   - Firebase console status
   - Network connectivity
   - Check error logs

2. **Notify Users**
   - Update maintenance mode message
   - Post status update
   - Estimate time to fix

3. **Investigate**
   - Review logs
   - Check recent changes
   - Identify root cause

4. **Fix**
   - Deploy fix
   - Test thoroughly
   - Verify functionality

5. **Post-Mortem**
   - Document what happened
   - Identify preventive measures
   - Update runbooks

---

**Last Updated**: 2026-06-16
**Version**: 1.0.0
