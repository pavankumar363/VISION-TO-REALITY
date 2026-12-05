// Copy this file to config.js and fill in your Supabase project URL and publishable key.
// These two values are public client configuration. NEVER put an OpenAI key or Supabase secret key here.
window.VISION_CONFIG = {
  supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
  supabaseAnonKey: "sb_publishable_YOUR_PUBLIC_KEY"
};

// Authentication UI is a separate setup step. The Execution Studio expects
// window.visionAuth.accessToken() to return the current Supabase user access token.
