# avizo Pulse - Health Monitoring Application

## Overview

avizo Pulse is a comprehensive real-time health monitoring application that displays multiparametric data from wearable devices. The application provides continuous monitoring of vital signs including glucose levels, heart rate, oxygen saturation, temperature, blood pressure, and motion data with advanced features like fall detection and intelligent triage alerts.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

- **Título Alignment Fix (Sept 2, 2025)**: Corrigido problema de alinhamento dos títulos das seções usando text-center simples no lugar de flexbox/grid que estava causando conflitos. Aplicado whitespace-nowrap no título "Postura Corporal" para manter em uma linha. Todos os títulos agora estão centralizados corretamente sem distorções no layout.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom theme configuration supporting both light and dark modes
- **State Management**: React Context API for global state with TanStack React Query for server state
- **Routing**: Wouter for client-side routing
- **Charts**: Recharts for data visualization and health parameter trending
- **Real-time Communication**: WebSocket integration for live health data streaming

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Pattern**: RESTful endpoints with WebSocket support for real-time data
- **Development Server**: Custom Vite integration for development mode
- **Session Management**: Express sessions with PostgreSQL session store

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL
- **Schema Management**: Drizzle Kit for migrations and schema management
- **In-Memory Storage**: MemStorage implementation for development/fallback scenarios

### Authentication and Authorization
- **Session-based Authentication**: Using connect-pg-simple for session persistence
- **User Management**: Basic user registration and login system
- **Security**: Password-based authentication with session cookies

### External Dependencies

#### Core Technologies
- **Database**: Neon PostgreSQL serverless database
- **ORM**: Drizzle ORM with Zod integration for schema validation
- **UI Components**: Radix UI primitives for accessible component foundation
- **Styling**: Tailwind CSS with PostCSS processing
- **Charts**: Recharts library for health data visualization
- **Date Handling**: date-fns for date formatting and manipulation

#### Development Tools
- **Build System**: Vite with React plugin and custom Replit integrations
- **TypeScript**: Full TypeScript support with strict configuration
- **Code Quality**: ESBuild for production bundling
- **Development Experience**: Hot module replacement and error overlay via Vite

#### Health Monitoring Features
- **Real-time Data Processing**: WebSocket-based streaming of sensor data
- **Intelligent Triage System**: Python-inspired alert system for health parameter monitoring
- **Fall Detection**: Accelerometer and gyroscope data analysis for fall detection
- **Multi-parameter Monitoring**: Support for glucose, heart rate, SpO2, temperature, and blood pressure
- **Motion Analysis**: Body position detection and movement tracking
- **Alert Management**: Configurable thresholds and notification system

#### Specialized Integrations
- **Medical Standards**: Preparation for HL7/FHIR integration (referenced in documentation)
- **Wearable Connectivity**: Bluetooth Low Energy support for device communication
- **Data Visualization**: Advanced charting for ECG interpretation and trend analysis
- **Mobile Optimization**: Responsive design optimized for mobile health monitoring

The application follows a modern full-stack architecture with emphasis on real-time health monitoring, medical-grade data handling, and user-friendly interfaces for continuous health parameter tracking.