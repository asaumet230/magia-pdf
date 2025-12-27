// Test rápido de Cloudinary
require('dotenv').config();
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log('=== CLOUDINARY CONFIG TEST ===');
console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME || '❌ MISSING');
console.log('API Key:', process.env.CLOUDINARY_API_KEY || '❌ MISSING');
console.log('API Secret:', process.env.CLOUDINARY_API_SECRET ? '✅ configured' : '❌ MISSING');

cloudinary.api.ping()
  .then(result => {
    console.log('\n✅ Cloudinary connection: SUCCESS');
    console.log('Status:', result.status);
    console.log('Full result:', result);
  })
  .catch(error => {
    console.log('\n❌ Cloudinary connection: FAILED');
    console.log('Error message:', error.message || 'No message');
    console.log('Error name:', error.name || 'No name');
    console.log('Error code:', error.error?.code || 'No code');
    console.log('Full error:', error);
  });
