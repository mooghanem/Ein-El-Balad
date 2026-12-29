window.EIN_CONFIG = {
  SUPABASE_URL: "https://keewxlhafwkdhqekmtqv.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_1ZOTJxcXGXB28tPxxhIp3Q_w5Ak1koz",
  SUPABASE_ANON_KEY: "sb_publishable_1ZOTJxcXGXB28tPxxhIp3Q_w5Ak1koz",
  url: "https://keewxlhafwkdhqekmtqv.supabase.co",
  key: "sb_publishable_1ZOTJxcXGXB28tPxxhIp3Q_w5Ak1koz"
};

window.SUPABASE_URL = window.EIN_CONFIG.SUPABASE_URL;
window.SUPABASE_KEY = window.EIN_CONFIG.SUPABASE_PUBLISHABLE_KEY;
window.SUPABASE_ANON_KEY = window.EIN_CONFIG.SUPABASE_PUBLISHABLE_KEY;
window.SUPABASE_PUBLISHABLE_KEY = window.EIN_CONFIG.SUPABASE_PUBLISHABLE_KEY;
window.SUPABASE_CONFIG = window.EIN_CONFIG;
window.CONFIG = window.EIN_CONFIG;

const db = window.supabase.createClient(
  window.EIN_CONFIG.SUPABASE_URL,
  window.EIN_CONFIG.SUPABASE_PUBLISHABLE_KEY
);
