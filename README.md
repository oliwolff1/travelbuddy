# TravelBuddy - Restaurant Recommendation App

A Next.js application that provides personalized restaurant recommendations for travelers through a conversational AI interface powered by Claude.

![TravelBuddy](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss)

## Features

- 🤖 **AI-Powered Recommendations**: Uses Claude's web search capability to find restaurants
- 💬 **Conversational Interface**: Natural step-by-step conversation to collect preferences
- 🎨 **Beautiful UI**: Airbnb-inspired design with split-screen layout
- 📱 **Responsive**: Works seamlessly on desktop and mobile
- ⚡ **Fast**: In-memory caching reduces API calls and improves performance
- 🔒 **Secure**: API keys never exposed to client

## Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Anthropic API key ([Get one here](https://console.anthropic.com/settings/keys))

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd travelbuddy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=your_api_key_here
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Start a conversation**: The app will greet you and ask which city you're visiting
2. **Answer questions**: Provide your travel details through the conversational interface
   - City name
   - Trip duration
   - Cuisine preferences
   - Budget per meal
   - Dietary restrictions
   - Meal times
   - Atmosphere preference
3. **View results**: See 10 personalized restaurant recommendations
4. **Refine**: Provide feedback to get different recommendations

## Project Structure

```
travelbuddy/
├── app/                    # Next.js app directory
│   ├── api/chat/          # Chat API endpoint
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Main page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ChatInterface.tsx
│   ├── RestaurantGrid.tsx
│   └── ...
├── lib/                   # Core logic
│   ├── claudeApi.ts       # Claude API client
│   ├── searchParser.ts    # Result parser
│   ├── conversationManager.ts
│   ├── cache.ts
│   ├── types.ts
│   ├── constants.ts
│   └── utils.ts
├── public/                # Static assets
└── .env.example          # Environment template
```

## Configuration

### Tailwind Theme

The app uses an Airbnb-inspired color scheme:

- **Primary**: `#FF5A5F` (Coral/Pink)
- **Background**: `#FFFFFF` (White)
- **Text Primary**: `#222222` (Dark Gray)
- **Text Secondary**: `#717171` (Medium Gray)

Customize in `tailwind.config.ts`.

### Cache Settings

- **TTL**: 30 minutes (configurable in `lib/constants.ts`)
- **Type**: In-memory (per server instance)

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variable:
   - `ANTHROPIC_API_KEY`: Your API key
4. Deploy!

The app will be live at `your-project.vercel.app`.

### Build Locally

```bash
npm run build
npm start
```

## API Reference

### POST /api/chat

**Request Body:**

```json
{
  "messages": [
    {
      "role": "user" | "assistant",
      "content": "string",
      "timestamp": "ISO date string",
      "id": "string"
    }
  ],
  "preferences": {
    "city": "string?",
    "days": "number?",
    "cuisines": "string[]?",
    "budget": "string?",
    "dietary": "string[]?",
    "meals": "string[]?",
    "vibe": "string?"
  },
  "stage": "ConversationStage enum"
}
```

**Response:**

```json
{
  "message": "string",
  "restaurants": [
    {
      "name": "string",
      "cuisine": "string",
      "price": "string",
      "neighborhood": "string",
      "description": "string",
      "imageUrl": "string"
    }
  ],
  "stage": "ConversationStage enum",
  "error": "string?"
}
```

## Development

### Adding New Questions

Edit `lib/constants.ts`:

```typescript
export const QUESTIONS: Question[] = [
  // Add your question here
];
```

### Modifying Search Logic

Edit `lib/claudeApi.ts` to customize how searches are performed.

### Styling

All styles use Tailwind CSS. Customize:
- Colors: `tailwind.config.ts`
- Global styles: `app/globals.css`

## Troubleshooting

### API Key Error

```
API key not configured. Please set ANTHROPIC_API_KEY in environment variables.
```

**Solution**: Make sure you've created `.env.local` with your API key.

### Rate Limit Error

```
I've hit the search rate limit. Please wait a moment and try again.
```

**Solution**: Wait a few moments. The app has in-memory caching to reduce API calls.

### Build Errors

**Solution**: Delete `.next` and `node_modules`, then reinstall:

```bash
rm -rf .next node_modules
npm install
npm run build
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Open a Pull Request

## License

MIT

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [Claude](https://anthropic.com/)
- Design inspired by [Airbnb](https://airbnb.com/)
- Icons from [Emoji](https://emojipedia.org/)

## Support

For issues or questions:
- Open an issue on GitHub
- Check the [CLAUDE.md](./CLAUDE.md) file for architecture details

---

Made with ❤️ for travelers who love great food
