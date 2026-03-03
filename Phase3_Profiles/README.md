# PGwala - Phase 3: Profiles

This phase implements a comprehensive profile management system for the PG accommodation platform, allowing users to create and manage their profiles, including tenants and PG owners.

## Features

### User Management
- **User Registration & Authentication**: Secure registration and login system
- **Profile Creation**: Detailed user profiles with personal information
- **Profile Management**: Update profile information, photos, and settings
- **Role-based Access**: Different profiles for tenants and PG owners

### Tenant Profiles
- Personal information (name, contact details)
- Preferences and requirements
- Booking history and favorites
- Social connections and reviews

### PG Owner Profiles
- Property management capabilities
- Verification system for authenticity
- Listing management tools
- Analytics and reporting

### Profile Settings
- **Privacy Controls**: Manage who can see profile information
- **Notification Preferences**: Customize alerts and updates
- **Social Links**: Connect social media accounts
- **Verification System**: Identity verification for trust and safety

### Security Features
- Password hashing and secure authentication
- Role-based permissions
- Data privacy controls
- Account activation/deactivation

## API Endpoints

### User Management
- `GET /api/v3/users` - Get all users with pagination
- `GET /api/v3/users/:id` - Get specific user
- `POST /api/v3/users` - Create new user
- `PUT /api/v3/users/:id` - Update user
- `DELETE /api/v3/users/:id` - Delete user
- `PUT /api/v3/users/:id/activate` - Activate user account
- `PUT /api/v3/users/:id/deactivate` - Deactivate user account

### User Preferences & History
- `GET /api/v3/users/:id/preferences` - Get user preferences
- `PUT /api/v3/users/:id/preferences` - Update user preferences
- `GET /api/v3/users/:id/history` - Get user history
- `GET /api/v3/users/:id/bookmarks` - Get user bookmarks
- `POST /api/v3/users/:id/bookmark/:pgId` - Bookmark a PG
- `DELETE /api/v3/users/:id/unbookmark/:pgId` - Remove bookmark

### PG Owner Management
- `GET /api/v3/pg-owners` - Get all PG owners
- `GET /api/v3/pg-owners/:id` - Get specific PG owner
- `POST /api/v3/pg-owners` - Create new PG owner
- `PUT /api/v3/pg-owners/:id` - Update PG owner
- `DELETE /api/v3/pg-owners/:id` - Delete PG owner
- `PUT /api/v3/pg-owners/:id/verify` - Verify PG owner
- `PUT /api/v3/pg-owners/:id/unverify` - Remove verification

### Property Management
- `GET /api/v3/pg-owners/:id/properties` - Get owner's properties
- `POST /api/v3/pg-owners/:id/properties` - Add new property
- `PUT /api/v3/pg-owners/:id/properties/:propertyId` - Update property
- `DELETE /api/v3/pg-owners/:id/properties/:propertyId` - Delete property

### Profile Management
- `GET /api/v3/profiles` - Get all profiles
- `GET /api/v3/profiles/:id` - Get specific profile
- `PUT /api/v3/profiles/:id` - Update profile
- `PUT /api/v3/profiles/:id/avatar` - Update profile avatar
- `PUT /api/v3/profiles/:id/cover-photo` - Update cover photo
- `PUT /api/v3/profiles/:id/verify` - Verify profile
- `PUT /api/v3/profiles/:id/unverify` - Remove profile verification

### Privacy & Notification Settings
- `GET /api/v3/profiles/:id/privacy` - Get privacy settings
- `PUT /api/v3/profiles/:id/privacy` - Update privacy settings
- `GET /api/v3/profiles/:id/social-links` - Get social links
- `PUT /api/v3/profiles/:id/social-links` - Update social links
- `GET /api/v3/profiles/:id/notifications` - Get notification settings
- `PUT /api/v3/profiles/:id/notifications` - Update notification settings

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

The server will run on `http://localhost:3003`

## Data Structure

### User Profile Schema
```javascript
{
  id: String,
  email: String,
  password: String,
  firstName: String,
  lastName: String,
  phone: String,
  userType: String, // 'tenant' or 'pg_owner'
  avatar: String,
  coverPhoto: String,
  address: String,
  preferences: Object,
  isVerified: Boolean,
  isActive: Boolean,
  createdAt: String,
  updatedAt: String
}
```

### PG Owner Schema
```javascript
{
  id: String,
  email: String,
  password: String,
  firstName: String,
  lastName: String,
  phone: String,
  propertyDetails: Object,
  isVerified: Boolean,
  isActive: Boolean,
  createdAt: String,
  updatedAt: String
}
```

## Security Considerations

1. Passwords should be properly hashed using bcrypt (placeholder in current implementation)
2. JWT tokens for authentication
3. Input validation and sanitization
4. Rate limiting for API endpoints
5. CORS policies for cross-origin requests

## Future Enhancements

- Integration with social media for profile creation
- Advanced verification methods (document upload)
- Profile analytics and insights
- GDPR compliance features
- Two-factor authentication
- Profile backup and recovery