const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

async function testConnection() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test basic connection
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    // Test query
    const merchantCount = await prisma.merchant.count();
    console.log(`📊 Found ${merchantCount} merchants in database`);
    
    // Test schema
    const tables = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
    console.log(`📋 Database tables:`, tables.map(t => t.table_name));
    
    console.log('🎉 Database test completed successfully!');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    console.error('\n💡 Possible solutions:');
    console.error('1. Make sure PostgreSQL is running');
    console.error('2. Check DATABASE_URL in .env file');
    console.error('3. Run database migrations: npm run prisma:migrate');
    console.error('4. Create database if it doesn\'t exist');
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();