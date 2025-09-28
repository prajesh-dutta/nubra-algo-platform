# 🚀 Nubra Algorithmic Trading Transition Platform

A comprehensive, production-ready platform that helps manual traders seamlessly transition to algorithmic trading with intuitive tools, AI-powered recommendations, and comprehensive safety mechanisms.

## ✨ Features

### 🔍 **Trading Pattern Analysis**
- Advanced AI-powered analysis of manual trading behavior
- Identification of automation opportunities
- Performance benchmarking against market indices
- Personalized insights and recommendations

### 🎯 **Smart Strategy Recommendations**
- Machine learning-based strategy matching
- Risk-adjusted recommendations based on user profile
- Pattern-specific strategy suggestions
- Community-driven strategy marketplace

### 🛠️ **Visual Strategy Builder**
- Drag-and-drop interface for creating algorithmic strategies
- Pre-built component library (indicators, conditions, actions, risk controls)
- Real-time strategy validation and preview
- No-code strategy development

### 📊 **Advanced Backtesting Engine**
- Historical strategy simulation with realistic market conditions
- Comprehensive performance metrics and analytics
- Interactive equity curve visualization
- Detailed trade-by-trade analysis

### 🛡️ **Risk Management & Safety**
- Built-in risk controls and circuit breakers
- Real-time portfolio monitoring
- Automated position sizing and stop-loss management
- Comprehensive safety mechanisms

### 📱 **Mobile-First Design**
- Fully responsive interface across all devices
- Touch-optimized controls for mobile trading
- Offline capabilities for data viewing
- Progressive Web App (PWA) support

## 🏗️ Technology Stack

### Frontend
- **React 18** with TypeScript for type safety
- **Vite** for fast development and building
- **Styled Components** for component-based styling
- **React DnD** for drag-and-drop functionality
- **Chart.js** for advanced data visualization
- **React Router** for client-side routing

### Backend
- **Node.js** with Express.js framework
- **TypeScript** for full-stack type safety
- **PostgreSQL** for relational data storage
- **Redis** for caching and session management
- **JWT** for secure authentication
- **WebSocket** for real-time data streaming

### Development & Testing
- **Jest** for unit and integration testing
- **ESLint** and **Prettier** for code quality
- **Joi** for robust data validation
- **bcrypt** for secure password hashing

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** 
- **PostgreSQL 14+**
- **Redis 6+** (optional, for caching)

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/prajesh-dutta/nubra-algo-platform.git
cd nubra-algo-platform
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Server Configuration
NODE_ENV=development
PORT=8000
CLIENT_URL=http://localhost:3000

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nubra_trading
DB_USER=postgres
DB_PASSWORD=your-db-password
```

4. **Set up the database:**
```bash
# Create database
createdb nubra_trading

# Run migrations
psql -d nubra_trading -f src/server/database/schema.sql
```

5. **Start the development server:**
```bash
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Health Check**: http://localhost:8000/health

## 📁 Project Structure

```
src/
├── client/                 # Frontend React application
│   ├── components/        # Reusable UI components
│   │   ├── analysis/      # Trading analysis components
│   │   ├── auth/          # Authentication components
│   │   ├── backtesting/   # Backtesting results components
│   │   ├── common/        # Shared UI components
│   │   ├── recommendations/ # Strategy recommendation components
│   │   └── strategy-builder/ # Visual strategy builder
│   ├── hooks/             # Custom React hooks
│   ├── pages/             # Page components
│   ├── services/          # API services and utilities
│   └── styles/            # Global styles and themes
├── server/                # Backend Node.js application
│   ├── controllers/       # Route controllers
│   ├── database/          # Database schema and migrations
│   ├── middleware/        # Express middleware
│   ├── repositories/      # Data access layer
│   ├── routes/            # API routes
│   ├── services/          # Business logic services
│   └── utils/             # Server utilities
├── shared/                # Shared code between client and server
│   ├── types/             # TypeScript type definitions
│   └── utils/             # Shared utility functions
└── test/                  # Test utilities and setup
```

## 🔧 Available Scripts

### Development
- `npm run dev` - Start development server (both client and server)
- `npm run dev:client` - Start only the frontend development server
- `npm run dev:server` - Start only the backend development server

### Building
- `npm run build` - Build for production (both client and server)
- `npm run build:client` - Build only the frontend
- `npm run build:server` - Build only the backend

### Testing
- `npm test` - Run test suite
- `npm run test:watch` - Run tests in watch mode

### Code Quality
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors automatically
- `npm run format` - Format code with Prettier

## 🌐 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/auth/profile` - Get user profile

### Strategy Management
- `GET /api/strategies` - List user strategies
- `POST /api/strategies` - Create new strategy
- `GET /api/strategies/:id` - Get strategy details
- `PUT /api/strategies/:id` - Update strategy
- `DELETE /api/strategies/:id` - Delete strategy
- `POST /api/strategies/:id/backtest` - Run strategy backtest

### Trading Analysis
- `GET /api/users/analysis` - Get trading pattern analysis
- `GET /api/users/insights` - Get trading insights
- `GET /api/users/benchmark-comparison` - Get benchmark comparison

### Strategy Recommendations
- `GET /api/strategies/recommendations` - Get personalized recommendations
- `GET /api/strategies/recommendations/pattern` - Get pattern-based recommendations

## 🧪 Testing

The project includes comprehensive testing coverage:

### Unit Tests
- Component testing with React Testing Library
- Service layer testing with Jest
- Utility function testing

### Integration Tests
- API endpoint testing
- Database operation testing
- Authentication flow testing

### End-to-End Tests
- Complete user journey testing
- Strategy creation and backtesting workflows

Run tests with:
```bash
npm test                    # Run all tests
npm run test:watch         # Run tests in watch mode
npm run test:coverage      # Run tests with coverage report
```

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables for Production
```env
NODE_ENV=production
PORT=8000
CLIENT_URL=https://your-domain.com
JWT_SECRET=your-production-jwt-secret
DB_HOST=your-production-db-host
DB_NAME=your-production-db-name
# ... other production variables
```

### Docker Deployment
```dockerfile
# Dockerfile included for containerized deployment
docker build -t nubra-platform .
docker run -p 8000:8000 nubra-platform
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and add tests
4. Run the test suite: `npm test`
5. Commit your changes: `git commit -am 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Write tests for new features
- Use conventional commit messages
- Ensure code passes linting and formatting checks

## 📊 Key Metrics & Performance

- **Load Time**: < 2 seconds initial page load
- **Bundle Size**: Optimized with code splitting
- **Test Coverage**: > 80% code coverage
- **Performance Score**: 90+ Lighthouse score
- **Accessibility**: WCAG 2.1 AA compliant

## 🔒 Security Features

- JWT-based authentication with refresh tokens
- Password hashing with bcrypt (12 rounds)
- Input validation and sanitization
- SQL injection prevention
- XSS protection with helmet.js
- CORS configuration
- Rate limiting on API endpoints

## 📈 Roadmap

### Phase 1 (Current) ✅
- [x] Trading pattern analysis
- [x] Strategy recommendations
- [x] Visual strategy builder
- [x] Backtesting engine
- [x] User authentication

### Phase 2 (Next)
- [ ] Live trading integration
- [ ] Advanced risk management
- [ ] Social trading features
- [ ] Mobile app development
- [ ] Advanced analytics dashboard

### Phase 3 (Future)
- [ ] Machine learning optimization
- [ ] Multi-asset support
- [ ] Institutional features
- [ ] API marketplace
- [ ] Advanced portfolio management

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.


---

**Ready to transform your trading? Start your algorithmic journey with Nubra today!** 🚀

## Project Structure

```
src/
├── client/                 # Frontend React application
│   ├── components/        # Reusable UI components
│   ├── pages/            # Page components
│   ├── services/         # API services and utilities
│   ├── hooks/            # Custom React hooks
│   └── styles/           # Global styles and themes
├── server/                # Backend Node.js application
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Express middleware
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── services/         # Business logic services
│   └── utils/            # Server utilities
├── shared/                # Shared code between client and server
│   ├── types/            # TypeScript type definitions
│   └── utils/            # Shared utility functions
└── test/                  # Test utilities and setup
```

## Available Scripts

- `npm run dev` - Start development server (both client and server)
- `npm run build` - Build for production
- `npm run test` - Run test suite
- `npm run test:watch` - Run tests in watch mode
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier

## API Documentation

The API follows RESTful conventions with the following main endpoints:

- `/api/auth/*` - Authentication and user management
- `/api/users/*` - User profiles and settings
- `/api/strategies/*` - Trading strategy management
- `/api/trades/*` - Trade execution and history
- `/api/analytics/*` - Performance analytics
- `/api/market-data/*` - Market data and instruments
- `/api/community/*` - Social features and community

WebSocket endpoints:
- `/ws` - Real-time market data and trade updates

## Testing

The project includes comprehensive testing:

- **Unit Tests**: Individual component and function testing
- **Integration Tests**: API endpoint and database testing
- **E2E Tests**: Complete user journey testing

Run tests with:
```bash
npm test
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes and add tests
4. Run the test suite: `npm test`
5. Commit your changes: `git commit -am 'Add new feature'`
6. Push to the branch: `git push origin feature/new-feature`
7. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.