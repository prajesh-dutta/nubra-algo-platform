# Contributing to Nubra Algorithmic Trading Platform

Thank you for your interest in contributing to the Nubra platform! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Git

### Development Setup
1. Fork the repository
2. Clone your fork: `git clone https://github.com/prajesh-dutta/nubra-platform.git`
3. Install dependencies: `npm install`
4. Set up environment variables: `cp .env.example .env`
5. Set up the database: `psql -d nubra_trading -f src/server/database/schema.sql`
6. Start development server: `npm run dev`

## 📋 Development Guidelines

### Code Style
- Use TypeScript for all new code
- Follow the existing code style and formatting
- Run `npm run lint` and `npm run format` before committing
- Write meaningful commit messages using conventional commits

### Testing
- Write tests for new features and bug fixes
- Ensure all tests pass: `npm test`
- Maintain test coverage above 80%
- Include both unit and integration tests

### Pull Request Process
1. Create a feature branch: `git checkout -b feature/your-feature-name`
2. Make your changes and add tests
3. Ensure all tests pass and code is properly formatted
4. Update documentation if needed
5. Submit a pull request with a clear description

### Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

## 🐛 Bug Reports

When filing a bug report, please include:
- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots if applicable

## 💡 Feature Requests

For feature requests, please provide:
- Clear description of the proposed feature
- Use case and business value
- Potential implementation approach
- Any relevant mockups or examples

## 📚 Documentation

- Update README.md for significant changes
- Add JSDoc comments for new functions and classes
- Update API documentation for endpoint changes
- Include examples in documentation

## 🔒 Security

- Never commit sensitive information (API keys, passwords, etc.)
- Report security vulnerabilities privately to security@nubra.io
- Follow security best practices in all contributions

## 📞 Getting Help

- Join our Discord community: [discord.gg/nubra](https://discord.gg/nubra)
- Check existing issues and discussions
- Ask questions in GitHub Discussions

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing to Nubra! 🚀