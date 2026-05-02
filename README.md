<div align="center">

<br />

```
  ██████╗██████╗ ██╗███████╗██████╗      █████╗ ██╗
 ██╔════╝██╔══██╗██║██╔════╝██╔══██╗    ██╔══██╗██║
 ██║     ██████╔╝██║███████╗██████╔╝    ███████║██║
 ██║     ██╔══██╗██║╚════██║██╔═══╝     ██╔══██║██║
 ╚██████╗██║  ██║██║███████║██║         ██║  ██║██║
  ╚═════╝╚═╝  ╚═╝╚═╝╚══════╝╚═╝         ╚═╝  ╚═╝╚═╝
```

**AI-Powered Image Enhancement to 4K**

Upload up to 5 images. One click. Get back sharp, photorealistic,
ultra-high-resolution results - powered by Google Gemini.

<br />

![Next.js](https://img.shields.io/badge/Next.js_16-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)

<br />

### Screenshots

<table>
  <tr>
    <td align="center">
      <img src="public/screenshot-upload.png" alt="CrispAI - Upload screen" width="480" />
      <br /><sub>Upload screen - drag & drop up to 5 images</sub>
    </td>
    <td align="center">
      <img src="public/screenshot-processing.png" alt="CrispAI - Processing state" width="480" />
      <br /><sub>Processing state - live progress with original image preview</sub>
    </td>
  </tr>
</table>

<br />

</div>

---

## What is CrispAI?

CrispAI is a web application that enhances any image to photorealistic, ultra-high-resolution quality using Google Gemini's image generation model. No sliders, no settings, no prompts needed from the user - just upload and enhance.

The enhancement is driven by a carefully crafted internal prompt that instructs Gemini to:

- Upscale to 4K resolution with clean detail recovery
- Add natural imperfections - pores, asymmetry, micro-shadows, fine lines
- Enhance micro-details - hair strands, fabric fibers, fingerprints, reflections
- Preserve original composition, identity, and emotion exactly
- Apply realistic lighting with imperfect shadows and soft highlights
- Never beautify, stylize, or alter faces

The result looks like the original image was shot on a professional camera.

---

## Features

- **Batch processing** - enhance up to 5 images in one click
- **Drag and drop** - or click to select, with file validation
- **Before / after slider** - drag to compare original vs enhanced side by side
- **Per-image download** - save each result independently
- **Shimmer loading states** - per-image skeleton during processing
- **Graceful error handling** - per-image errors never block the batch
- **Fully responsive** - works on mobile, tablet, and desktop
- **API key never exposed** - all Gemini calls happen server-side only

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| Fonts | Space Grotesk + DM Sans (Google Fonts) |
| AI Model | `gemini-3.1-flash-image-preview` |
| AI SDK | `@google/generative-ai` |
| Deployment | PM2 + Nginx on CentOS VPS |

---

## Project Structure

```
crispai/
├── app/
│   ├── layout.tsx                  # Metadata, fonts, dark background
│   ├── page.tsx                    # Main page - manages all 4 app states
│   ├── globals.css                 # Design system, glow effects, shimmer animations
│   └── api/
│       └── enhance/
│           └── route.ts            # POST /api/enhance - server-side Gemini call
├── components/
│   ├── DropZone.tsx                # Drag & drop upload, validation, keyboard accessible
│   ├── ImagePreviewGrid.tsx        # Thumbnails with per-image remove button
│   ├── EnhanceButton.tsx           # One-click CTA with spinner state
│   ├── ResultCard.tsx              # Before/after comparison slider + download
│   └── ResultsGrid.tsx             # Batch results grid with loading skeletons
├── lib/
│   └── gemini.ts                   # Gemini client + enhancement prompt
├── ecosystem.config.js             # PM2 config for CentOS VPS
├── .env.example                    # API key template
└── .env.local                      # Your secrets - never committed
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- A Google Gemini API key - get one at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
- Billing enabled on your Gemini project (image generation requires a paid tier)

### Local Development

```bash
# 1. Clone the repo
git clone <your-repo-url> crispai
cd crispai

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env.local
# Edit .env.local and add your GEMINI_API_KEY

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Your Google Gemini API key from AI Studio |

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

The API key is read exclusively server-side in `app/api/enhance/route.ts` and is never sent to the browser under any circumstances.

---

## API Reference

### `POST /api/enhance`

Accepts a multipart form upload of up to 5 images and returns enhanced versions.

**Request**

```
Content-Type: multipart/form-data
Body: images[] (File) - up to 5 files
```

**Constraints**

| Rule | Limit |
|---|---|
| Max files | 5 |
| Max file size | 10 MB each |
| Accepted types | JPEG, PNG, WebP, GIF |

**Response**

```json
{
  "results": [
    {
      "index": 0,
      "name": "photo.jpg",
      "enhanced": "<base64 string>",
      "mimeType": "image/png"
    },
    {
      "index": 1,
      "name": "broken.jpg",
      "error": "Enhancement failed. Please try again."
    }
  ]
}
```

Individual image errors do not fail the entire batch. Each result is processed and returned independently.

---

## Deployment on CentOS VPS

### 1. Build the app

```bash
npm run build
```

### 2. Copy files to your server

```bash
scp -r .next package.json ecosystem.config.js public user@your-server:/var/www/crispai
ssh user@your-server
cd /var/www/crispai && npm install --omit=dev
```

### 3. Set environment variables

```bash
echo "GEMINI_API_KEY=your_key_here" > /var/www/crispai/.env.local
```

### 4. Start with PM2

```bash
mkdir -p /var/log/crispai
pm2 start ecosystem.config.js
pm2 save
pm2 startup   # follow the printed command to enable on boot
```

### 5. Configure Nginx

```nginx
server {
    listen 80;
    server_name crispai.com www.crispai.com;

    client_max_body_size 60M;

    location / {
        proxy_pass         http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
nginx -t && systemctl reload nginx
```

### 6. SSL with Certbot

```bash
certbot --nginx -d crispai.com -d www.crispai.com
```

### Updating the app

```bash
git pull
npm install
npm run build
pm2 restart crispai
```

---

## Design System

| Token | Value | Usage |
|---|---|---|
| Background | `#0F172A` | Page background |
| Surface | `#1E293B` | Cards, drop zone |
| Border | `#334155` | Borders, dividers |
| CTA | `#22C55E` | Enhance button |
| Accent | `#00FFFF` | Neon glow, hover states |
| Text | `#F8FAFC` | Body text |
| Muted | `#94A3B8` | Labels, hints |
| Heading font | Space Grotesk | All headings |
| Body font | DM Sans | All body text |

---

## User Flow

```
┌─────────────────────────────────────┐
│  IDLE                               │
│  Hero + Drop zone + Feature grid    │
└──────────────┬──────────────────────┘
               │ user selects images
               ▼
┌─────────────────────────────────────┐
│  SELECTED                           │
│  Thumbnails + "Enhance X Images"    │
└──────────────┬──────────────────────┘
               │ user clicks Enhance
               ▼
┌─────────────────────────────────────┐
│  PROCESSING                         │
│  Shimmer skeletons + spinner CTA    │
└──────────────┬──────────────────────┘
               │ Gemini returns results
               ▼
┌─────────────────────────────────────┐
│  DONE                               │
│  Before/after slider + download     │
│  "Enhance More Images" to reset     │
└─────────────────────────────────────┘
```

---

## License

MIT - do whatever you want with it.

---

<div align="center">

Built with [Next.js](https://nextjs.org) - Powered by [Google Gemini](https://deepmind.google/technologies/gemini/)

</div>
