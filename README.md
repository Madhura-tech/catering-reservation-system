# Catering Reservation and Ordering System

A complete web-based catering system built with HTML, CSS, JavaScript, and Firebase, featuring user authentication, product management, cart functionality, and order processing.

## 🎯 Project Overview

This system allows users to browse and order from a traditional Indian catering service, while providing administrators with tools to manage products and orders. The project emphasizes promoting traditional Indian culture through authentic cuisine offerings.

## 🏗️ System Architecture

### Frontend
- **HTML5**: Semantic structure with responsive design
- **CSS3**: Modern styling with mobile-first approach
- **JavaScript (ES6+)**: Modular architecture with async/await

### Backend
- **Firebase Authentication**: Secure user management
- **Cloud Firestore**: NoSQL database for real-time data
- **Firebase Hosting**: Scalable web hosting

## 📋 Features

### User Modules
- ✅ **Register & Login**: Secure authentication system
- ✅ **View Products**: Browse catering menu with categories
- ✅ **Add to Cart**: Shopping cart with quantity management
- ✅ **Place Orders**: Secure order placement with validation
- ✅ **My Orders**: Order history and status tracking
- ✅ **My Profile**: User profile management

### Admin Modules
- ✅ **Register & Login**: Admin authentication
- ✅ **Upload Product Details**: Add/manage menu items
- ✅ **View Orders**: Monitor all customer orders
- ✅ **Order Management**: Update order status
- ✅ **System Logs**: View application logs
- ✅ **Export Data**: Download orders as CSV

## 🛠️ Technical Implementation

### Modular Code Structure
```
catering-system/
├── index.html              # Main application entry
├── css/
│   └── style.css          # Responsive styling
├── js/
│   ├── firebase-config.js # Firebase configuration
│   ├── logger.js          # Logging system
│   ├── auth.js            # Authentication module
│   ├── products.js        # Product management
│   ├── cart.js            # Shopping cart
│   ├── orders.js          # Order processing
│   └── app.js             # Main application controller
└── README.md              # Documentation
```

### Security Features
- Firebase Authentication with role-based access
- Input validation and sanitization
- Secure API calls with error handling
- XSS protection through proper DOM manipulation

### Performance Optimizations
- Lazy loading of images
- Efficient DOM updates
- Local storage for cart persistence
- Optimized Firebase queries

## 🚀 Setup Instructions

### Prerequisites
- Modern web browser
- Firebase account
- Text editor/IDE

### Installation Steps

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd catering-system
   ```

2. **Firebase Setup**
   - Create Firebase project at https://console.firebase.google.com
   - Enable Authentication (Email/Password)
   - Create Firestore database
   - Copy configuration to `js/firebase-config.js`

3. **Firebase Configuration**
   ```javascript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789",
     appId: "your-app-id"
   };
   ```

4. **Firestore Rules**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /products/{productId} {
         allow read: if true;
         allow write: if request.auth != null;
       }
       match /orders/{orderId} {
         allow read, write: if request.auth != null;
       }
       match /logs/{logId} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

5. **Run Application**
   - Open `index.html` in web browser
   - Or use local server: `python -m http.server 8000`

## 📊 Database Schema

### Users Collection
```javascript
{
  uid: "user-id",
  name: "User Name",
  email: "user@example.com",
  phone: "+91-9876543210",
  role: "user|admin",
  createdAt: timestamp
}
```

### Products Collection
```javascript
{
  id: "product-id",
  name: "Product Name",
  description: "Product description",
  price: 299,
  image: "image-url",
  category: "main-course",
  createdAt: timestamp,
  createdBy: "admin-uid"
}
```

### Orders Collection
```javascript
{
  id: "order-id",
  userId: "user-id",
  userEmail: "user@example.com",
  userName: "User Name",
  items: [
    {
      id: "product-id",
      name: "Product Name",
      price: 299,
      quantity: 2
    }
  ],
  total: 598,
  status: "pending|confirmed|delivered",
  createdAt: timestamp
}
```

## 🧪 Testing

### Manual Test Cases

#### Authentication Tests
- ✅ User registration with valid data
- ✅ User login with correct credentials
- ✅ Admin login with admin role
- ✅ Logout functionality
- ❌ Login with invalid credentials
- ❌ Registration with existing email

#### Product Management Tests
- ✅ View products as user
- ✅ Add product as admin
- ✅ Delete product as admin
- ❌ Add product as regular user
- ❌ Delete product as regular user

#### Cart & Orders Tests
- ✅ Add items to cart
- ✅ Update cart quantities
- ✅ Remove items from cart
- ✅ Place order with valid cart
- ✅ View order history
- ❌ Place order with empty cart
- ❌ Place order without login

### Automated Testing
```javascript
// Example test structure
describe('Authentication', () => {
  test('should register new user', async () => {
    // Test implementation
  });
  
  test('should login existing user', async () => {
    // Test implementation
  });
});
```

## 📝 Logging System

### Log Levels
- **INFO**: General application events
- **WARN**: Warning conditions
- **ERROR**: Error conditions

### Log Storage
- Browser console for development
- Local storage for persistence
- Firebase Firestore for admin access

### Example Logs
```javascript
{
  timestamp: "2024-01-15T10:30:00.000Z",
  level: "INFO",
  action: "USER_LOGIN",
  data: { email: "user@example.com", role: "user" },
  user: "user@example.com"
}
```

## 🔧 Configuration

### Environment Variables
```javascript
// Development
const config = {
  environment: 'development',
  logLevel: 'INFO',
  enableAnalytics: false
};

// Production
const config = {
  environment: 'production',
  logLevel: 'ERROR',
  enableAnalytics: true
};
```

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Mobile Optimizations
- Touch-friendly buttons
- Optimized navigation
- Compressed images
- Simplified layouts

## 🚀 Deployment

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### GitHub Pages
1. Push code to GitHub repository
2. Enable GitHub Pages in repository settings
3. Select source branch (main/master)

## 🔒 Security Considerations

### Data Protection
- Input validation on all forms
- Sanitization of user inputs
- Secure Firebase rules
- HTTPS enforcement

### Authentication Security
- Strong password requirements
- Role-based access control
- Session management
- Logout on inactivity

## 📈 Performance Metrics

### Load Time Targets
- First Contentful Paint: < 2s
- Time to Interactive: < 3s
- Largest Contentful Paint: < 2.5s

### Optimization Techniques
- Image compression
- Code minification
- Lazy loading
- Caching strategies

## 🐛 Troubleshooting

### Common Issues

1. **Firebase Connection Error**
   - Check API keys and configuration
   - Verify network connectivity
   - Check Firebase project status

2. **Authentication Failures**
   - Verify email/password format
   - Check Firebase Auth settings
   - Review security rules

3. **Data Not Loading**
   - Check Firestore rules
   - Verify collection names
   - Check network requests

## 🤝 Contributing

### Development Workflow
1. Fork repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request
5. Code review process

### Coding Standards
- ES6+ JavaScript
- Semantic HTML
- BEM CSS methodology
- JSDoc comments
- Error handling

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Team

- **Developer**: [Your Name]
- **Role**: Full Stack Developer
- **Contact**: [Your Email]

## 🔗 Links

- **Live Demo**: [Deployment URL]
- **GitHub Repository**: [Repository URL]
- **Documentation**: [Docs URL]

---

**Note**: This system promotes traditional Indian culture through authentic cuisine offerings while providing a modern, secure, and scalable web application.