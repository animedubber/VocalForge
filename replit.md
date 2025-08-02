# VoiceFX Studio

## Overview

VoiceFX Studio is a real-time voice effects application built with React and Express. The application provides live audio processing capabilities, allowing users to apply various effects to their voice input such as pitch shifting, reverb, robot effects, speed modulation, filtering, and custom voice models. Users can manage up to 500 voice models by copying and pasting voice model URLs. All audio processing happens client-side using the Web Audio API, providing low-latency real-time effects.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Radix UI primitives with shadcn/ui design system for consistent, accessible components
- **Styling**: Tailwind CSS with CSS custom properties for theming and dark mode support
- **State Management**: React hooks for local state, TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing

### Audio Processing Pipeline
- **Real-time Processing**: Web Audio API for low-latency audio manipulation
- **Effect Chain**: Modular audio effect system supporting multiple simultaneous effects including voice models
- **Voice Model Integration**: Support for up to 500 custom voice models with URL-based management
- **Audio Visualization**: Canvas-based waveform display and level meters
- **Device Management**: MediaDevices API for microphone selection and permissions

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **API Structure**: RESTful endpoints with `/api` prefix
- **Development Setup**: Hot module replacement with Vite integration
- **Error Handling**: Centralized error handling middleware with structured logging

### Data Layer
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle migrations for database version control
- **Storage Interface**: Abstracted storage layer with in-memory fallback for development
- **Voice Model Storage**: In-memory storage for voice model metadata (name, URL, selection state)

### Development Experience
- **Type Safety**: Full TypeScript coverage across client, server, and shared modules
- **Code Quality**: ESLint and TypeScript compiler checks
- **Hot Reload**: Vite HMR for instant development feedback
- **Path Aliases**: Organized imports with `@/` for client code and `@shared/` for shared utilities

### Build and Deployment
- **Production Build**: Vite for client bundling, esbuild for server compilation
- **Static Assets**: Client assets served from `/dist/public` in production
- **Environment**: Separate development and production configurations

## External Dependencies

### Core Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form with Zod validation
- **UI Framework**: Radix UI components, Tailwind CSS, class-variance-authority for styling variants
- **Audio Processing**: Native Web Audio API (no external audio libraries)
- **Database**: Neon Database (PostgreSQL), Drizzle ORM for database operations
- **Query Management**: TanStack React Query for server state synchronization

### Development Tools
- **Build Tools**: Vite (frontend), esbuild (backend), TypeScript compiler
- **Replit Integration**: Vite plugins for Replit development environment
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Utilities**: date-fns for date manipulation, nanoid for ID generation

### UI Components
- **Component Library**: Complete shadcn/ui component set including forms, dialogs, tooltips, and data display components
- **Icons**: Lucide React for consistent iconography
- **Carousel**: Embla Carousel for interactive content display
- **Command Interface**: cmdk for command palette functionality

The application is designed to run entirely in the browser for audio processing while maintaining a lightweight backend for potential future features like preset storage or user accounts.