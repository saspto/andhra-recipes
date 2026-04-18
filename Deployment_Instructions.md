# Andhra Recipes — Deployment Instructions

> FedRAMP Low compliant services: Lambda · API Gateway · S3 · CloudFront · Amazon Bedrock (Nova)  
> All resources deploy to **us-east-1**

---

## Prerequisites (all platforms)

| Tool | Version | Link |
|------|---------|------|
| Node.js | 18+ | https://nodejs.org/ |
| npm | 9+ | bundled with Node.js |
| AWS CLI | v2 | https://aws.amazon.com/cli/ |
| AWS SAM CLI | latest | https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html |
| Python | 3.12 | https://www.python.org/ |
| Android Studio | latest | https://developer.android.com/studio (Android only) |
| Xcode | 15+ | Mac App Store (iOS / macOS only) |
| CocoaPods | latest | `gem install cocoapods` (iOS only) |

Verify:
```bash
node --version && aws --version && sam --version && python3 --version
```

---

## Section 1 — AWS CloudFront Deployment

### 1.1 Configure AWS credentials
```bash
aws configure
# Enter: Access Key ID, Secret Key, Region (us-east-1), output (json)
```

### 1.2 Bedrock model access
Amazon Bedrock → **Model access** in the AWS Console.  
Request access for **Amazon Nova Lite** — wait for "Access granted" before continuing.

### 1.3 Deploy backend (Lambda + API Gateway)
```bash
cd infrastructure
sam build
sam deploy
# Stack name: andhra-recipes
# Region: us-east-1
# Capabilities: CAPABILITY_IAM CAPABILITY_AUTO_EXPAND
```

Note the four outputs printed after deploy:

| Output | Example value |
|--------|---------------|
| `ApiEndpoint` | `https://abc123.execute-api.us-east-1.amazonaws.com/prod` |
| `CloudFrontDomain` | `d1234abcd.cloudfront.net` |
| `WebsiteBucketName` | `andhra-recipes-web-prod-123456789012` |
| `CloudFrontDistributionId` | `EXXXXXXXXXXXXX` |

### 1.4 Build the React frontend
```bash
cd ../frontend
npm install

# Create .env.production with your API endpoint
echo "REACT_APP_API_URL=https://abc123.execute-api.us-east-1.amazonaws.com/prod" > .env.production

npm run build
```

### 1.5 Upload to S3
```bash
aws s3 sync build/ s3://andhra-recipes-web-prod-YOURACCOUNTID --delete
```

### 1.6 Invalidate CloudFront cache
```bash
aws cloudfront create-invalidation \
  --distribution-id EXXXXXXXXXXXXX \
  --paths "/*"
```

### 1.7 Harden CORS (recommended)
```bash
sam deploy --parameter-overrides "AllowedOrigin=https://d1234abcd.cloudfront.net"
```

### 1.8 Open the app
```
https://d1234abcd.cloudfront.net
```

**Live deployment:**
- API: `https://axydl92bpb.execute-api.us-east-1.amazonaws.com/prod`
- App: `https://d3sljp665yzhui.cloudfront.net`

---

## Section 2 — Android Deployment

### 2.1 Build the React app
```bash
cd frontend
npm install
echo "REACT_APP_API_URL=https://axydl92bpb.execute-api.us-east-1.amazonaws.com/prod" > .env.production
npm run build
```

### 2.2 Add Android platform (first time only)
```bash
npx cap add android
```

### 2.3 Sync web assets
```bash
npx cap sync android
```

### 2.4 Open in Android Studio
```bash
npx cap open android
```

### 2.5 Run on emulator / device
In Android Studio: **Run ▶ Run 'app'**

Or via command line:
```bash
cd android
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

### 2.6 Build release for Google Play
```bash
# Generate keystore (one time):
keytool -genkey -v -keystore andhra-recipes.keystore \
  -alias andhra-recipes -keyalg RSA -keysize 2048 -validity 10000
```
In Android Studio: **Build → Generate Signed Bundle/APK → Android App Bundle (.aab)**

### 2.7 Publish to Google Play
1. Go to https://play.google.com/console
2. Create app: "Andhra Recipes"
3. Upload `.aab` → Internal Testing track
4. Fill store listing (description, screenshots, content rating)
5. Promote to Production when ready

**App details:**
- Minimum SDK: API 23 (Android 6.0)
- Target SDK: API 34 (Android 14)
- Permissions: `INTERNET`, `ACCESS_NETWORK_STATE`

---

## Section 3 — iOS Deployment *(macOS + Xcode required)*

### 3.1 Install iOS prerequisites
```bash
xcode-select --install
sudo gem install cocoapods
pod --version
```

### 3.2 Build the React app
```bash
cd frontend
npm install
echo "REACT_APP_API_URL=https://axydl92bpb.execute-api.us-east-1.amazonaws.com/prod" > .env.production
npm run build
```

### 3.3 Add iOS platform (first time only)
```bash
npx cap add ios
```

### 3.4 Install CocoaPod dependencies
```bash
cd ios/App && pod install && cd ../..
```

### 3.5 Sync web assets
```bash
npx cap sync ios
```

### 3.6 Open in Xcode
```bash
npx cap open ios
# Open ios/App/App.xcworkspace — NOT .xcodeproj
```

### 3.7 Configure signing
1. Click top-level **App** project in navigator
2. **Signing & Capabilities** tab
3. Team: select your Apple Developer account
4. Bundle Identifier: `com.andhrarecipes.app`
5. Enable **Automatically manage signing**

### 3.8 Run on simulator / device
In Xcode: **Product → Run** (⌘R)

### 3.9 Archive for App Store
In Xcode: **Product → Archive → Distribute App → App Store Connect → Upload**

### 3.10 Submit to App Store
1. Go to https://appstoreconnect.apple.com
2. **My Apps → + New App**
3. Name: "Andhra Recipes", Bundle ID: `com.andhrarecipes.app`
4. Upload screenshots (6.7", 5.5", iPad 12.9")
5. Fill description (English + Telugu)
6. Submit for Review

**Requirements:** Apple Developer Program ($99/year) · Minimum iOS 14.0

---

## Section 4 — Environment Variables Reference

### Frontend — `.env.production`
```
REACT_APP_API_URL=https://axydl92bpb.execute-api.us-east-1.amazonaws.com/prod
```

### Lambda — set in SAM template or AWS Console
| Variable | Value |
|----------|-------|
| `BEDROCK_MODEL_ID` | `amazon.nova-lite-v1:0` |
| `ALLOWED_ORIGIN` | `https://d3sljp665yzhui.cloudfront.net` |
| `AWS_REGION` | `us-east-1` (auto-set by Lambda) |

---

## Section 5 — Cost Estimate (us-east-1, FedRAMP Low)

| Service | Cost |
|---------|------|
| Lambda | $0.20 per 1M requests + compute |
| API Gateway | $3.50 per 1M REST calls |
| S3 | $0.023 per GB/month |
| CloudFront | $0.0085 per 10K HTTPS requests |
| Bedrock Nova Lite | ~$0.0006 per 1K input tokens |
| **~10,000 recipes/month** | **~$3–5 USD** |

---

## Section 6 — Teardown

```bash
aws s3 rm s3://andhra-recipes-web-prod-YOURACCOUNTID --recursive
aws s3 rm s3://andhra-recipes-logs-prod-YOURACCOUNTID --recursive
sam delete --stack-name andhra-recipes
```
