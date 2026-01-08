const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Client = require('../models/Client');

async function main() {
  try {
    dotenv.config({ path: path.resolve(__dirname, '..', '.env'), override: true });
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;
    if (!uri) {
      console.error('Missing MONGODB_URI');
      process.exit(1);
    }
    await mongoose.connect(uri);
    const reset = await Client.updateMany({}, { $set: { isAdmin: false } });
    const grant = await Client.updateMany({ email: 'saranhp2004@gmail.com' }, { $set: { isAdmin: true } });
    const verify = await Client.aggregate([{ $group: { _id: '$isAdmin', count: { $sum: 1 } } }]);
    console.log('Reset modified:', reset.modifiedCount);
    console.log('Granted modified:', grant.modifiedCount);
    console.log('Admin distribution:', verify);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

main();

