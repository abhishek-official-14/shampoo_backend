// mongo-init.js
db = db.getSiblingDB('shampoo_db');

// Create database user
db.createUser({
  user: 'shampoo_user',
  pwd: 'shampoo_password',
  roles: [
    {
      role: 'readWrite',
      db: 'shampoo_db'
    }
  ]
});

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email', 'password', 'role'],
      properties: {
        name: { bsonType: 'string' },
        email: { bsonType: 'string' },
        role: { bsonType: 'string', enum: ['user', 'admin'] }
      }
    }
  }
});

db.createCollection('products', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'description', 'price', 'category', 'stock'],
      properties: {
        name: { bsonType: 'string' },
        price: { bsonType: 'number', minimum: 0 },
        stock: { bsonType: 'number', minimum: 0 }
      }
    }
  }
});

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.products.createIndex({ name: 'text', description: 'text' });
db.products.createIndex({ category: 1 });
db.products.createIndex({ isFeatured: 1 });
db.orders.createIndex({ user: 1 });
db.orders.createIndex({ orderId: 1 }, { unique: true });
db.orders.createIndex({ orderStatus: 1 });

print('MongoDB initialized successfully');