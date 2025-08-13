# Gold Coffee Website Backend

A complete Node.js backend for the Gold Coffee website with Express.js, MySQL, contact form handling, and admin dashboard.

## Features

- ✅ Contact form submission with validation
- ✅ Admin authentication system
- ✅ Admin dashboard for viewing messages
- ✅ MySQL database integration
- ✅ Session-based authentication
- ✅ Rate limiting and security measures
- ✅ Input validation and sanitization
- ✅ Responsive admin interface
- ✅ CORS configuration
- ✅ Error handling and logging

## Prerequisites

Before running this application, make sure you have:

- **Node.js** (v14 or higher)
- **MySQL** (v5.7 or higher)
- **npm** (comes with Node.js)

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

#### Option A: Using MySQL Command Line
```sql
-- Connect to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE Gold_coffee;

-- Use the database
USE Gold_coffee;

-- Run the schema (tables will be created automatically by the app)
```

#### Option B: Using MySQL Workbench
1. Open MySQL Workbench
2. Connect to your MySQL server
3. Create a new database named `Gold_coffee`
4. The application will automatically create the required tables

### 3. Environment Configuration

The `.env` file is already configured with default values:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=Gold_coffee

# Server Configuration
PORT=3000
NODE_ENV=development

# Session Configuration
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# Admin Configuration
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=admin123
```

**Important:** Change the `SESSION_SECRET` and admin credentials for production!

### 4. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3001`

## Database Schema

### Tables Created Automatically

#### `contact_messages`
- `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
- `name` (VARCHAR(255), NOT NULL)
- `email` (VARCHAR(255), NOT NULL)
- `message` (TEXT, NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)

#### `admin_users`
- `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
- `username` (VARCHAR(100), UNIQUE, NOT NULL)
- `password_hash` (VARCHAR(255), NOT NULL)
- `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- `last_login` (TIMESTAMP, NULL)
- `is_active` (BOOLEAN, DEFAULT TRUE)

## API Endpoints

### Public Endpoints

#### Contact Form
- **POST** `/api/contact`
  - Submit contact form
  - Rate limited: 3 requests per 15 minutes per IP
  - Body: `{ name, email, message }`

#### Health Check
- **GET** `/api/health`
  - Check API status

### Admin Endpoints (Protected)

#### Authentication
- **POST** `/api/admin/login`
  - Admin login
  - Body: `{ username, password }`
  - Rate limited: 5 attempts per 15 minutes per IP

- **POST** `/api/admin/logout`
  - Admin logout

- **GET** `/api/admin/check`
  - Check authentication status

#### Messages Management
- **GET** `/api/admin/messages`
  - Get all contact messages (paginated)
  - Query params: `page`, `limit`

- **DELETE** `/api/admin/messages/:id`
  - Delete a contact message

#### Profile Management
- **GET** `/api/admin/profile`
  - Get admin profile

- **POST** `/api/admin/change-password`
  - Change admin password
  - Body: `{ currentPassword, newPassword, confirmPassword }`

## Frontend Pages

### Public Pages
- **/** - Main website (index.html)

### Admin Pages
- **/admin-login** - Admin login page
- **/admin-dashboard** - Admin dashboard (protected)

## Admin Access Methods

### 1. Footer Link
- Look for the "Admin" link in the website footer (bottom of the page)
- Subtle but always accessible

### 2. Direct URL
- Navigate directly to: `http://localhost:3001/admin-login`

### 3. Keyboard Shortcut
- Press `Ctrl + Shift + A` from anywhere on the website
- Quick access for frequent admin users

### 4. Admin Panel Button (When Logged In)
- After logging in, a floating "Admin Panel" button appears in the top-right corner
- Only visible to authenticated admin users

## Default Admin Credentials

- **Username:** `admin`
- **Password:** `admin123`

**⚠️ Important:** Change these credentials immediately after first login!

## Security Features

- **Rate Limiting:** Prevents spam and brute force attacks
- **Input Validation:** Server-side validation using express-validator
- **Input Sanitization:** XSS protection
- **Password Hashing:** bcryptjs with salt rounds
- **Session Security:** HTTP-only cookies, secure in production
- **CORS Configuration:** Controlled cross-origin requests
- **Helmet.js:** Security headers
- **SQL Injection Protection:** Parameterized queries

## File Structure

```
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── middleware/
│   │   ├── auth.js              # Authentication middleware
│   │   └── validation.js        # Validation middleware
│   ├── models/
│   │   ├── Admin.js             # Admin model
│   │   ├── Contact.js           # Contact model
│   │   └── database.js          # Database initialization
│   ├── public/
│   │   ├── admin-login.html     # Admin login page
│   │   └── admin-dashboard.html # Admin dashboard
│   ├── routes/
│   │   ├── admin.js             # Admin routes
│   │   └── contact.js           # Contact routes
│   ├── sql/
│   │   └── schema.sql           # Database schema
│   └── server.js                # Main server file
├── .env                         # Environment variables
├── package.json                 # Dependencies and scripts
├── index.html                   # Main website
├── style.css                    # Website styles
└── script.js                    # Website JavaScript
```

## Development

### Adding New Features

1. **New API Endpoints:** Add routes in `backend/routes/`
2. **Database Models:** Add models in `backend/models/`
3. **Middleware:** Add middleware in `backend/middleware/`
4. **Frontend Pages:** Add HTML files in `backend/public/`

### Testing the API

You can test the API endpoints using tools like:
- **Postman**
- **curl**
- **Browser Developer Tools**

Example curl commands:

```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Submit contact form
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","message":"Hello from API test!"}'

# Admin login
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -c cookies.txt

# Get messages (requires login)
curl http://localhost:3000/api/admin/messages \
  -b cookies.txt
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check MySQL is running
   - Verify database credentials in `.env`
   - Ensure `Gold_coffee` database exists

2. **Port Already in Use**
   - Change `PORT` in `.env` file
   - Or kill the process using the port

3. **Admin Login Not Working**
   - Check default credentials
   - Verify database tables were created
   - Check browser console for errors

4. **Contact Form Not Submitting**
   - Check browser console for errors
   - Verify API endpoint is accessible
   - Check rate limiting (wait 15 minutes if exceeded)

### Logs

The application logs important events to the console:
- Database connection status
- Server startup information
- API request errors
- Authentication attempts

## Production Deployment

### Environment Variables for Production

```env
NODE_ENV=production
DB_HOST=your-production-db-host
DB_USER=your-production-db-user
DB_PASSWORD=your-secure-db-password
SESSION_SECRET=your-very-secure-session-secret-at-least-32-characters
DEFAULT_ADMIN_USERNAME=your-admin-username
DEFAULT_ADMIN_PASSWORD=your-secure-admin-password
```

### Security Checklist

- [ ] Change default admin credentials
- [ ] Use strong session secret (32+ characters)
- [ ] Enable HTTPS in production
- [ ] Configure proper CORS origins
- [ ] Set up database backups
- [ ] Monitor logs for security issues
- [ ] Keep dependencies updated

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the console logs
3. Verify your environment configuration
4. Test API endpoints individually

## License

This project is licensed under the ISC License.
"# coffee-shop2" 
