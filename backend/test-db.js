const db = require('./config/database');

async function testConnection() {
  try {
    const result = await db.query("SELECT 'Connection successful' as status");
    console.log('✅ Database connection test:', result);
    
    // Test todos table
    const todos = await db.query("SELECT COUNT(*) as count FROM todos");
    console.log('✅ Todos count:', todos[0].count);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }
}

testConnection();
