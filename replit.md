# MentorLMS - Educational Platform

## Overview
MentorLMS is a comprehensive educational platform designed for creating, sharing, and learning interactive courses. It integrates AI-powered content generation, gamification, and a robust course management system. The platform offers diverse learning experiences through multiple themes, aiming to revolutionize online education by providing engaging and personalized learning journeys.

## User Preferences
Preferred communication style: Simple, everyday language.

## Recent Changes
**August 18, 2025**: Successfully fixed flashcard and quiz generation with comprehensive practice block implementation
- Fixed: JSON parsing errors for flashcards and quiz generation by improving response cleanup
- Enhanced: All 8 practice blocks now generate properly with OpenAI integration
- Added: Complete server-side generation for Shadowing Practice, Dictation, and Rephrase Builder
- Implemented: Robust JSON parsing with markdown code block removal
- Result: All practice block types now generate successfully with configurable item counts (3, 5, 10, 15, 20)

**August 15, 2025**: Fixed Video CI Generator step transitions and automatic editing interface
- Fixed: All setProgress JavaScript runtime errors removed from Video CI Generator
- Fixed: Step transitions now work correctly - interface advances after generating prompts
- Enhanced: Automatic transition to editing step when all videos complete generation
- Added: Manual "Proceed to Editing" button for user control when videos are ready
- Result: Complete Video CI workflow now functions end-to-end with proper step progression

**August 13, 2025**: Successfully implemented complete profile picture upload system
- Feature: Direct file upload from computer for profile pictures (no suggested avatars)
- Implementation: Full object storage integration with Google Cloud Storage via Replit
- Database: Permanent avatar persistence with proper user synchronization
- Frontend: Real-time profile data updates and state management
- Result: Users can now upload photos directly from their computer, which display correctly and persist permanently across sessions
- Fixed: Database user creation conflicts, duplicate route handlers, and frontend state synchronization issues

**August 5, 2025**: Fixed critical user ID collision bug in authentication system
- Issue: Multiple users were being assigned the same hardcoded ID "123456", causing creator detection failures
- Root Cause: Demo/fallback authentication code used hardcoded user ID instead of generating unique IDs
- Resolution: Updated authentication logic to generate unique IDs using randomBytes for all user creation scenarios
- Impact: Users will now get proper unique IDs, fixing course ownership and authentication issues

**January 4, 2025**: Debugged and fixed application startup failure
- Issue: Port 5000 was already in use by leftover processes from previous runs
- Resolution: Killed existing tsx/node server processes and restarted the workflow
- Result: Application now starts successfully with all features working (database connection, routes, initialization)

## System Architecture

### Frontend
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand (global), React Query (server)
- **Routing**: Wouter
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Passport.js (local strategy, session-based)
- **File Uploads**: Multer

### Database Design
- **ORM**: Drizzle ORM (PostgreSQL dialect)
- **Schema Location**: `shared/schema.ts` and `shared/schema-simple.ts`
- **Migration Strategy**: Drizzle Kit

### Core Features
- **Course Management**: Multi-theme support (Standard, Galaxy, DNA, Pixel RPG, Language Learning), interactive lessons (text, quizzes, flashcards, code), progress tracking, hashtag-based discovery.
- **AI Content Generation**: Generates various content types (text, quizzes, flashcards, code, lessons) using multiple AI providers (OpenAI, Anthropic). Features a credit-based system.
- **Themed Learning Experiences**: Provides distinct visual and metaphorical learning environments.
- **Gamification**: Includes achievements, virtual currency (Mentor coins), and interactive games (memory matching, drag-drop, flashcard blitz, quiz duels).
- **Comprehensive AI Generators**: Advanced AI content generation for Comics (ChatGPT + DALL-E), Podcasts (OpenAI TTS), Video CI (Luma Labs AI, OpenAI TTS, DALL-E), and Picture Talk (DALL-E, OpenAI TTS). These generators include features like CEFR level alignment, educational focus, and interactive modes.
- **Content Blocks**: Supports a wide array of content blocks including Video CI, Podcast CI, Picture Talk, Text Content, File Upload, Comic Strip, Dialogue Simulator, Scenario Builder, Writing Prompt Pack, Cloze Generator, Speed Drill, Boss Battle, AI Image Flashcards, Interactive Diagram, Video Micro-Lesson, Case Study Kit, Debate Deck, Project Brief.

### UI/UX Decisions
- Consistent application of color schemes (e.g., emerald/teal/cyan for language learning theme).
- Professional 3-column layout for content editing with collapsible panels.
- Dynamic AI generator controls adapting to selected content types.
- Enhanced visual design for theme selection and content block organization.

### Deployment
- **Development**: Replit platform, Replit PostgreSQL, Vite HMR, port 5000.
- **Production**: Vite frontend build, ESBuild server bundle, static file serving with Express, environment variable-based database connection.

## External Dependencies

### Core Services
- **OpenAI API**: Primary AI content generation (GPT-3.5-turbo, GPT-4-turbo, GPT-4o, DALL-E for image generation, TTS for audio).
- **Anthropic Claude**: Fallback AI service (Claude-3-7-sonnet).
- **Stripe**: Payment processing.
- **PostgreSQL**: Primary database (Replit PostgreSQL or Neon).
- **Luma Labs AI**: Video generation for Video CI blocks.

### Development Tools
- **Replit Platform**: Development and hosting.
- **Drizzle Kit**: Database schema management.
- **ESBuild**: Production bundling.
- **ffmpeg**: Video processing and concatenation.

### UI Libraries
- **Radix UI**: Accessible component primitives.
- **Tailwind CSS**: Styling.
- **Lucide React**: Icons.
- **React Beautiful DND**: Drag and drop functionality.
```