// Loads .env into Expo extras for runtime availability.
// Requires dotenv in dev: `pnpm add -D dotenv` or `npm i -D dotenv`
const dotenv = require('dotenv');
dotenv.config();

module.exports = ({ config }) => ({
  ...config,
  extra: {
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '',
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '',
    EXPO_PUBLIC_CREATE_PROFILE_URL: process.env.EXPO_PUBLIC_CREATE_PROFILE_URL || process.env.CREATE_PROFILE_URL || '',
  },
});