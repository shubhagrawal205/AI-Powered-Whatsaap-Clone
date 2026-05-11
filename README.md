# WhatsApp Web Clone

A fully-featured WhatsApp Web clone built with React, TypeScript, Redux Toolkit, and Tailwind CSS. This project demonstrates best practices in modern frontend development with a focus on scalability, performance, and clean architecture. Includes AI-powered features using OpenAI APIs.

## Features

- **Real-time Messaging** - Simulated WebSocket-based messaging with status updates
- **Chat List** - Searchable sidebar with chat previews and unread counts
- **Message Status** - Sending, sent, delivered, and seen indicators
- **Dark/Light Theme** - System-aware theme with manual toggle
- **User Profile** - Editable status and profile view
- **Emoji Support** - Full emoji picker integration
- **Responsive Design** - Desktop-first with mobile considerations
- **Auto-scroll** - Smart scroll to latest messages

### AI Features

- **AI Chat Assistant** - Chat with an AI assistant powered by OpenAI GPT-4.1-mini
- **Smart Reply Suggestions** - Get AI-generated reply suggestions based on conversation context
- **Chat Summarization** - Summarize long conversations into key bullet points

## Tech Stack

### Frontend
- **React 18** - Functional components with Hooks
- **TypeScript** - Full type safety
- **Redux Toolkit** - Scalable state management with slices, selectors, and async thunks
- **Tailwind CSS** - Utility-first styling with custom WhatsApp theme
- **Vite** - Fast development and build tooling
- **date-fns** - Date formatting utilities
- **emoji-picker-react** - Emoji selection component

### Backend (AI Server)
- **Node.js + Express** - REST API server
- **OpenAI SDK** - GPT-4.1-mini integration
- **TypeScript** - Full type safety
- **express-rate-limit** - Rate limiting for API protection

## Architecture

### Folder Structure

```
├── src/                    # Frontend source
│   ├── components/         # Shared/reusable components
│   │   ├── ui/            # Base UI components (Button, Input, Avatar, Modal, etc.)
│   │   └── layout/        # Layout components (Sidebar, MainLayout)
│   ├── features/          # Feature-based modules
│   │   └── chat/         # Chat feature (ChatList, ChatWindow, MessageBubble)
│   ├── hooks/            # Custom React hooks
│   ├── store/            # Redux store configuration
│   │   └── slices/      # Redux slices (auth, chat, message, ui, ai)
│   ├── services/         # External services (WebSocket, AI API)
│   ├── utils/            # Utility functions
│   ├── types/            # TypeScript type definitions
│   └── styles/           # Global styles
│
└── server/                # Backend AI server
    └── src/
        ├── routes/       # API routes (ai.ts)
        ├── services/     # Business logic (aiService.ts)
        └── middleware/   # Validators, error handlers
```

### Key Design Decisions

1. **Feature-based Structure** - Code organized by feature domain for better scalability
2. **Normalized State** - Redux state uses normalized entities (byId, allIds) for efficient updates
3. **Custom Hooks** - Business logic extracted into reusable hooks
4. **Memoization** - Extensive use of React.memo, useMemo, and useCallback
5. **Lazy Loading** - Code splitting with React.lazy for optimal bundle size
6. **Type Safety** - Full TypeScript coverage for maintainability

### State Management

```
store/
├── index.ts           # Store configuration
├── hooks.ts           # Typed useDispatch and useSelector
└── slices/
    ├── authSlice.ts   # User authentication and profile
    ├── chatSlice.ts   # Chat list and active chat
    ├── messageSlice.ts # Messages with normalized structure
    ├── uiSlice.ts     # UI state (theme, modals, search)
    └── aiSlice.ts     # AI state (loading, suggestions, summary)
```

### Component Hierarchy

```
App
└── Provider (Redux)
    └── MainLayout
        ├── Sidebar
        │   ├── SidebarHeader (avatar, theme toggle, actions)
        │   ├── SearchBar
        │   ├── ChatList
        │   │   └── ChatItem (repeated)
        │   └── UserProfile (slide-over panel)
        └── ChatWindow
            ├── ChatHeader (contact info, typing indicator)
            ├── MessageList
            │   ├── DateSeparator
            │   └── MessageBubble (repeated)
            └── MessageInput (text, emoji picker, attachments)
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenAI API key (optional - mock mode available for demo)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd whatsapp-clone

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### Configuration

1. **Frontend** - Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. **Backend** - The server works out of the box with mock AI responses:
```bash
cp server/.env.example server/.env
# Mock mode is enabled by default (USE_MOCK_AI=true)
# To use real OpenAI API, set OPENAI_API_KEY and USE_MOCK_AI=false
```

### Running the Application

```bash
# Terminal 1: Start the backend server
cd server
npm run dev

# Terminal 2: Start the frontend
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:3001`.

### Available Scripts

**Frontend:**
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
npm run format   # Format code with Prettier
```

**Backend (in /server):**
```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm start        # Run production build
```

## Reusable Components

### UI Components

| Component | Description |
|-----------|-------------|
| `Button` | Configurable button with variants, sizes, loading state |
| `Input` | Text input with label, error, icons support |
| `Avatar` | User avatar with fallback, online indicator |
| `Modal` | Accessible modal with portal rendering |
| `Loader` | Loading spinner with size variants |
| `Skeleton` | Loading placeholder animations |
| `SuggestionChips` | Clickable AI-generated reply suggestions |
| `TypingIndicator` | Animated typing indicator for AI responses |
| `SummaryModal` | Modal displaying AI-generated chat summaries |

### Custom Hooks

| Hook | Description |
|------|-------------|
| `useDebounce` | Debounce values for search inputs |
| `useAutoScroll` | Auto-scroll to new messages |
| `useWebSocket` | WebSocket connection management |
| `useClickOutside` | Detect clicks outside element |
| `useLocalStorage` | Persist state to localStorage |

## Performance Optimizations

1. **React.memo** - All components wrapped to prevent unnecessary re-renders
2. **useMemo** - Computed values memoized (filtered chats, formatted dates)
3. **useCallback** - Event handlers memoized for stable references
4. **Code Splitting** - ChatWindow lazy loaded
5. **Normalized State** - O(1) entity lookups in Redux
6. **Virtual Scrolling Ready** - Architecture supports virtualization if needed

## Future Enhancements

- [x] AI Chat Assistant
- [x] Smart Reply Suggestions
- [x] Chat Summarization
- [ ] Backend integration with real WebSocket server
- [ ] User authentication (OAuth, JWT)
- [ ] Image/file sharing
- [ ] Voice messages
- [ ] Video calls
- [ ] End-to-end encryption
- [ ] Message reactions
- [ ] Group chat management
- [ ] Push notifications
- [ ] Message search
- [ ] Offline support (PWA)

## AI API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/chat` | POST | Conversational AI chat |
| `/api/ai/suggest-replies` | POST | Get 3 smart reply suggestions |
| `/api/ai/summarize` | POST | Summarize last 20 messages |

### Request Examples

**Chat with AI:**
```json
POST /api/ai/chat
{
  "message": "Hello, how are you?",
  "conversationHistory": []
}
```

**Get Reply Suggestions:**
```json
POST /api/ai/suggest-replies
{
  "messages": [
    { "content": "Hey, want to grab lunch?", "senderId": "user-2" }
  ],
  "currentUserId": "user-1"
}
```

**Summarize Chat:**
```json
POST /api/ai/summarize
{
  "messages": [
    { "content": "Meeting at 3pm", "senderId": "user-2", "timestamp": "..." },
    ...
  ]
}
```

## License

MIT
