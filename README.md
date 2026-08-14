# Qasim Fabrics
This app will be used to create challans and bills for power loom business owners and managers.

## How to run the app?
1. First of all, download all the required libraries
```
npm install
```
2. Type this command and hit enter
```
npx electron .
```

## How to create an exe file?

1. Install this package
```
npm install -g electron-packager
```
2. Run these commands
```
rm -rf "QasimFabrics-win32-x64"
```
```
electron-packager . "QasimFabrics" --platform=win32 --arch=x64 --icon=qasim-fabrics-logo.ico
```
