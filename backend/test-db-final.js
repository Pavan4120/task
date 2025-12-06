const db = require('./config/database');

async function testConnection() {
  try {
    console.log('Final database connection test...');
    
    const result = await db.query("SELECT 'Connection successful' as status");
    console.log('✅ Database connection test:', result);
    
    const todos = await db.query("SELECT COUNT(*) as count FROM todos");
    console.log('✅ Todos count:', todos[0].count);
    
    const sample = await db.query("SELECT TOP 2 id, title, status, priority FROM todos");
    console.log('✅ Sample data:', JSON.stringify(sample, null, 2));
    
    console.log('\n🎉 Database is ready! Starting server...');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testConnection();
