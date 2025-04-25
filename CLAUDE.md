# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands
- `npm start`: Start development server (ng serve)
- `npm run build`: Build production version
- `npm run watch`: Build with watch mode
- `npm run test`: Run all tests
- `npm run test -- --include=src/app/path/to/file.spec.ts`: Run single test

## Code Style Guidelines
- Use Angular 18+ with Material components
- TypeScript configuration: strict mode disabled
- Naming: camelCase for variables/methods/properties, PascalCase for classes
- Path aliases: @common, @view, @app, @service, @pipe
- Two space indentation
- Class-based Angular services with dependency injection
- RxJS for async operations
- Error handling: Use AppService.handleError for HTTP errors
- Comment complex logic blocks and public API methods
- Type parameters when possible (though strict typing is disabled)