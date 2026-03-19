# Troubleshooting Guide

Common issues and solutions for the web interface.

## Installation Issues

### npm install fails

**Error:** `ERESOLVE unable to resolve dependency tree`

**Solution:**
```bash
npm install --legacy-peer-deps
```

**Error:** `npm ERR! code EACCES`

**Solution:** Run as administrator or fix permissions
```bash
# Windows (as admin)
npm install

# Linux/Mac
sudo npm install
```

### Vulnerabilities Warning

**Warning:** `26 vulnerabilities (9 low, 3 moderate, 14 high)`

**Solution:** Most are in dev dependencies, safe to ignore. To fix:
```bash
npm audit fix
```

**Don't use:** `npm audit fix --force` (may break the app)

## Backend Issues

### Backend won't start

**Error:** `Error: Cannot find module 'express'`

**Solution:**
```bash
cd web/backend
npm install
```

**Error:** `Port 5000 already in use`

**Solution:** Change port in `.env`
```env
PORT=5001
```

### Python script not found

**Error:** `spawn python ENOENT`

**Solution:** Set correct Python path in `.env`
```env
PYTHON_PATH=python3
# or
PYTHON_PATH=C:\Python39\python.exe
```

### Model not found

**Error:** `Model file not found`

**Solution:** Train the model first
```bash
cd ../..
python train.py --data_dir data --output_dir outputs
```

Or update path in `.env`:
```env
MODEL_PATH=C:\path\to\best_model.pth
```

## Frontend Issues

### Frontend won't start

**Error:** `react-scripts: command not found`

**Solution:**
```bash
cd web/frontend
npm install
```

**Error:** `Port 3000 already in use`

**Solution:** Kill the process or use different port
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change port
set PORT=3001 && npm start
```

### Blank page after start

**Problem:** Page loads but shows nothing

**Solution:**
1. Check browser console for errors (F12)
2. Verify backend is running on port 5000
3. Check proxy setting in `package.json`
4. Clear browser cache (Ctrl+Shift+Delete)

### Hot reload not working

**Problem:** Changes don't reflect automatically

**Solution:**
1. Restart development server
2. Check if files are being saved
3. Clear node_modules and reinstall
```bash
rm -rf node_modules package-lock.json
npm install
```

## API Issues

### Cannot connect to backend

**Error:** `Network Error` or `ERR_CONNECTION_REFUSED`

**Solution:**
1. Ensure backend is running: `cd web/backend && npm start`
2. Check backend is on port 5000
3. Verify proxy in `frontend/package.json`:
```json
"proxy": "http://localhost:5000"
```

### CORS errors

**Error:** `Access-Control-Allow-Origin`

**Solution:** Backend already has CORS enabled. If still seeing errors:
1. Restart backend server
2. Clear browser cache
3. Check backend logs for errors

### Upload fails

**Error:** `File size too large`

**Solution:** Reduce image size or increase limit in backend `.env`:
```env
MAX_FILE_SIZE=20971520  # 20MB
```

**Error:** `Only image files allowed`

**Solution:** Ensure file is PNG, JPG, or JPEG

### Prediction fails

**Error:** `Prediction failed`

**Solution:**
1. Check backend logs for Python errors
2. Verify model file exists
3. Ensure Python environment is activated
4. Check image is valid format

## UI Issues

### Animations not working

**Problem:** No smooth transitions

**Solution:**
1. Check if `framer-motion` is installed
```bash
npm list framer-motion
```
2. Reinstall if missing
```bash
npm install framer-motion
```

### Toasts not showing

**Problem:** No notifications appear

**Solution:**
1. Check `<Toaster />` is in `App.js`
2. Verify `react-hot-toast` is installed
3. Check browser console for errors

### Charts not rendering

**Problem:** Blank space where charts should be

**Solution:**
1. Check if `recharts` is installed
2. Verify data format is correct
3. Check browser console for errors
4. Try refreshing the page

### Images not loading

**Problem:** Broken image icons

**Solution:**
1. Check backend is serving static files
2. Verify image paths are correct
3. Check browser network tab (F12)
4. Ensure backend `uploads/` and `results/` directories exist

### Compare slider not working

**Problem:** Can't drag to compare images

**Solution:**
1. Check if `react-compare-slider` is installed
2. Verify both image URLs are valid
3. Try refreshing the page
4. Check browser console for errors

## State Issues

### Results not persisting

**Problem:** Data lost on page refresh

**Solution:**
1. Check browser localStorage is enabled
2. Clear localStorage and try again:
```javascript
// In browser console
localStorage.clear()
```
3. Check Zustand store is configured correctly

### Wrong data showing

**Problem:** Old or incorrect data displayed

**Solution:**
1. Clear browser cache
2. Clear localStorage
3. Restart both servers
4. Hard refresh (Ctrl+Shift+R)

## Performance Issues

### Slow loading

**Problem:** App takes long to load

**Solution:**
1. Check internet connection
2. Reduce image sizes before upload
3. Clear browser cache
4. Close unnecessary browser tabs
5. Check system resources (CPU, RAM)

### Slow predictions

**Problem:** Segmentation takes too long

**Solution:**
1. Use smaller images (resize before upload)
2. Check if GPU is being used (backend logs)
3. Ensure Python environment is optimized
4. Close other applications

### Memory leaks

**Problem:** Browser becomes slow over time

**Solution:**
1. Refresh the page periodically
2. Clear old results from history
3. Close and reopen browser
4. Check for console errors

## Build Issues

### Build fails

**Error:** `npm run build` fails

**Solution:**
1. Check for syntax errors in code
2. Ensure all dependencies are installed
3. Clear cache and rebuild:
```bash
rm -rf node_modules build
npm install
npm run build
```

### Build warnings

**Warning:** Various warnings during build

**Solution:** Most warnings are safe to ignore. Critical errors will prevent build.

## Browser Issues

### Works in Chrome but not Firefox

**Problem:** Browser-specific issues

**Solution:**
1. Clear Firefox cache
2. Disable Firefox extensions
3. Check browser console for errors
4. Update Firefox to latest version

### Mobile view broken

**Problem:** Layout issues on mobile

**Solution:**
1. Check responsive CSS
2. Test in browser DevTools mobile view
3. Clear mobile browser cache
4. Check viewport meta tag in `index.html`

## Development Issues

### ESLint errors

**Error:** Linting errors in console

**Solution:**
1. Fix the errors (usually helpful messages)
2. Or disable ESLint temporarily:
```javascript
// eslint-disable-next-line
```

### TypeScript errors

**Error:** Type errors (if using TypeScript)

**Solution:**
1. Add proper type definitions
2. Or use `// @ts-ignore` temporarily

### Import errors

**Error:** `Module not found`

**Solution:**
1. Check import path is correct
2. Ensure file exists
3. Check file extension (.js, .jsx)
4. Restart development server

## Debugging Tips

### Check Backend Logs

```bash
cd web/backend
npm start
# Watch for errors in console
```

### Check Frontend Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for red errors
4. Check Network tab for failed requests

### Check Backend API

Test API directly:
```bash
# Health check
curl http://localhost:5000/api/health

# Model info
curl http://localhost:5000/api/model/info
```

### Enable Verbose Logging

Add to backend `server.js`:
```javascript
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
```

### Check File Permissions

Ensure backend can write to directories:
```bash
# Windows
icacls web\backend\uploads /grant Users:F
icacls web\backend\results /grant Users:F
```

## Getting Help

If issues persist:

1. **Check Documentation:**
   - [WEB_INTERFACE_GUIDE.md](../WEB_INTERFACE_GUIDE.md)
   - [ADVANCED_FEATURES.md](../ADVANCED_FEATURES.md)
   - [web/README.md](README.md)

2. **Check Logs:**
   - Backend console output
   - Browser console (F12)
   - Network tab in DevTools

3. **Search Issues:**
   - Check if it's a known issue
   - Search error message online

4. **Ask for Help:**
   - Provide error messages
   - Include relevant logs
   - Describe steps to reproduce

## Quick Fixes Checklist

When something breaks, try these in order:

- [ ] Refresh the page (Ctrl+R)
- [ ] Hard refresh (Ctrl+Shift+R)
- [ ] Clear browser cache
- [ ] Restart frontend server
- [ ] Restart backend server
- [ ] Check both servers are running
- [ ] Check browser console for errors
- [ ] Check backend logs for errors
- [ ] Verify model file exists
- [ ] Clear localStorage
- [ ] Reinstall node_modules
- [ ] Restart computer (last resort!)

## Prevention Tips

To avoid issues:

1. **Keep dependencies updated** (but test first)
2. **Use version control** (Git)
3. **Test before deploying**
4. **Monitor logs regularly**
5. **Keep backups of working code**
6. **Document custom changes**
7. **Use environment variables** for config
8. **Test on multiple browsers**

## Summary

Most issues can be resolved by:
- Restarting servers
- Clearing cache
- Checking logs
- Verifying configuration

If stuck, check the documentation or ask for help with specific error messages!
