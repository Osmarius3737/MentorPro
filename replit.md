# MentorLMS - Educational Platform

## Overview

MentorLMS is a comprehensive educational platform that enables users to create, share, and learn from interactive courses. The platform features multiple themed learning experiences, AI-powered content generation, gamification elements, and a comprehensive course management system.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand for global state, React Query for server state
- **Routing**: Wouter for client-side routing
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Passport.js with local strategy and session-based auth
- **File Uploads**: Multer for handling file uploads
- **Payment Processing**: Stripe integration for course purchases and credits

### Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` and `shared/schema-simple.ts`
- **Migration Strategy**: Drizzle Kit for schema management
- **Connection**: Environment variable-based configuration with fallback handling

## Key Components

### Course Management System
- **Multi-theme Support**: Standard, Galaxy (space), DNA (molecular biology), and Pixel RPG themes
- **Interactive Lessons**: Rich content blocks including text, quizzes, flashcards, and code
- **Progress Tracking**: User enrollment and lesson completion tracking
- **Course Discovery**: Hashtag-based exploration and categorization

### AI Content Generation
- **Multiple Providers**: OpenAI GPT models with Anthropic Claude fallback
- **Content Types**: Text, quizzes, flashcards, code examples, and complete lessons
- **Credit System**: Token-based pricing model for AI operations
- **Quality Control**: Content analysis and difficulty assessment

### Themed Learning Experiences
- **Standard Theme**: Traditional educational format with clean, professional design
- **Galaxy Theme**: Space exploration metaphor with missions and discoveries
- **DNA Theme**: Molecular biology focus with lab experiments and genome analysis
- **Pixel RPG Theme**: Gamified learning with heroes, quests, and XP rewards
- **Language Learning Theme**: Interactive language immersion with cultural context, conversation practice, and proficiency tracking

### Gamification Features
- **Achievement System**: User accomplishments and progress badges
- **Virtual Currency**: Mentor coins for course purchases and AI credits
- **Interactive Games**: Memory matching, drag-drop, flashcard blitz, and quiz duels

## Data Flow

### Course Creation Flow
1. User creates course with basic information and theme selection
2. Lessons are added with rich content blocks
3. AI assistance available for content generation and enhancement
4. Course published and becomes discoverable through hashtags

### Learning Flow
1. Users discover courses through homepage or hashtag exploration
2. Course enrollment creates tracking record
3. Lesson progress tracked with completion percentages
4. Achievements unlocked based on learning milestones

### AI Generation Flow
1. User requests content generation with specific parameters
2. Credit system validates user balance and calculates costs
3. Content generated using OpenAI/Anthropic APIs
4. Generated content stored and credits deducted
5. Transaction logged for audit purposes

## External Dependencies

### Core Services
- **OpenAI API**: Primary AI content generation (GPT-3.5-turbo, GPT-4-turbo, GPT-4o)
- **Anthropic Claude**: Fallback AI service (Claude-3-7-sonnet)
- **Stripe**: Payment processing for courses and credit purchases
- **PostgreSQL**: Primary database (Replit PostgreSQL or Neon)

### Development Tools
- **Replit Platform**: Development and hosting environment
- **Drizzle Kit**: Database schema management and migrations
- **ESBuild**: Production build bundling

### UI Libraries
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Icon library
- **React Beautiful DND**: Drag and drop functionality

## Deployment Strategy

### Development Environment
- **Platform**: Replit with automatic environment setup
- **Database**: Replit PostgreSQL with automatic connection
- **Hot Reload**: Vite development server with HMR
- **Port Configuration**: Server runs on port 5000

### Production Deployment
- **Build Process**: Vite frontend build + ESBuild server bundle
- **Asset Serving**: Static file serving with Express
- **Database**: Environment variable-based connection
- **Process Management**: PM2 or similar for production

### Environment Configuration
- **Database**: Automatic Replit PostgreSQL or manual connection string
- **API Keys**: OpenAI, Anthropic, and Stripe keys via environment variables
- **Session Management**: Memory store for development, database sessions for production

## Recent Changes
- **July 17, 2025**: Successfully implemented language-based course filtering system - fixed language association issue where Persian course was showing as "English instruction" instead of Persian, added languageId field to course API responses, implemented language filter dropdowns in both CourseManagement and HashtagExplore pages with flag icons and proper language names, courses now properly connect to languages table with correct language identification, Persian language fully supported with RTL direction and Iranian flag.
- **July 16, 2025**: Successfully implemented comprehensive language progress tracking system with LingQ-style word management and integrated it into the main dashboard - completed database schema with UserLanguageProgress and LingqWords tables, created full API endpoints for language progress operations, built responsive LanguageProgressDashboard component with multi-tab interface (Overview, Progress, Vocabulary, Languages), implemented user language learning statistics, vocabulary management with status tracking (new/learning/known), and language discovery features. Fixed database schema alignment issues and unified the dashboard by integrating language progress as a dedicated tab in the main dashboard at /dashboard, providing users with a single comprehensive learning hub.
- **July 12, 2025**: Fixed deployment issues with comprehensive server startup improvements - added health check endpoints that respond without database dependencies, moved database initialization after server startup, implemented graceful error handling to prevent server crashes, and added proper DATABASE_URL environment variable handling. Server now successfully starts and responds to requests even when database connection fails, ensuring deployment stability.
- **June 29, 2025**: Implemented working AI generators for flashcards, quizzes, and text content with OpenAI GPT-4o integration
- **June 29, 2025**: Added functional preview modal for lesson content with proper formatting for different content types
- **June 29, 2025**: Enhanced lesson content area to properly display flashcards, quiz questions, and text with visual previews
- **June 29, 2025**: Created loading states and error handling for AI content generation with visual feedback
- **June 29, 2025**: Added content type selector to AI Generator allowing users to choose from all Input and Practice Blocks
- **June 29, 2025**: Updated AI Generator interface to dynamically adapt based on selected content type
- **June 29, 2025**: Enhanced content generation workflow to automatically add generated content as lesson blocks
- **June 29, 2025**: Implemented smart AI parameter controls (flashcard count, question count) based on content type selection
- **June 29, 2025**: Removed Character Monologue block and added Text Content and File Upload blocks to Input Blocks
- **June 29, 2025**: Added functionality for text content creation with editable textarea in lesson content area
- **June 29, 2025**: Implemented file upload block supporting PDF, DOC, TXT and other document formats
- **June 29, 2025**: Made content blocks clickable to add them directly to the lesson with visual feedback
- **June 29, 2025**: Enhanced lesson content area to display added blocks with numbered sequence and edit controls
- **June 29, 2025**: Updated Input Blocks (6): Video CI, Story Reader, Podcast CI, Picture Talk, Text Content, File Upload
- **June 29, 2025**: Applied emerald/teal/cyan color scheme throughout AI Generator and Content Library panels
- **June 29, 2025**: Updated content block selection states to use emerald theme colors for consistency
- **June 29, 2025**: Maintained professional 3-column layout while adapting to language learning context
- **June 29, 2025**: Aligned with CI (Comprehensible Input) methodology for language acquisition
- **June 29, 2025**: Added delete functionality for content blocks with trash icon in lesson content area
- **June 29, 2025**: Implemented language selection for AI-generated content (12 languages: English, Spanish, French, German, Italian, Portuguese, Polish, Russian, Chinese, Japanese, Korean, Arabic)
- **June 29, 2025**: Enhanced server-side AI generation to support language-specific prompts and content creation
- **June 29, 2025**: Made Input Blocks fully functional with proper UI components for Video CI, Story Reader, Podcast CI, and Picture Talk
- **June 29, 2025**: Added comprehensible input-focused interfaces for all Input Block types with appropriate controls and placeholders
- **June 29, 2025**: Added Comic Strip content block to Input Blocks with interactive panel-based interface
- **June 29, 2025**: Implemented comic creation tools with 4-panel grid layout, style selection (cartoon, manga, realistic, minimalist), and theme options
- **June 29, 2025**: Added comic preview functionality showing visual storytelling format with speech bubbles and sequential narrative
- **June 29, 2025**: Enhanced Content Library with Comic Strip option featuring purple theme colors and Layers icon for visual consistency
- **June 30, 2025**: Added advanced comic generation settings to AI Generator (art style, panel layout, color theme)
- **June 30, 2025**: Integrated ChatGPT + DALL-E pipeline for automated comic creation: ChatGPT generates scenarios and dialogue, DALL-E creates visual artwork
- **June 30, 2025**: Enhanced comic display to show AI-generated images with educational scenarios and character dialogue
- **June 30, 2025**: Added comic style options (cartoon, manga, realistic, minimalist, pixel-art, watercolor) and layout options (2x2, 4 horizontal, 3-panel, 6-panel)
- **June 30, 2025**: Implemented color theme selection (colorful, monochrome, sepia, neon, pastel, dark) for comic generation
- **June 30, 2025**: Fixed comic generation JSON parsing errors by adding markdown cleanup and response_format enforcement
- **June 30, 2025**: Updated comic display to show professional AI placeholders instead of "Generating image..." text
- **June 30, 2025**: Implemented full DALL-E image generation for all comic panels (complete comics with AI-generated artwork for every panel)
- **June 30, 2025**: Enhanced comic generation to create images for all 4 panels instead of just the first one
- **June 30, 2025**: Added bulk lesson deletion functionality to Language Learning Course Editor with checkbox selection, select all/deselect all, and parallel deletion processing
- **July 4, 2025**: Fixed lesson editing bug where content blocks weren't loading when editing existing lessons - added API fetch to load complete lesson data including comic content blocks
- **July 5, 2025**: Fixed expired DALL-E image issue for comic strips - added error handling for broken image URLs and "Regenerate Images" functionality to create fresh comic artwork
- **July 6, 2025**: Implemented permanent image storage system - DALL-E images are now downloaded and saved to local filesystem with database tracking, eliminating image expiration issues forever
- **July 6, 2025**: Fixed lesson editing bug - lesson editor now correctly updates existing lessons instead of creating duplicate lessons when editing
- **July 6, 2025**: Removed Story Reader and File Upload blocks from content library and lesson editor interface at user request
- **July 6, 2025**: Updated "Open Course" button to redirect to course preview site instead of course editor for better user experience
- **July 6, 2025**: Created specialized course preview pages for language learning and standard courses with theme-appropriate designs and features
- **July 6, 2025**: Built comprehensive LanguageLessonPreview component from scratch with emerald/teal theme, interactive comic strip display, and proper lesson navigation
- **July 7, 2025**: Implemented comprehensive CI (Comprehensible Input) Podcast AI content generator for language course lesson editor with full server-side generation, advanced UI controls, and specialized preview functionality
- **July 7, 2025**: Added OpenAI Text-to-Speech audio generation functionality to CI Podcast generator with permanent audio file storage, HTML5 audio player integration, and both lesson editor and preview audio playback support
- **July 7, 2025**: Implemented multilingual voice selection system with language-specific voice mapping (12 languages) and manual voice override options (alloy, echo, fable, onyx, nova, shimmer) for enhanced podcast audio generation
- **July 7, 2025**: Enhanced comic strip generator with interactive educational modes (story, quiz, vocabulary, fill-blank, pronunciation, translation) and educational focus options (vocabulary, grammar, culture, pronunciation, conversation, idioms)
- **July 7, 2025**: Added comprehensive interactive comic preview features with vocabulary highlighting, translation reveals, quiz questions, fill-in-the-blank exercises, and pronunciation practice buttons
- **July 7, 2025**: Implemented enhanced comic generation prompts with specific educational objectives, key vocabulary extraction, and panel-specific interaction hints for improved language learning outcomes
- **July 7, 2025**: Implemented comprehensive Video CI (Comprehensible Input) content generator with full AI integration, avatar-based video script generation, scene context creation, and i+1 vocabulary control following Stephen Krashen's methodology
- **July 7, 2025**: Added Video CI interface with advanced controls for CEFR levels (A1-C2), scene settings (kitchen, café, office, etc.), avatar styles (realistic, cartoon, minimalist), duration control (60s-3min), and grammar focus options
- **July 7, 2025**: Created complete Video CI preview functionality with video player interface, script display, learning objectives, vocabulary highlighting, and educational interaction features for lesson preview pages
- **July 7, 2025**: Enhanced server-side Video CI generation using OpenAI GPT-4o with specialized prompts for comprehensible input methodology, natural repetition patterns, visual context descriptions, and educational goal setting
- **July 7, 2025**: Implemented automatic Video CI content generation - when users add a Video CI block, comprehensive content is automatically created including script, vocabulary, learning objectives, and visual descriptions without requiring manual AI generator usage
- **July 7, 2025**: Enhanced Video CI auto-generation with OpenAI TTS integration - automatically generates voice audio for Video CI scripts using multilingual text-to-speech with language-specific voice mapping and audio player integration in both lesson editor and preview pages
- **July 7, 2025**: Implemented comprehensive DALL-E visual generation for Video CI content - automatically creates supporting educational images including scene context visuals and vocabulary illustrations, with up to 3 AI-generated images per Video CI block displayed in both lesson editor and preview modes
- **July 9, 2025**: Integrated Luma Labs AI for actual video generation in Video CI blocks - users can now create real AI-generated videos instead of just text scripts, with status polling and complete video playback functionality
- **July 9, 2025**: Completed full rebuild of Video CI system with comprehensive component architecture - created VideoCIContentBlock, VideoGeneratorModal, and integrated Luma Labs API for real video generation with proper status tracking and error handling
- **July 9, 2025**: Fixed Luma Labs API integration - corrected model parameter from "dream-machine-1.0" to "ray-1-6" based on API requirements, resolving video generation failures
- **July 9, 2025**: Resolved React infinite loop error in VideoCIContentBlock component - fixed useEffect dependency array causing maximum update depth exceeded error
- **July 9, 2025**: Successfully completed full Video CI integration with Luma Labs - video generation now working end-to-end with proper status polling and video display
- **July 9, 2025**: Fixed server-side response mapping for Luma Labs video status API - correctly mapping video URLs from statusResult.assets.video to resolve frontend display issues
- **July 9, 2025**: Fixed German course theme issue - updated course lessonTheme from "standard" to "language-learning" to display proper language learning interface
- **July 10, 2025**: Fixed course creation theme assignment bug - resolved issue where Language Learning theme selection wasn't properly saved during course creation, now correctly saves and displays language-learning themed editor
- **July 10, 2025**: Completed comprehensive Video CI generator rebuild with enhanced workflow following Comprehensible Input methodology from Polish documentation - implemented multi-step process with project setup, scene management, AI prompt optimization, Luma Labs video generation, and final video concatenation
- **July 10, 2025**: Added manual status refresh functionality to Video CI generator - users can now manually check video generation status when polling gets stuck, with improved error handling and status updates
- **July 10, 2025**: Enhanced video concatenation logic with proper completion validation - "Create Final Video" button now properly validates all scenes are completed before allowing concatenation, shows waiting status for incomplete scenes
- **July 10, 2025**: Fixed critical video generation quality issue - created dedicated "/ai/generate-video-exact" endpoint that uses exact user prompts instead of generating generic content, ensuring generated videos match the specific dialogue and visual context provided by users
- **July 10, 2025**: Enhanced AI prompt generation system with strict instructions to use exact user dialogue and visual context instead of creating generic classroom scenarios, improved temperature settings for more precise output
- **July 10, 2025**: Fixed video not being saved to lessons issue - added automatic saving when final video is completed, comprehensive video data now automatically added to lesson content blocks with auto-close functionality after successful generation
- **July 10, 2025**: Implemented AI prompt assistance for Video CI scene generation - added "AI Suggest" buttons for dialogue and visual context fields that use OpenAI GPT-4o to generate contextually appropriate content based on project parameters, CEFR level, and comprehensible input methodology
- **July 10, 2025**: CRITICAL FIX - Resolved video concatenation and audio synchronization issues: implemented proper ffmpeg-based video concatenation to merge multiple scenes into single video file, added synchronized TTS audio integration, enhanced VideoCIContentBlock to properly display comprehensive video data with finalVideoUrl support and separate audio player controls
- **July 10, 2025**: Added ffmpeg system dependency for video processing and created proper video storage infrastructure with uploads/videos, uploads/temp, and uploads/audio directories for handling video concatenation workflow
- **July 10, 2025**: FINAL FIX - Completely resolved Video CI concatenation system: fixed ES modules import issue (require → import), added proper static file serving for videos with correct MIME types (video/mp4), implemented comprehensive error handling and logging, video concatenation now works end-to-end with proper ffmpeg re-encoding and synchronized TTS audio overlay
- **July 10, 2025**: Enhanced automatic audio synchronization - implemented scene-by-scene TTS generation with precise timing alignment, each scene's dialogue is converted to TTS individually and synchronized with video timing using ffmpeg complex filters, ensuring perfect audio-video synchronization across all concatenated scenes with automated cleanup of temporary audio files
- **July 10, 2025**: Unified video and audio system - eliminated separate audio player interface, TTS audio is now embedded directly into the video file during concatenation process, creating single unified media file with synchronized narration, improved user experience with single video player instead of video + audio controls
- **July 11, 2025**: Completed comprehensive Picture Talk AI generator integration - implemented full PictureTalkContentBlock component with interactive image-based conversation system, multiple interaction modes (describe, Q&A, story, free-talk), CEFR level alignment, and educational focus areas
- **July 11, 2025**: Enhanced Picture Talk with AI conversation system - integrated OpenAI GPT-4o for dynamic image analysis and conversational AI, implemented TTS audio generation with multilingual voice mapping, and conversation history tracking for comprehensive language learning
- **July 11, 2025**: Integrated Picture Talk into LanguageLessonEditor - added Picture Talk content block rendering with PictureTalkContentBlock component, AI generator controls with interaction modes and CEFR settings, and proper content block management with editing and deletion capabilities
- **July 11, 2025**: Completed Picture Talk API infrastructure - implemented image upload handling, AI conversation endpoints (/api/ai/start-picture-talk, /api/ai/continue-picture-talk), audio generation with OpenAI TTS, and comprehensive error handling for robust language learning experience
- **July 11, 2025**: Enhanced Picture Talk with automatic AI image generation - implemented DALL-E integration for generating educational images directly from text prompts, added AI image generation controls to PictureTalkContentBlock component, and integrated Picture Talk into main AI generator workflow with comprehensive prompt-to-image automation
- **July 11, 2025**: Fixed Picture Talk display issues in lesson preview - enhanced LanguageLessonPreview component to properly render generated images, conversation history, and interactive content instead of placeholder placeholders
- **July 11, 2025**: Fixed Video preview runtime error - added missing Video icon import to LanguageLessonPreview component resolving "Can't find variable: Video" error when clicking on video previews
- **July 11, 2025**: Fixed Video CI content display in lesson preview - updated LanguageLessonPreview to properly handle comprehensive video format with finalVideoUrl, scenes display, and correct video content rendering instead of showing placeholder
- **July 11, 2025**: Fixed video caching issue where different video content blocks showed same video - added cache-busting parameters and unique video keys to ensure each video block displays its own unique content
- **July 11, 2025**: Consolidated Video CI generators - removed duplicate simple Video CI generator and unified all Video CI creation to use only the comprehensive multi-step generator for consistent user experience
- **July 11, 2025**: Consolidated Video CI generators - removed duplicate Video CI generator from AI sidebar, now only uses the comprehensive VideoCIComprehensiveGenerator for all Video CI creation to ensure consistent workflow and feature set
- **June 29, 2025**: Removed Character Monologue block and added Text Content and File Upload blocks to Input Blocks
- **June 29, 2025**: Added functionality for text content creation with editable textarea in lesson content area
- **June 29, 2025**: Implemented file upload block supporting PDF, DOC, TXT and other document formats
- **June 29, 2025**: Made content blocks clickable to add them directly to the lesson with visual feedback
- **June 29, 2025**: Enhanced lesson content area to display added blocks with numbered sequence and edit controls
- **June 29, 2025**: Updated Input Blocks (6): Video CI, Story Reader, Podcast CI, Picture Talk, Text Content, File Upload
- **June 29, 2025**: Applied emerald/teal/cyan color scheme throughout AI Generator and Content Library panels
- **June 29, 2025**: Updated content block selection states to use emerald theme colors for consistency
- **June 29, 2025**: Maintained professional 3-column layout while adapting to language learning context
- **June 29, 2025**: Aligned with CI (Comprehensible Input) methodology for language acquisition
- **June 27, 2025**: Changed language learning theme colors from rose/orange/amber to green/teal/cyan gradients
- **June 27, 2025**: Updated Persian course to use 'language-learning' theme with beautiful green cultural interface
- **June 27, 2025**: Added LanguageLearningCourseEditor to CourseEditor.tsx theme switching logic
- **June 27, 2025**: Created unique language learning themed visual design for course and lesson editors
- **June 27, 2025**: Enhanced LanguageLearningCourseEditor with green-themed interface featuring cultural elements
- **June 27, 2025**: Updated AnalogicalLanguageLessonEditor with matching green themed header and design consistency
- **June 26, 2025**: Enhanced AI lesson editor with comprehensive advanced options
- **June 26, 2025**: Added Persian language support to all Language Learning course creator components
  - Added 10-language support (English, Spanish, French, German, Italian, Polish, Portuguese, Russian, Chinese, Japanese)
  - Implemented writing style controls (educational, conversational, academic, simple, engaging, professional)
  - Added content tone settings (neutral, friendly, formal, enthusiastic, encouraging)
  - Created content-specific controls (flashcard count 3-20, quiz question count 3-15)
  - Enhanced server-side prompt generation utilizing all advanced parameters
  - Added collapsible AI assistant sidebar with smart feedback mode
  - Integrated dynamic preview panel with tab switching (preview/raw/suggestion)
  - Created dedicated AdvancedCourseCreator component separate from lesson editor
  - Added Language Learning theme with specialized options (target language, native language, proficiency levels, focus areas)
  - Fixed course creation routing to use proper course creator instead of lesson editor
  - Enhanced theme selection with improved visual design and 5-theme support
  - Added contextual AI suggestions based on selected theme
  - **Expanded lesson editor with 12 new AI-powered content types:**
    - **Active Production & Role-Play**: Dialogue Simulator, Scenario Builder, Writing Prompt Pack
    - **Retrieval & Mastery Games**: Cloze Generator, Speed Drill, Boss Battle
    - **Visual & Multimedia**: AI Image Flashcards, Interactive Diagram, Video Micro-Lesson
    - **Higher-Order Thinking**: Case Study Kit, Debate Deck, Project Brief
  - Organized content blocks by category with improved visual design and descriptions
  - Enhanced AI pricing model to support all 16 content types with accurate token estimates
  - Added comprehensive prompt templates for each new content type with specific formatting requirements
  - **United Content Block Library with AI Generator**: Created seamless workflow where users select content type directly from categorized library and immediately generate content with AI assistant - no more switching between separate tools
  - **Enhanced Content Block Categories**: Added collapsible category headers with content counts, quick-start buttons for rapid content generation, and improved visual organization with hover effects and selection states
  - **Practical Usability Improvements**: Added selected content type indicators, smart placeholders for each content type, and streamlined the interface to make content creation more intuitive and efficient
  - **Three-Column Layout Implementation**: Restructured lesson editor with collapsible AI generator on left, main lesson content in center, and content block library on right for optimal workflow organization
  - **Collapsible Panel System**: Added collapse/expand functionality for both AI generator and content library panels with smooth transitions and intuitive controls to maximize screen real estate
  - **Enhanced Space Management**: Implemented flexible layout system where panels can be collapsed to narrow widths (12px) while maintaining full functionality when expanded, improving usability on different screen sizes
  - **Dynamic Content-Specific AI Options**: Added intelligent AI generator controls that adapt based on selected content type - flashcard count for flashcards (3-20), question count for quizzes (3-15), text length and writing style for text content, complexity levels for advanced content types
  - **Advanced AI Configuration Panel**: Created collapsible advanced options section with language selection (10 languages), creativity slider, auto-formatting toggles, and visual enhancements controls
  - **Cost Estimation Display**: Added real-time cost estimation showing AI Coins required for content generation based on selected content type and model
  - **Enhanced Content Generation**: Fixed JSON parsing issues for flashcards and quiz generation, improved prompts for better structured output, and added field mapping for compatibility

## Changelog
- June 26, 2025. Initial setup and advanced AI enhancements

## User Preferences

Preferred communication style: Simple, everyday language.