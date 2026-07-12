# 📅 ファミリーカレンダーアプリ

家族と予定をリアルタイムで共有できるカレンダーアプリ。iPad・スマートフォン・PCすべてに対応。

## ✨ 機能

- ✅ **リアルタイム同期** - 複数デバイス間で予定が即座に更新される
- ✅ **月・週・日表示** - 3つのビューモードで柔軟に表示
- ✅ **カテゴリー管理** - 最大16色から色を選んでカテゴリー作成
- ✅ **繰り返し予定** - 毎週・毎月の予定に対応
- ✅ **通知機能** - 最大2つの通知（ポップアップ+バイブレーション）
- ✅ **メモ欄** - 予定の詳細を記録
- ✅ **2日間以上の予定** - 帯で横断表示
- ✅ **リンク共有** - URLを送るだけで共有開始

## 🚀 セットアップ手順

### 1️⃣ Firebase プロジェクト作成

1. **[Firebase Console](https://console.firebase.google.com/)** にアクセス
2. 「プロジェクトを作成」をクリック
3. プロジェクト名を入力（例：`family-calendar`）
4. 「続行」 → Google Analytics は不要なので「No」を選択
5. 「プロジェクトを作成」

### 2️⃣ Realtime Database 有効化

1. Firebase コンソールの左メニューから「Realtime Database」をクリック
2. 「データベースを作成」
3. **ロケーション選択**：`asia-northeast1`（東京）を選択
4. **セキュリティルール**：「テストモード」を選択（後で変更可能）
5. 「有効にする」

### 3️⃣ Authentication 設定

1. 左メニューから「Authentication」をクリック
2. 「始める」
3. 「匿名」を探してクリック
4. 「有効化」をクリック
5. 「保存」

### 4️⃣ Firebase 設定情報を取得

1. 「プロジェクト設定」（歯車マーク）をクリック
2. 「マイアプリ」セクションで「ウェブ」（**</> マーク**）をクリック
3. アプリ名を入力（例：`family-calendar`）
4. 「アプリを登録」
5. 表示された設定情報をコピー

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDxxx...",
  authDomain: "family-calendar-xxx.firebaseapp.com",
  projectId: "family-calendar-xxx",
  storageBucket: "family-calendar-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123..."
};
```

### 5️⃣ アプリに設定情報を入力

**`src/firebase-config.js`** を開いて、上記の設定情報を入力：

```javascript
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",              // ← ここに入力
  authDomain: "YOUR_AUTH_DOMAIN_HERE",      // ← ここに入力
  projectId: "YOUR_PROJECT_ID_HERE",        // ← ここに入力
  storageBucket: "YOUR_STORAGE_BUCKET_HERE",// ← ここに入力
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID", // ← ここに入力
  appId: "YOUR_APP_ID_HERE"                 // ← ここに入力
};
```

### 6️⃣ ローカルで動作確認

```bash
# リポジトリのルートディレクトリで実行
npm install
npm run dev
```

ブラウザが自動で起動します。`http://localhost:3000` で確認できます。

## 📦 デプロイ（Firebase Hosting）

### ステップ 1: GitHub にプッシュ

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/family-calendar.git
git push -u origin main
```

### ステップ 2: Firebase CLI をインストール

```bash
npm install -g firebase-tools
```

### ステップ 3: Firebase にログイン

```bash
firebase login
```

ブラウザが開いて、Google アカウントでサインイン。

### ステップ 4: Firebase プロジェクトを初期化

```bash
firebase init hosting
```

質問に答える：
- **Which project do you want to associate with this directory?** → 先ほど作成した `family-calendar` を選択
- **What do you want to use as your public directory?** → `dist` と入力
- **Configure as a single-page app (rewrite all urls to /index.html)?** → `y` と入力
- **Set up automatic builds and deploys with GitHub?** → `n` でOK（必要に応じて後で設定可）

### ステップ 5: ビルド＆デプロイ

```bash
npm run build
firebase deploy
```

デプロイ完了後、以下のような URL が表示されます：

```
Hosting URL: https://family-calendar-xxx.firebaseapp.com
```

### ステップ 6: 妻さんに URL を共有

この URL をLineやメールで妻さんに送信。妻さんがアクセスして名前を入力すれば、すぐに共有開始！

## 🔐 セキュリティルール設定（本番環境推奨）

Firebase Console で「Realtime Database」 → 「ルール」タブで以下を設定：

```json
{
  "rules": {
    "events": {
      ".read": true,
      ".write": true,
      ".indexOn": ["startDate", "endDate"]
    },
    "categories": {
      ".read": true,
      ".write": true
    }
  }
}
```

**⚠️ テストモードから本番環境へ移行する際は必ず上記ルールを設定してください。**

## 📱 使い方

### ログイン
1. アプリを開く
2. 名前を入力（例：「ばぶ」「妻」）
3. 「はじめる」をクリック

### 予定を追加
1. 「月」タブで「予定を追加」をクリック
2. 予定名・カテゴリー・日時を入力
3. 通知時間を設定（最大2つ）
4. 「保存」

### 予定を編集
1. 予定をクリック
2. 内容を修正
3. 「保存」

### 予定を削除
1. 予定をクリック
2. 「削除」をクリック

### ビュー切り替え
- **月** → 1ヶ月全体を表示
- **週** → 1週間のタイムラインで表示
- **日** → 1日の詳細を表示

### カテゴリー管理
1. 「カテゴリー」をクリック
2. 新しいカテゴリーを追加（最大16色から選択）
3. 既存カテゴリーは×ボタンで削除可能

## 🛠 トラブルシューティング

### Firebase に接続できない
- `src/firebase-config.js` の設定情報が正しいか確認
- Firebase Console で Realtime Database が有効になっているか確認
- Authentication で「匿名」が有効になっているか確認

### 予定が同期されない
- ブラウザを再読み込み（F5）
- デベロッパーツール（F12）のコンソールでエラーを確認
- Firebase Console の Realtime Database にデータが記録されているか確認

### ビルドエラー
```bash
rm -rf node_modules package-lock.json
npm install
```

### ローカルで動作確認できない
```bash
# ポート 3000 が使用中の場合
npm run dev -- --port 3001
```

## 📂 ファイル構成

```
family-calendar/
├── index.html                 # メインHTML
├── src/
│   ├── App.jsx               # メインアプリ（Firebase統合）
│   ├── main.jsx              # Reactエントリーポイント
│   ├── index.css             # グローバルスタイル
│   └── firebase-config.js    # Firebase設定（ユーザーが入力）
├── package.json              # 依存関係
├── vite.config.js            # Vite設定
├── tailwind.config.js        # Tailwind CSS設定
├── postcss.config.js         # PostCSS設定
└── README.md                 # このファイル
```

## 🔄 アップデート・カスタマイズ

### ローカルで変更をテスト

```bash
npm run dev
```

### 本番環境にデプロイ

```bash
npm run build
firebase deploy
```

## 📧 サポート

問題が発生した場合：
1. ブラウザのコンソール（F12）でエラーメッセージを確認
2. Firebase Console で Realtime Database のデータを確認
3. `firebase-config.js` の設定情報を再度確認

## 📝 ライセンス

自由に使用・カスタマイズしてください。

---

**楽しいファミリーカレンダーライフを！** 📅✨
