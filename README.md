# NeoVault

**A Secure, AI-Enhanced Local Password Manager.**

NeoVault is a privacy-first password manager that operates entirely within your browser. Unlike traditional cloud managers, NeoVault stores data locally on your device using military-grade encryption (AES-256). It combines a distinctive Neo-Brutalist design language with the power of Generative AI to streamline data entry through voice commands and automated asset generation.

## 🚀 Key Features

### 1. AI-Powered Voice Entry
*Powered by Gemini 2.5 Flash*
- **Voice-to-Credential**: Simply dictate your login details (e.g., *"Save my Netflix password as secret123 for user bob@email.com"*).
- **Smart Extraction**: The app records audio, processes it via the Google GenAI SDK, and automatically extracts the Site Name, Username, and Password into the correct fields.

### 2. Generative UI Assets
*Powered by Gemini 2.5 Flash Image*
- **Custom Icon Generation**: Instead of generic favicons, NeoVault uses AI to generate unique, high-contrast, Neo-Brutalist style vector icons for every credential you add, ensuring a consistent visual aesthetic.

### 3. Zero-Knowledge Security Architecture
- **Client-Side Encryption**: All data is encrypted using **AES-256** (via CryptoJS) before it ever touches `localStorage`.
- **Local Storage**: No data is sent to external servers. Your vault lives exclusively in your browser.
- **Master Key Protection**: Your master password encrypts/decrypts the vault and is **never stored**. If your device is compromised, your data remains inaccessible without the key.

### 4. Neo-Brutalist UI/UX
- **Design System**: Built from scratch using Tailwind CSS with high-contrast borders, harsh drop shadows, bold typography (**Space Grotesk**), and a vibrant palette.
- **Custom Components**: Includes custom-built `NeoButton`, `NeoInput`, `NeoCard`, and `NeoTooltip` components.

### 5. Analytics & Health Checks
- **Password Strength Meter**: Real-time analysis of password complexity.
- **Visual Analytics**: Custom SVG charts visualize the security health of your vault.

## 🛠️ Technical Stack

- **Frontend**: React 18 (TypeScript)
- **Styling**: Tailwind CSS (Custom Neo-Brutalist config)
- **AI Integration**: Google GenAI SDK (`@google/genai`)
  - *Models*: `gemini-2.5-flash` (Logic), `gemini-2.5-flash-image` (Icons)
- **Encryption**: CryptoJS (AES-256)
- **State Management**: React Hooks
- **Icons**: Lucide React

## 📦 Getting Started

1.  **Clone the repository**
    ```bash
    git clone https://github.com/BHARTIYAYASH/neovault.git
    cd neovault
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Set up Environment Variables**
    Create a `.env.local` file in the root directory and add your Gemini API key:
    ```env
    VITE_GEMINI_API_KEY=your_api_key_here
    ```

4.  **Run the application**
    ```bash
    npm run dev
    ```

---

Made with love by **Yash K**
