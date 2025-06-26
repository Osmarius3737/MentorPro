# Mentor - Educational Platform

## Overview

Mentor is a comprehensive educational platform built with Node.js, Express, React, and PostgreSQL. The platform allows users to create, manage, and consume educational content through courses and lessons. It features AI-powered content generation, multiple themes for different learning experiences, and a credit-based system for AI operations.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand for client-side state and TanStack Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for development and build processes

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database ORM**: Drizzle ORM
- **Authentication**: Passport.js with local strategy and session management
- **File Storage**: Local file system with multer for uploads

### Database Architecture
- **Database**: PostgreSQL (Replit-hosted)
- **ORM**: Drizzle ORM with schema-first approach
- **Migrations**: Drizzle Kit for database migrations
- **Connection**: Connection pooling with pg library

## Key Components

### Content Management System
- **Courses**: Support for multiple course types (standard, language-learning, pixel-rpg, galaxy, dna themes)
- **Lessons**: Rich content blocks with text, quizzes, flashcards, and interactive elements
- **Themes**: Multiple UI themes for different learning experiences (Standard, Galaxy, DNA, Pixel RPG)

### AI Integration
- **Primary Provider**: OpenAI (GPT-3.5-turbo, GPT-4-turbo, GPT-4)
- **Fallback Provider**: Anthropic Claude (claude-3-7-sonnet-20250219)
- **Content Types**: Text generation, quiz creation, flashcard generation, lesson content
- **Credit System**: Token-based pricing with credit deduction for AI operations

### Authentication & Authorization
- **Strategy**: Local username/password authentication
- **Session Management**: Express-session with PostgreSQL session store
- **User Roles**: Basic user role system with admin capabilities
- **Security**: Password hashing with scrypt, CSRF protection

### Theme System
- **Standard Theme**: Traditional educational interface
- **Galaxy Theme**: Space exploration themed learning experience
- **DNA Theme**: Molecular biology laboratory interface
- **Pixel RPG Theme**: Gaming-inspired educational adventure

## Data Flow

### User Authentication Flow
1. User submits credentials via login form
2. Passport.js validates credentials against database
3. Session created and stored in PostgreSQL
4. User context maintained throughout application

### Content Creation Flow
1. User creates course with metadata and theme selection
2. Lessons added to course with rich content blocks
3. AI integration available for content generation
4. Content stored in PostgreSQL with JSON structure

### AI Content Generation Flow
1. User requests AI content generation
2. Credit system checks user balance
3. Request sent to OpenAI (primary) or Anthropic (fallback)
4. Generated content processed and stored
5. Credits deducted from user account

## External Dependencies

### AI Services
- **OpenAI API**: Primary AI content generation
- **Anthropic API**: Fallback AI service
- **Configuration**: API keys managed via environment variables

### Payment Processing
- **Stripe**: Payment processing for course purchases and credit top-ups
- **Webhooks**: Stripe webhook handling for payment confirmations

### Database
- **Replit PostgreSQL**: Managed PostgreSQL instance
- **Environment Variables**: PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD

### File Storage
- **Local Storage**: File uploads stored in `/uploads` directory
- **Supported Formats**: PDF, APKG (Anki package files)

## Deployment Strategy

### Development Environment
- **Platform**: Replit with Node.js 20 runtime
- **Database**: Replit PostgreSQL module
- **Hot Reload**: Vite development server with HMR
- **Port Configuration**: Application runs on port 5000

### Production Build
- **Frontend**: Vite build process creates optimized static assets
- **Backend**: esbuild bundles server code for production
- **Static Serving**: Express serves built frontend assets
- **Process Management**: Single Node.js process handling both API and static files

### Database Management
- **Schema**: Managed through Drizzle ORM schema files
- **Migrations**: Drizzle Kit push for schema synchronization
- **Seeding**: Sample data creation scripts for development

## Changelog
- June 26, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.